import type {
  AttendanceStatus,
  AuditEntry,
  Enquiry,
  ExamMark,
  FeeReceipt,
  ModuleKey,
  NavSection,
  SchoolConfig,
  Student,
  UserRole,
} from "../types/pathashala";

export const ROLE_ALLOWED_NAVS: Record<UserRole, NavSection[]> = {
  Principal: [
    "dashboard",
    "admissions",
    "students",
    "attendance",
    "fees",
    "exams",
    "communication",
    "website",
    "media",
    "mobile",
    "superadmin",
  ],
  "Super Admin": [
    "dashboard",
    "admissions",
    "students",
    "attendance",
    "fees",
    "exams",
    "communication",
    "website",
    "media",
    "mobile",
    "superadmin",
  ],
  Accountant: ["dashboard", "fees", "students"],
  "Admission Desk": ["dashboard", "admissions", "website", "students"],
  Teacher: ["attendance", "exams", "communication", "mobile"],
  Parent: ["mobile", "website"],
};

export function isNavAllowedForRoleAndSchool(
  nav: NavSection,
  role: UserRole,
  school: SchoolConfig,
  moduleKey?: ModuleKey
): boolean {
  if (!ROLE_ALLOWED_NAVS[role].includes(nav)) return false;
  if (moduleKey && !school.enabledModules[moduleKey]) return false;
  return true;
}

export function getDefaultNavForRole(role: UserRole): NavSection {
  switch (role) {
    case "Teacher":
    case "Parent":
      return "mobile";
    case "Accountant":
      return "fees";
    case "Admission Desk":
      return "admissions";
    case "Super Admin":
      return "superadmin";
    default:
      return "dashboard";
  }
}

/**
 * Story S2: Strict tenant-scoped selectors so School A never reads or mutates School B.
 */
export function scopeBySchool<T extends { schoolId: string }>(
  items: readonly T[],
  schoolId: string
): T[] {
  return items.filter((item) => item.schoolId === schoolId);
}

/**
 * Story S12: Deterministic percentage and CBSE/State grade calculation.
 */
export function calculateGrade(pct: number): string {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  return "D";
}

export function computeExamSummary(exam: ExamMark) {
  const vals = Object.values(exam.subjects);
  const total = vals.reduce((a, b) => a + b, 0);
  const maxTotal = vals.length * 100;
  const pct = maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0;
  return { total, maxTotal, pct, grade: calculateGrade(pct) };
}

/**
 * Story S6: Monotonically increasing per-school receipt number.
 * Parses existing suffixes so numbers never collide or reuse cancelled IDs.
 */
export function nextReceiptNumber(
  school: SchoolConfig,
  allReceipts: readonly FeeReceipt[]
): string {
  const prefix = school.code.split("-")[0] || "SCH";
  const schoolReceipts = scopeBySchool(allReceipts, school.id);
  const maxSeq = schoolReceipts.reduce((max, r) => {
    const match = r.receiptNo.match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 0;
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);
  const nextSeq = Math.max(1, maxSeq + 1);
  return `${prefix}-RCP-2026-${String(nextSeq).padStart(4, "0")}`;
}

export function nextAdmissionNumber(
  school: SchoolConfig,
  allStudents: readonly Student[]
): string {
  const prefix = school.code.split("-")[0] || "SCH";
  const schoolStudents = scopeBySchool(allStudents, school.id);
  const maxSeq = schoolStudents.reduce((max, s) => {
    const match = s.admissionNo.match(/(\d+)$/);
    const num = match ? parseInt(match[1], 10) : 0;
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);
  const nextSeq = Math.max(101, maxSeq + 1);
  return `${prefix}-2026-${String(nextSeq).padStart(4, "0")}`;
}

/**
 * Story S6 & S8: Reconciled fee summary ensuring Day-End Total === sum of Paid receipts.
 */
export function computeFeeReconciliation(
  schoolReceipts: readonly FeeReceipt[],
  schoolStudents: readonly Student[]
) {
  const paidReceipts = schoolReceipts.filter((r) => r.status === "Paid");
  const cancelledReceipts = schoolReceipts.filter((r) => r.status === "Cancelled");

  const dayEndTotal = paidReceipts.reduce((sum, r) => sum + r.amount, 0);
  const cashTotal = paidReceipts
    .filter((r) => r.mode === "Cash")
    .reduce((sum, r) => sum + r.amount, 0);
  const upiOnlineTotal = paidReceipts
    .filter((r) => r.mode === "UPI" || r.mode === "Online")
    .reduce((sum, r) => sum + r.amount, 0);
  const chequeTotal = paidReceipts
    .filter((r) => r.mode === "Cheque")
    .reduce((sum, r) => sum + r.amount, 0);

  const defaulters = schoolStudents.filter((s) => s.annualFee - s.paidFee > 0);
  const totalOutstanding = defaulters.reduce(
    (sum, s) => sum + Math.max(0, s.annualFee - s.paidFee),
    0
  );

  return {
    paidReceipts,
    cancelledReceipts,
    dayEndTotal,
    cashTotal,
    upiOnlineTotal,
    chequeTotal,
    defaulters,
    totalOutstanding,
  };
}

export interface CsvImportRowResult {
  rowNum: number;
  name: string;
  className: string;
  section: string;
  guardianName: string;
  guardianPhone: string;
  annualFee: number;
  error: string | null;
}

/**
 * Story S3: Row-by-row CSV import validation with duplicate guardian phone detection.
 */
export function parseAndValidateStudentCsv(
  csvText: string,
  existingSchoolStudents: readonly Student[]
): CsvImportRowResult[] {
  const existingPhones = new Set(
    existingSchoolStudents
      .map((s) => s.guardianPhone.replace(/\D/g, ""))
      .filter((p) => p.length >= 10)
  );
  const seenInFile = new Set<string>();
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length <= 1) return [];

  return lines.slice(1).map((line, i) => {
    const cols = line.split(",").map((c) => c.trim());
    const [
      name = "",
      className = "",
      section = "A",
      guardianName = "",
      guardianPhone = "",
      feeStr = "24500",
    ] = cols;
    const cleanPhone = guardianPhone.replace(/\D/g, "");
    const parsedFee = Number(feeStr);
    let error: string | null = null;

    if (!name) error = "Student name is required";
    else if (!className) error = "Class is missing";
    else if (!guardianName) error = "Guardian name is missing";
    else if (cleanPhone.length < 10) error = "Guardian phone missing or < 10 digits";
    else if (existingPhones.has(cleanPhone) || seenInFile.has(cleanPhone)) {
      error = "Duplicate guardian phone detected";
    } else if (Number.isNaN(parsedFee) || parsedFee <= 0) {
      error = "Annual fee must be a positive number";
    }

    if (cleanPhone.length >= 10) seenInFile.add(cleanPhone);

    return {
      rowNum: i + 2,
      name,
      className,
      section: section || "A",
      guardianName,
      guardianPhone,
      annualFee: Number.isFinite(parsedFee) && parsedFee > 0 ? parsedFee : 24500,
      error,
    };
  });
}

/**
 * Pure state transitions for testable invariants (used by Context and unit tests).
 */
export function buildAdmittedStudentFromEnquiry(
  enquiry: Enquiry,
  school: SchoolConfig,
  existingStudents: readonly Student[],
  annualFee: number,
  nowId: number
): { student: Student; exam: ExamMark } {
  const schoolCount = scopeBySchool(existingStudents, school.id).length;
  const admNo = nextAdmissionNumber(school, existingStudents);
  const studentId = `stu-${nowId}`;
  const className = enquiry.classSought.trim() || "Grade 6";

  const student: Student = {
    id: studentId,
    schoolId: school.id,
    admissionNo: admNo,
    rollNo: schoolCount + 1,
    name: enquiry.childName,
    className,
    section: "A",
    guardianName: enquiry.parentName,
    guardianPhone: enquiry.phone,
    dob: "2015-06-15",
    status: "Active",
    annualFee,
    paidFee: 0,
    todayAttendance: "Present",
  };

  const exam: ExamMark = {
    id: `ex-${nowId}`,
    schoolId: school.id,
    studentId,
    studentName: enquiry.childName,
    classLabel: `${className}-A`,
    examName: "Term 1 Assessment",
    subjects: { english: 85, math: 88, science: 86, social: 83, kannadaOrHindi: 81 },
    locked: false,
  };

  return { student, exam };
}

export function applyFeeCollection(
  student: Student,
  school: SchoolConfig,
  allReceipts: readonly FeeReceipt[],
  amount: number,
  mode: FeeReceipt["mode"],
  feeHead: FeeReceipt["feeHead"],
  sendWhatsApp: boolean,
  timeStr: string,
  nowId: number
): { receipt: FeeReceipt; updatedPaidFee: number; audit: AuditEntry } | null {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  if (student.schoolId !== school.id) {
    throw new Error("Tenant isolation violation: student does not belong to active school");
  }

  const receiptNo = nextReceiptNumber(school, allReceipts);
  const receipt: FeeReceipt = {
    id: `rec-${nowId}`,
    receiptNo,
    schoolId: school.id,
    studentId: student.id,
    studentName: student.name,
    classLabel: `${student.className}-${student.section}`,
    amount,
    mode,
    feeHead,
    date: "2026-12-02",
    time: timeStr,
    status: "Paid",
    whatsappSent: sendWhatsApp,
  };

  const updatedPaidFee = student.paidFee + amount;
  const audit: AuditEntry = {
    id: `aud-${nowId}`,
    schoolId: school.id,
    actor: mode === "Online" ? "Parent App (UPI)" : "Accountant",
    action: "Fee Receipt Issued",
    detail: `${receiptNo}: ₹${amount.toLocaleString("en-IN")} (${mode} · ${feeHead}) for ${student.name}.`,
    timestamp: timeStr,
  };

  return { receipt, updatedPaidFee, audit };
}

export function applyReceiptCancellation(
  receipt: FeeReceipt,
  student: Student | undefined,
  schoolId: string,
  reason: string,
  timeStr: string,
  nowId: number
): { cancelledReceipt: FeeReceipt; updatedPaidFee: number | null; audit: AuditEntry } | null {
  if (receipt.schoolId !== schoolId) {
    throw new Error("Tenant isolation violation: receipt belongs to another school");
  }
  if (receipt.status === "Cancelled" || !reason.trim()) return null;

  const cancelledReceipt: FeeReceipt = {
    ...receipt,
    status: "Cancelled",
    cancelReason: reason.trim(),
  };

  const updatedPaidFee = student
    ? Math.max(0, student.paidFee - receipt.amount)
    : null;

  const audit: AuditEntry = {
    id: `aud-${nowId}`,
    schoolId,
    actor: "Accountant",
    action: "Receipt Cancelled (Logged)",
    detail: `${receipt.receiptNo} (₹${receipt.amount.toLocaleString("en-IN")}) cancelled. Reason: "${reason.trim()}".`,
    timestamp: timeStr,
  };

  return { cancelledReceipt, updatedPaidFee, audit };
}

export function applyConcession(
  student: Student,
  schoolId: string,
  concessionAmount: number,
  reason: string,
  timeStr: string,
  nowId: number
): { updatedAnnualFee: number; audit: AuditEntry } | null {
  if (student.schoolId !== schoolId) {
    throw new Error("Tenant isolation violation");
  }
  if (!Number.isFinite(concessionAmount) || concessionAmount <= 0 || !reason.trim()) {
    return null;
  }
  const updatedAnnualFee = Math.max(student.paidFee, student.annualFee - concessionAmount);
  const actualGrant = student.annualFee - updatedAnnualFee;
  if (actualGrant <= 0) return null;

  return {
    updatedAnnualFee,
    audit: {
      id: `aud-${nowId}`,
      schoolId,
      actor: "Principal / Accountant",
      action: "Fee Concession Approved",
      detail: `₹${actualGrant.toLocaleString("en-IN")} concession for ${student.name} (${reason.trim()}).`,
      timestamp: timeStr,
    },
  };
}

export function applyAttendanceChange(
  student: Student,
  schoolId: string,
  newStatus: AttendanceStatus,
  isSubmittedClass: boolean,
  editReason: string,
  timeStr: string,
  nowId: number
): { updatedStudent: Student; audit: AuditEntry | null; error: string | null } {
  if (student.schoolId !== schoolId) {
    throw new Error("Tenant isolation violation");
  }
  if (student.todayAttendance === newStatus) {
    return { updatedStudent: student, audit: null, error: null };
  }
  if (isSubmittedClass && !editReason.trim()) {
    return {
      updatedStudent: student,
      audit: null,
      error: "Post-submission attendance edits require a logged reason (Story S4).",
    };
  }

  const updatedStudent: Student = {
    ...student,
    todayAttendance: newStatus,
    attendanceLastUpdated: timeStr,
  };

  const audit: AuditEntry | null = isSubmittedClass
    ? {
        id: `aud-${nowId}`,
        schoolId,
        actor: "Teacher / Admin",
        action: "Attendance Edited (Post-Submit)",
        detail: `${student.name}: ${student.todayAttendance} → ${newStatus}. Reason: "${editReason.trim()}".`,
        timestamp: timeStr,
      }
    : null;

  return { updatedStudent, audit, error: null };
}
