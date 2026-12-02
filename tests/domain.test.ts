import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  applyAttendanceChange,
  applyConcession,
  applyFeeCollection,
  applyReceiptCancellation,
  buildAdmittedStudentFromEnquiry,
  computeExamSummary,
  computeFeeReconciliation,
  isNavAllowedForRoleAndSchool,
  nextReceiptNumber,
  parseAndValidateStudentCsv,
  scopeBySchool,
} from "../src/lib/domain";
import type { Enquiry, ExamMark, FeeReceipt, SchoolConfig, Student } from "../src/types/pathashala";

const SCHOOL_A: SchoolConfig = {
  id: "sch-a",
  code: "SCHA-UDP",
  name: "School A",
  shortName: "School A",
  city: "Udupi",
  board: "CBSE",
  sessionStart: "June 2027",
  studentCount: 800,
  packageTier: "Complete",
  primaryColor: "#A98AF4",
  primaryStrong: "#9270E8",
  primarySoft: "#EEE8FF",
  secondaryColor: "#BDE7FA",
  secondarySoft: "#E2F5FF",
  domain: "schoola.edu.in",
  tagline: "Test",
  principalName: "Principal A",
  phone: "9999999999",
  websiteTemplate: "Warm Editorial",
  enabledModules: {
    admissions: true,
    students: true,
    attendance: true,
    fees: true,
    exams: true,
    communication: true,
    website: true,
    media: true,
  },
};

const SCHOOL_B: SchoolConfig = {
  ...SCHOOL_A,
  id: "sch-b",
  code: "SCHB-MNG",
  name: "School B",
  shortName: "School B",
  packageTier: "Core",
  enabledModules: {
    ...SCHOOL_A.enabledModules,
    media: false,
  },
};

const STUDENT_A: Student = {
  id: "stu-a1",
  schoolId: "sch-a",
  admissionNo: "SCHA-2026-0101",
  rollNo: 1,
  name: "Aarav",
  className: "Grade 6",
  section: "A",
  guardianName: "Raghav",
  guardianPhone: "98451 22310",
  dob: "2015-04-12",
  status: "Active",
  annualFee: 24500,
  paidFee: 8000,
  todayAttendance: "Present",
};

const STUDENT_B: Student = {
  ...STUDENT_A,
  id: "stu-b1",
  schoolId: "sch-b",
  admissionNo: "SCHB-2026-0101",
  name: "Joel",
};

describe("Story S1 & S2: Tenant isolation & role/module visibility", () => {
  it("scopes students strictly by schoolId", () => {
    const all = [STUDENT_A, STUDENT_B];
    assert.deepEqual(scopeBySchool(all, "sch-a").map((s) => s.id), ["stu-a1"]);
    assert.deepEqual(scopeBySchool(all, "sch-b").map((s) => s.id), ["stu-b1"]);
  });

  it("throws if a fee or receipt cancellation crosses school boundaries", () => {
    assert.throws(() => {
      applyFeeCollection(
        STUDENT_B,
        SCHOOL_A,
        [],
        5000,
        "UPI",
        "Tuition",
        true,
        "10:00 AM",
        1
      );
    }, /Tenant isolation violation/);

    const receiptB: FeeReceipt = {
      id: "rec-b",
      receiptNo: "SCHB-RCP-2026-0001",
      schoolId: "sch-b",
      studentId: "stu-b1",
      studentName: "Joel",
      classLabel: "Grade 6-A",
      amount: 5000,
      mode: "Cash",
      feeHead: "Tuition",
      date: "2026-12-02",
      time: "10:00 AM",
      status: "Paid",
      whatsappSent: false,
    };

    assert.throws(() => {
      applyReceiptCancellation(receiptB, STUDENT_B, "sch-a", "Wrong school", "10:05 AM", 2);
    }, /Tenant isolation violation/);
  });

  it("hides disabled modules per school and enforces role permissions", () => {
    assert.equal(isNavAllowedForRoleAndSchool("media", "Principal", SCHOOL_A, "media"), true);
    assert.equal(isNavAllowedForRoleAndSchool("media", "Principal", SCHOOL_B, "media"), false);
    assert.equal(isNavAllowedForRoleAndSchool("fees", "Accountant", SCHOOL_A, "fees"), true);
    assert.equal(isNavAllowedForRoleAndSchool("admissions", "Accountant", SCHOOL_A, "admissions"), false);
    assert.equal(isNavAllowedForRoleAndSchool("superadmin", "Parent", SCHOOL_A), false);
  });
});

describe("Story S3: CSV bulk student import validation", () => {
  it("flags invalid/duplicate rows while allowing valid rows", () => {
    const csv = [
      "Name,Class,Section,Guardian,Phone,AnnualFee",
      "Rohan,Grade 6,A,Sanjay,9845122399,24500",
      "MissingPhone,Grade 6,A,Kishore,,24500",
      "DupExisting,Grade 6,A,Raghav,98451 22310,24500",
      "DupInFile,Grade 6,A,Sanjay,9845122399,24500",
      "ValidTwo,UKG,A,Meera,9741288901,18000",
    ].join("\n");

    const rows = parseAndValidateStudentCsv(csv, [STUDENT_A]);
    assert.equal(rows.length, 5);
    assert.equal(rows[0].error, null);
    assert.match(rows[1].error ?? "", /phone/i);
    assert.match(rows[2].error ?? "", /Duplicate/i);
    assert.match(rows[3].error ?? "", /Duplicate/i);
    assert.equal(rows[4].error, null);
    assert.equal(rows[4].annualFee, 18000);
  });
});

describe("Story S4: Post-submission attendance edit audit enforcement", () => {
  it("allows tapping status freely before submission, and requires reason after submission", () => {
    const pre = applyAttendanceChange(
      STUDENT_A,
      "sch-a",
      "Absent",
      false,
      "",
      "08:50 AM",
      10
    );
    assert.equal(pre.error, null);
    assert.equal(pre.updatedStudent.todayAttendance, "Absent");
    assert.equal(pre.audit, null);

    const postNoReason = applyAttendanceChange(
      pre.updatedStudent,
      "sch-a",
      "Present",
      true,
      "   ",
      "09:15 AM",
      11
    );
    assert.match(postNoReason.error ?? "", /require a logged reason/i);

    const postWithReason = applyAttendanceChange(
      pre.updatedStudent,
      "sch-a",
      "Present",
      true,
      "Student arrived late with parent note",
      "09:16 AM",
      12
    );
    assert.equal(postWithReason.error, null);
    assert.equal(postWithReason.updatedStudent.todayAttendance, "Present");
    assert.ok(postWithReason.audit);
    assert.match(postWithReason.audit.detail, /Absent → Present/);
  });
});

describe("Story S6 & S8: Sequential receipts, cancellation, concessions & day-end reconciliation", () => {
  it("keeps day-end sum equal to paid receipts across issue, cancel, and concessions", () => {
    const r1 = applyFeeCollection(
      STUDENT_A,
      SCHOOL_A,
      [],
      5000,
      "Cash",
      "Tuition",
      true,
      "09:00 AM",
      100
    );
    assert.ok(r1);
    assert.equal(r1.receipt.receiptNo, "SCHA-RCP-2026-0001");
    assert.equal(r1.updatedPaidFee, 13000);

    const updatedStu1: Student = { ...STUDENT_A, paidFee: r1.updatedPaidFee };
    const r2 = applyFeeCollection(
      updatedStu1,
      SCHOOL_A,
      [r1.receipt],
      4000,
      "UPI",
      "Tuition",
      true,
      "09:15 AM",
      101
    );
    assert.ok(r2);
    assert.equal(r2.receipt.receiptNo, "SCHA-RCP-2026-0002");
    assert.equal(r2.updatedPaidFee, 17000);

    // Reject cancellation without reason
    const noReasonCancel = applyReceiptCancellation(
      r1.receipt,
      { ...updatedStu1, paidFee: r2.updatedPaidFee },
      "sch-a",
      "   ",
      "09:30 AM",
      102
    );
    assert.equal(noReasonCancel, null);

    // Cancel r1 with valid reason; verify receipt stays in ledger as Cancelled (never deleted)
    const cancelled = applyReceiptCancellation(
      r1.receipt,
      { ...updatedStu1, paidFee: r2.updatedPaidFee },
      "sch-a",
      "Cash counter entry reversed",
      "09:35 AM",
      103
    );
    assert.ok(cancelled);
    assert.equal(cancelled.cancelledReceipt.status, "Cancelled");
    assert.equal(cancelled.updatedPaidFee, 12000);

    const ledgerReceipts = [cancelled.cancelledReceipt, r2.receipt];
    const stuAfter = { ...STUDENT_A, paidFee: cancelled.updatedPaidFee! };

    // Apply concession of 2500
    const conc = applyConcession(stuAfter, "sch-a", 2500, "Sibling concession", "09:40 AM", 104);
    assert.ok(conc);
    assert.equal(conc.updatedAnnualFee, 22000);

    const reconciled = computeFeeReconciliation(ledgerReceipts, [
      { ...stuAfter, annualFee: conc.updatedAnnualFee },
    ]);
    assert.equal(reconciled.dayEndTotal, 4000);
    assert.equal(reconciled.cashTotal, 0);
    assert.equal(reconciled.upiOnlineTotal, 4000);
    assert.equal(reconciled.cancelledReceipts.length, 1);
    assert.equal(reconciled.totalOutstanding, 10000);
    assert.equal(nextReceiptNumber(SCHOOL_A, ledgerReceipts), "SCHA-RCP-2026-0003");
  });
});

describe("Story S11 & S12: 1-Click Admission class preservation & Grade calculation", () => {
  it("preserves UKG / LKG classSought on 1-click admission", () => {
    const enquiry: Enquiry = {
      id: "enq-ukg",
      schoolId: "sch-a",
      childName: "Tanvi Shenoy",
      classSought: "UKG",
      parentName: "Divya Shenoy",
      phone: "99801 44519",
      source: "WhatsApp",
      stage: "Documents verified",
      owner: "Desk",
      followUpDate: "2026-12-03",
      notes: "Test",
      createdAt: "Now",
    };

    const { student, exam } = buildAdmittedStudentFromEnquiry(
      enquiry,
      SCHOOL_A,
      [STUDENT_A],
      19000,
      500
    );
    assert.equal(student.className, "UKG");
    assert.equal(exam.classLabel, "UKG-A");
    assert.equal(student.admissionNo, "SCHA-2026-0102");
  });

  it("computes exam totals, percentage, and grades accurately", () => {
    const ex: ExamMark = {
      id: "ex-1",
      schoolId: "sch-a",
      studentId: "stu-a1",
      studentName: "Aarav",
      classLabel: "Grade 6-A",
      examName: "Term 1",
      subjects: { english: 90, math: 95, science: 92, social: 88, kannadaOrHindi: 85 },
      locked: true,
    };
    const summary = computeExamSummary(ex);
    assert.equal(summary.total, 450);
    assert.equal(summary.pct, 90);
    assert.equal(summary.grade, "A+");
  });
});
