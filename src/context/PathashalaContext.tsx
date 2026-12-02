"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AttendanceStatus,
  AuditEntry,
  DemoChecklistState,
  Enquiry,
  EnquiryStage,
  ExamMark,
  FeeReceipt,
  MediaRequest,
  ModuleKey,
  NavSection,
  NoticeMessage,
  PackageTier,
  SchoolConfig,
  SchoolLead,
  Student,
  UserRole,
} from "@/types/pathashala";
import {
  INITIAL_AUDITS,
  INITIAL_ENQUIRIES,
  INITIAL_EXAMS,
  INITIAL_MEDIA,
  INITIAL_NOTICES,
  INITIAL_RECEIPTS,
  INITIAL_SCHOOLS,
  INITIAL_STUDENTS,
  THEME_PRESETS,
  ThemePreset,
} from "@/data/seed";
import { INITIAL_LEADS } from "@/data/leads";
import {
  applyAttendanceChange,
  applyConcession,
  applyFeeCollection,
  applyReceiptCancellation,
  buildAdmittedStudentFromEnquiry,
  getDefaultNavForRole,
  isNavAllowedForRoleAndSchool,
  nextAdmissionNumber,
  scopeBySchool,
} from "@/lib/domain";

interface PathashalaState {
  schools: SchoolConfig[];
  activeSchoolId: string;
  activeRole: UserRole;
  activeNav: NavSection;
  students: Student[];
  enquiries: Enquiry[];
  receipts: FeeReceipt[];
  exams: ExamMark[];
  notices: NoticeMessage[];
  mediaRequests: MediaRequest[];
  audits: AuditEntry[];
  leads: SchoolLead[];
  submittedAttendanceClasses: Record<string, boolean>;
  demoChecklist: DemoChecklistState;
  latestWhatsAppToast: {
    id: string;
    recipient: string;
    message: string;
    time: string;
  } | null;
}

interface PathashalaContextValue extends PathashalaState {
  activeSchool: SchoolConfig;
  schoolStudents: Student[];
  schoolEnquiries: Enquiry[];
  schoolReceipts: FeeReceipt[];
  schoolExams: ExamMark[];
  schoolNotices: NoticeMessage[];
  schoolMedia: MediaRequest[];
  schoolAudits: AuditEntry[];
  setActiveSchoolId: (id: string) => void;
  setActiveRole: (role: UserRole) => void;
  setActiveNav: (nav: NavSection) => void;
  dismissToast: () => void;
  createCustomSchool: (input: {
    name: string;
    city: string;
    board: "CBSE" | "KSEEB" | "ICSE";
    studentCount: number;
    packageTier: PackageTier;
    theme: ThemePreset;
  }) => void;
  toggleSchoolModule: (moduleKey: ModuleKey) => void;
  updateSchoolBranding: (updates: Partial<SchoolConfig>) => void;
  addWebsiteEnquiry: (input: {
    childName: string;
    classSought: string;
    parentName: string;
    phone: string;
    notes?: string;
  }) => { duplicateWarning: boolean };
  updateEnquiryStage: (enquiryId: string, stage: EnquiryStage) => void;
  admitEnquiryToStudent: (enquiryId: string, annualFee?: number) => void;
  importStudentsBatch: (rows: Array<{
    name: string;
    className: string;
    section: string;
    guardianName: string;
    guardianPhone: string;
    annualFee: number;
  }>) => void;
  isClassAttendanceSubmitted: (classLabel: string) => boolean;
  updateStudentAttendance: (
    studentId: string,
    status: AttendanceStatus,
    editReason?: string
  ) => { error: string | null };
  submitClassAttendance: (classLabel: string, durationSec: number) => void;
  collectFee: (input: {
    studentId: string;
    amount: number;
    mode: "Cash" | "UPI" | "Online" | "Cheque";
    feeHead: "Tuition" | "Admission" | "Transport" | "Exam" | "Books & Uniform";
    sendWhatsApp: boolean;
  }) => FeeReceipt | null;
  cancelReceipt: (receiptId: string, reason: string) => void;
  applyStudentConcession: (studentId: string, amount: number, reason: string) => boolean;
  updateExamMark: (
    examId: string,
    subject: keyof ExamMark["subjects"],
    score: number
  ) => void;
  toggleExamLock: (examId: string) => void;
  sendNotice: (input: {
    title: string;
    body: string;
    audience: string;
    channel: "WhatsApp + Push" | "SMS + Push" | "Push";
    isEmergency?: boolean;
  }) => void;
  addMediaRequest: (title: string, type: "Static Creative" | "Short Video") => void;
  updateMediaStatus: (id: string, status: MediaRequest["status"]) => void;
  updateLead: (leadId: number, updates: Partial<SchoolLead>) => void;
  resetDemoState: () => void;
}

const STORAGE_KEY = "deplorix_pathashala_v2";

const NAV_MODULE_MAP: Partial<Record<NavSection, ModuleKey>> = {
  admissions: "admissions",
  students: "students",
  attendance: "attendance",
  fees: "fees",
  exams: "exams",
  communication: "communication",
  website: "website",
  media: "media",
};

function classKey(schoolId: string, classLabel: string) {
  return `${schoolId}::${classLabel}`;
}

function buildInitialState(): PathashalaState {
  return {
    schools: INITIAL_SCHOOLS,
    activeSchoolId: INITIAL_SCHOOLS[0].id,
    activeRole: "Principal",
    activeNav: "dashboard",
    students: INITIAL_STUDENTS,
    enquiries: INITIAL_ENQUIRIES,
    receipts: INITIAL_RECEIPTS,
    exams: INITIAL_EXAMS,
    notices: INITIAL_NOTICES,
    mediaRequests: INITIAL_MEDIA,
    audits: INITIAL_AUDITS,
    leads: INITIAL_LEADS,
    submittedAttendanceClasses: {
      "sch-sharada::Grade 6-A": true,
    },
    demoChecklist: {
      websiteEnquirySubmitted: false,
      studentAdmitted: false,
      attendanceMarkedAndAlerted: false,
      feeCollectedAndReceiptSent: false,
      reportCardGenerated: false,
    },
    latestWhatsAppToast: null,
  };
}

const PathashalaContext = createContext<PathashalaContextValue | null>(null);

export function PathashalaProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PathashalaState>(buildInitialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PathashalaState>;
        if (parsed.schools && parsed.schools.length > 0) {
          setState((prev) => ({
            ...prev,
            ...parsed,
            latestWhatsAppToast: null,
          }));
        }
      }
    } catch {
      // Ignore invalid localStorage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const { latestWhatsAppToast: _, ...persistable } = state;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const activeSchool = useMemo(
    () => state.schools.find((s) => s.id === state.activeSchoolId) ?? state.schools[0],
    [state.schools, state.activeSchoolId]
  );

  // Sync white-label school CSS tokens into :root whenever activeSchool changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--primary", activeSchool.primaryColor);
    root.style.setProperty("--primary-strong", activeSchool.primaryStrong);
    root.style.setProperty("--primary-soft", activeSchool.primarySoft);
    root.style.setProperty("--secondary", activeSchool.secondaryColor);
    root.style.setProperty("--secondary-soft", activeSchool.secondarySoft);
  }, [activeSchool]);

  const schoolStudents = useMemo(
    () => scopeBySchool(state.students, activeSchool.id),
    [state.students, activeSchool.id]
  );

  const schoolEnquiries = useMemo(
    () => scopeBySchool(state.enquiries, activeSchool.id),
    [state.enquiries, activeSchool.id]
  );

  const schoolReceipts = useMemo(
    () => scopeBySchool(state.receipts, activeSchool.id),
    [state.receipts, activeSchool.id]
  );

  const schoolExams = useMemo(
    () => scopeBySchool(state.exams, activeSchool.id),
    [state.exams, activeSchool.id]
  );

  const schoolNotices = useMemo(
    () => scopeBySchool(state.notices, activeSchool.id),
    [state.notices, activeSchool.id]
  );

  const schoolMedia = useMemo(
    () => scopeBySchool(state.mediaRequests, activeSchool.id),
    [state.mediaRequests, activeSchool.id]
  );

  const schoolAudits = useMemo(
    () => scopeBySchool(state.audits, activeSchool.id),
    [state.audits, activeSchool.id]
  );

  const nowTime = () =>
    new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  const ensureSafeNav = (
    requestedNav: NavSection,
    role: UserRole,
    school: SchoolConfig
  ): NavSection => {
    if (
      isNavAllowedForRoleAndSchool(
        requestedNav,
        role,
        school,
        NAV_MODULE_MAP[requestedNav]
      )
    ) {
      return requestedNav;
    }
    const fallback = getDefaultNavForRole(role);
    if (
      isNavAllowedForRoleAndSchool(fallback, role, school, NAV_MODULE_MAP[fallback])
    ) {
      return fallback;
    }
    return isNavAllowedForRoleAndSchool("dashboard", role, school)
      ? "dashboard"
      : "mobile";
  };

  const setActiveSchoolId = (id: string) =>
    setState((prev) => {
      const nextSchool = prev.schools.find((s) => s.id === id) ?? prev.schools[0];
      return {
        ...prev,
        activeSchoolId: id,
        activeNav: ensureSafeNav(prev.activeNav, prev.activeRole, nextSchool),
      };
    });

  const setActiveRole = (role: UserRole) =>
    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      const preferred = getDefaultNavForRole(role);
      return {
        ...prev,
        activeRole: role,
        activeNav: ensureSafeNav(preferred, role, school),
      };
    });

  const setActiveNav = (nav: NavSection) =>
    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      return {
        ...prev,
        activeNav: ensureSafeNav(nav, prev.activeRole, school),
      };
    });

  const dismissToast = () =>
    setState((prev) => ({ ...prev, latestWhatsAppToast: null }));

  const createCustomSchool: PathashalaContextValue["createCustomSchool"] = ({
    name,
    city,
    board,
    studentCount,
    packageTier,
    theme,
  }) => {
    const cleanSlug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "")
        .slice(0, 14) || "demoschool";
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 3)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("");
    const nowId = Date.now();
    const newId = `sch-custom-${nowId}`;
    const newSchool: SchoolConfig = {
      id: newId,
      code: `${initials || "SCH"}-2027`,
      name,
      shortName: name.split(/\s+/).slice(0, 2).join(" "),
      city,
      board,
      sessionStart: board === "KSEEB" ? "Late May 2027" : "April 2027",
      studentCount,
      packageTier,
      primaryColor: theme.primaryColor,
      primaryStrong: theme.primaryStrong,
      primarySoft: theme.primarySoft,
      secondaryColor: theme.secondaryColor,
      secondarySoft: theme.secondarySoft,
      domain: `${cleanSlug}.edu.in`,
      tagline: `Empowering students in ${city} with modern academics and transparent parent care.`,
      principalName: "Principal (Visiting Demo)",
      phone: "+91 98450 00000",
      websiteTemplate: "Warm Editorial",
      enabledModules: {
        admissions: true,
        students: true,
        attendance: true,
        fees: true,
        exams: true,
        communication: true,
        website: true,
        media: packageTier === "Complete",
      },
    };

    const seedStudents: Student[] = [
      {
        id: `${newId}-s1`,
        schoolId: newId,
        admissionNo: `${initials}-2027-0101`,
        rollNo: 1,
        name: "Aditi Kulkarni",
        className: "Grade 6",
        section: "A",
        guardianName: "Prashant Kulkarni",
        guardianPhone: "98451 11220",
        dob: "2015-05-14",
        status: "Active",
        annualFee: 22000,
        paidFee: 22000,
        todayAttendance: "Present",
      },
      {
        id: `${newId}-s2`,
        schoolId: newId,
        admissionNo: `${initials}-2027-0102`,
        rollNo: 2,
        name: "Darshan Gowda",
        className: "Grade 6",
        section: "A",
        guardianName: "Suresh Gowda",
        guardianPhone: "94480 44219",
        dob: "2015-08-22",
        status: "Active",
        annualFee: 22000,
        paidFee: 11000,
        todayAttendance: "Present",
      },
      {
        id: `${newId}-s3`,
        schoolId: newId,
        admissionNo: `${initials}-2027-0103`,
        rollNo: 3,
        name: "Meera Nair",
        className: "Grade 6",
        section: "A",
        guardianName: "Lakshmi Nair",
        guardianPhone: "97410 33091",
        dob: "2015-03-04",
        status: "Active",
        annualFee: 22000,
        paidFee: 15000,
        todayAttendance: "Present",
      },
      {
        id: `${newId}-s4`,
        schoolId: newId,
        admissionNo: `${initials}-2027-0104`,
        rollNo: 4,
        name: "Reyansh Verma",
        className: "Grade 6",
        section: "A",
        guardianName: "Anil Verma",
        guardianPhone: "98860 99124",
        dob: "2015-12-09",
        status: "Active",
        annualFee: 22000,
        paidFee: 8000,
        todayAttendance: "Present",
      },
    ];

    const seedEnquiry: Enquiry = {
      id: `${newId}-e1`,
      schoolId: newId,
      childName: "Samaira Joshi",
      classSought: "Grade 6",
      parentName: "Deepak Joshi",
      phone: "98459 10293",
      source: "Walk-in",
      stage: "Documents verified",
      owner: "Admission Desk",
      followUpDate: "2026-12-02",
      notes: "Ready for 1-click admission in demo.",
      createdAt: "Today",
    };

    const seedExam: ExamMark = {
      id: `${newId}-ex1`,
      schoolId: newId,
      studentId: seedStudents[0].id,
      studentName: seedStudents[0].name,
      classLabel: "Grade 6-A",
      examName: "Term 1 Assessment",
      subjects: { english: 89, math: 93, science: 90, social: 86, kannadaOrHindi: 84 },
      locked: false,
    };

    setState((prev) => ({
      ...prev,
      schools: [newSchool, ...prev.schools],
      activeSchoolId: newId,
      activeNav: ensureSafeNav(prev.activeNav, prev.activeRole, newSchool),
      students: [...seedStudents, ...prev.students],
      enquiries: [seedEnquiry, ...prev.enquiries],
      exams: [seedExam, ...prev.exams],
      audits: [
        {
          id: `aud-${nowId}`,
          schoolId: newId,
          actor: "Super Admin",
          action: "White-Label School Provisioned",
          detail: `${name} (${packageTier} ₹${packageTier === "Complete" ? 399 : 249}/student) live in <30 mins.`,
          timestamp: nowTime(),
        },
        ...prev.audits,
      ],
    }));
  };

  const toggleSchoolModule = (moduleKey: ModuleKey) => {
    setState((prev) => {
      const updatedSchools = prev.schools.map((s) =>
        s.id === prev.activeSchoolId
          ? {
              ...s,
              enabledModules: {
                ...s.enabledModules,
                [moduleKey]: !s.enabledModules[moduleKey],
              },
            }
          : s
      );
      const nextSchool =
        updatedSchools.find((s) => s.id === prev.activeSchoolId) ?? updatedSchools[0];
      return {
        ...prev,
        schools: updatedSchools,
        activeNav: ensureSafeNav(prev.activeNav, prev.activeRole, nextSchool),
      };
    });
  };

  const updateSchoolBranding = (updates: Partial<SchoolConfig>) => {
    setState((prev) => ({
      ...prev,
      schools: prev.schools.map((s) =>
        s.id === prev.activeSchoolId ? { ...s, ...updates } : s
      ),
    }));
  };

  const addWebsiteEnquiry: PathashalaContextValue["addWebsiteEnquiry"] = (input) => {
    const normalizedPhone = input.phone.replace(/\D/g, "");
    const duplicate = state.enquiries.some(
      (e) =>
        e.schoolId === activeSchool.id &&
        e.phone.replace(/\D/g, "") === normalizedPhone
    );
    const nowId = Date.now();
    const tStr = nowTime();

    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      const newEnq: Enquiry = {
        id: `enq-${nowId}`,
        schoolId: school.id,
        childName: input.childName,
        classSought: input.classSought,
        parentName: input.parentName,
        phone: input.phone,
        source: "Website Form",
        stage: "New",
        owner: "Admission Desk",
        followUpDate: "2026-12-03",
        notes:
          input.notes || "Submitted via school website admission form (<1 min CRM sync).",
        createdAt: "Just now",
      };

      return {
        ...prev,
        enquiries: [newEnq, ...prev.enquiries],
        demoChecklist: { ...prev.demoChecklist, websiteEnquirySubmitted: true },
        audits: [
          {
            id: `aud-${nowId}`,
            schoolId: school.id,
            actor: "Website Form -> CRM",
            action: "Instant Enquiry Captured",
            detail: `${input.childName} (${input.classSought}) from ${input.parentName} alerted admission desk.`,
            timestamp: tStr,
          },
          ...prev.audits,
        ],
        latestWhatsAppToast: {
          id: `toast-${nowId}`,
          recipient: `Admission Desk (${school.shortName})`,
          message: `New Website Enquiry: ${input.childName} for ${input.classSought}. Parent: ${input.parentName} (${input.phone}).`,
          time: tStr,
        },
      };
    });

    return { duplicateWarning: duplicate };
  };

  const updateEnquiryStage = (enquiryId: string, stage: EnquiryStage) => {
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) =>
        e.id === enquiryId && e.schoolId === prev.activeSchoolId
          ? { ...e, stage }
          : e
      ),
    }));
  };

  const admitEnquiryToStudent = (enquiryId: string, annualFee = 24500) => {
    const nowId = Date.now();
    const tStr = nowTime();

    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      const enq = prev.enquiries.find(
        (e) => e.id === enquiryId && e.schoolId === school.id
      );
      if (!enq || enq.stage === "Admitted") return prev;

      const { student, exam } = buildAdmittedStudentFromEnquiry(
        enq,
        school,
        prev.students,
        annualFee,
        nowId
      );

      return {
        ...prev,
        enquiries: prev.enquiries.map((e) =>
          e.id === enquiryId ? { ...e, stage: "Admitted" } : e
        ),
        students: [student, ...prev.students],
        exams: [exam, ...prev.exams],
        demoChecklist: { ...prev.demoChecklist, studentAdmitted: true },
        audits: [
          {
            id: `aud-${nowId}`,
            schoolId: school.id,
            actor: "Admission Desk",
            action: "1-Click Student Admitted",
            detail: `${enq.childName} (${student.className}) -> ${student.admissionNo}. Parent login & ₹${annualFee.toLocaleString("en-IN")} fee plan auto-created.`,
            timestamp: tStr,
          },
          ...prev.audits,
        ],
        latestWhatsAppToast: {
          id: `toast-${nowId}`,
          recipient: `${enq.parentName} (${enq.phone})`,
          message: `Welcome to ${school.name}! ${enq.childName} is admitted in ${student.className} (${student.admissionNo}). Parent app login & fee plan are active.`,
          time: tStr,
        },
      };
    });
  };

  const importStudentsBatch: PathashalaContextValue["importStudentsBatch"] = (rows) => {
    if (rows.length === 0) return;
    const nowId = Date.now();
    const tStr = nowTime();

    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      let runningStudents = [...prev.students];
      const imported: Student[] = [];

      rows.forEach((row, idx) => {
        const admNo = nextAdmissionNumber(school, runningStudents);
        const stu: Student = {
          id: `stu-imp-${nowId}-${idx}`,
          schoolId: school.id,
          admissionNo: admNo,
          rollNo: scopeBySchool(runningStudents, school.id).length + 1,
          name: row.name,
          className: row.className,
          section: row.section,
          guardianName: row.guardianName,
          guardianPhone: row.guardianPhone,
          dob: "2015-04-10",
          status: "Active",
          annualFee: row.annualFee,
          paidFee: 0,
          todayAttendance: "Present",
        };
        imported.push(stu);
        runningStudents = [stu, ...runningStudents];
      });

      return {
        ...prev,
        students: [...imported, ...prev.students],
        audits: [
          {
            id: `aud-${nowId}`,
            schoolId: school.id,
            actor: "Clerk (Excel Import)",
            action: "Bulk Student Import",
            detail: `${imported.length} valid student rows imported with 0 duplicates.`,
            timestamp: tStr,
          },
          ...prev.audits,
        ],
      };
    });
  };

  const isClassAttendanceSubmitted = (classLabel: string) =>
    Boolean(state.submittedAttendanceClasses[classKey(activeSchool.id, classLabel)]);

  const updateStudentAttendance = (
    studentId: string,
    status: AttendanceStatus,
    editReason = ""
  ): { error: string | null } => {
    const target = state.students.find(
      (s) => s.id === studentId && s.schoolId === activeSchool.id
    );
    if (!target) return { error: "Student not found in active school." };

    const isSubmitted = isClassAttendanceSubmitted(
      `${target.className}-${target.section}`
    );
    const nowId = Date.now();
    const tStr = nowTime();
    const outcome = applyAttendanceChange(
      target,
      activeSchool.id,
      status,
      isSubmitted,
      editReason,
      tStr,
      nowId
    );

    if (outcome.error) {
      return { error: outcome.error };
    }

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === studentId ? outcome.updatedStudent : s
      ),
      audits: outcome.audit ? [outcome.audit, ...prev.audits] : prev.audits,
    }));

    return { error: null };
  };

  const submitClassAttendance = (classLabel: string, durationSec: number) => {
    const nowId = Date.now();
    const tStr = nowTime();

    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      const affected = prev.students.filter(
        (s) =>
          s.schoolId === school.id &&
          (classLabel === "All Classes" ||
            `${s.className}-${s.section}` === classLabel)
      );
      const absentees = affected.filter((s) => s.todayAttendance === "Absent");
      const alertText =
        absentees.length > 0
          ? `Attendance Alert (${school.shortName}): ${absentees.map((a) => a.name).join(", ")} marked ABSENT today. Reply if on leave.`
          : `All ${affected.length} students in ${classLabel} marked Present in ${durationSec}s.`;

      const nextSubmitted = { ...prev.submittedAttendanceClasses };
      affected.forEach((s) => {
        nextSubmitted[classKey(school.id, `${s.className}-${s.section}`)] = true;
      });

      return {
        ...prev,
        submittedAttendanceClasses: nextSubmitted,
        demoChecklist: { ...prev.demoChecklist, attendanceMarkedAndAlerted: true },
        audits: [
          {
            id: `aud-${nowId}`,
            schoolId: school.id,
            actor: "Teacher / Class Register",
            action: "Attendance Submitted",
            detail: `${classLabel} (${affected.length} students) marked in ${durationSec}s (${absentees.length} absent). Parent Push & WhatsApp alerts triggered.`,
            timestamp: tStr,
          },
          ...prev.audits,
        ],
        latestWhatsAppToast: {
          id: `toast-${nowId}`,
          recipient:
            absentees.length > 0
              ? `${absentees[0].guardianName} (${absentees[0].guardianPhone})`
              : `${classLabel} Attendance Log`,
          message: alertText,
          time: tStr,
        },
      };
    });
  };

  const collectFee: PathashalaContextValue["collectFee"] = ({
    studentId,
    amount,
    mode,
    feeHead,
    sendWhatsApp,
  }) => {
    const stu = state.students.find(
      (s) => s.id === studentId && s.schoolId === activeSchool.id
    );
    if (!stu || !Number.isFinite(amount) || amount <= 0) return null;

    const nowId = Date.now();
    const tStr = nowTime();
    const result = applyFeeCollection(
      stu,
      activeSchool,
      state.receipts,
      amount,
      mode,
      feeHead,
      sendWhatsApp,
      tStr,
      nowId
    );
    if (!result) return null;

    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      const latestStu = prev.students.find(
        (s) => s.id === studentId && s.schoolId === school.id
      );
      if (!latestStu) return prev;
      const committed = applyFeeCollection(
        latestStu,
        school,
        prev.receipts,
        amount,
        mode,
        feeHead,
        sendWhatsApp,
        tStr,
        nowId
      );
      if (!committed) return prev;

      return {
        ...prev,
        receipts: [committed.receipt, ...prev.receipts],
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, paidFee: committed.updatedPaidFee } : s
        ),
        demoChecklist: { ...prev.demoChecklist, feeCollectedAndReceiptSent: true },
        audits: [committed.audit, ...prev.audits],
        latestWhatsAppToast: sendWhatsApp
          ? {
              id: `toast-${nowId}`,
              recipient: `${latestStu.guardianName} (${latestStu.guardianPhone})`,
              message: `${school.name} Receipt ${committed.receipt.receiptNo}: Received ₹${amount.toLocaleString("en-IN")} via ${mode} for ${latestStu.name}. PDF attached.`,
              time: tStr,
            }
          : prev.latestWhatsAppToast,
      };
    });

    return result.receipt;
  };

  const cancelReceipt = (receiptId: string, reason: string) => {
    const nowId = Date.now();
    const tStr = nowTime();

    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      const rec = prev.receipts.find(
        (r) => r.id === receiptId && r.schoolId === school.id
      );
      if (!rec) return prev;
      const stu = prev.students.find((s) => s.id === rec.studentId);
      const outcome = applyReceiptCancellation(
        rec,
        stu,
        school.id,
        reason,
        tStr,
        nowId
      );
      if (!outcome) return prev;

      return {
        ...prev,
        receipts: prev.receipts.map((r) =>
          r.id === receiptId ? outcome.cancelledReceipt : r
        ),
        students:
          outcome.updatedPaidFee !== null
            ? prev.students.map((s) =>
                s.id === rec.studentId
                  ? { ...s, paidFee: outcome.updatedPaidFee! }
                  : s
              )
            : prev.students,
        audits: [outcome.audit, ...prev.audits],
      };
    });
  };

  const applyStudentConcession = (
    studentId: string,
    amount: number,
    reason: string
  ): boolean => {
    const stu = state.students.find(
      (s) => s.id === studentId && s.schoolId === activeSchool.id
    );
    if (!stu) return false;
    const nowId = Date.now();
    const tStr = nowTime();
    const check = applyConcession(stu, activeSchool.id, amount, reason, tStr, nowId);
    if (!check) return false;

    setState((prev) => {
      const latestStu = prev.students.find(
        (s) => s.id === studentId && s.schoolId === prev.activeSchoolId
      );
      if (!latestStu) return prev;
      const res = applyConcession(
        latestStu,
        prev.activeSchoolId,
        amount,
        reason,
        tStr,
        nowId
      );
      if (!res) return prev;
      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId ? { ...s, annualFee: res.updatedAnnualFee } : s
        ),
        audits: [res.audit, ...prev.audits],
      };
    });
    return true;
  };

  const updateExamMark = (
    examId: string,
    subject: keyof ExamMark["subjects"],
    score: number
  ) => {
    const clamped = Math.max(0, Math.min(100, Math.round(score)));
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((x) =>
        x.id === examId && x.schoolId === prev.activeSchoolId && !x.locked
          ? { ...x, subjects: { ...x.subjects, [subject]: clamped } }
          : x
      ),
    }));
  };

  const toggleExamLock = (examId: string) => {
    const nowId = Date.now();
    const tStr = nowTime();

    setState((prev) => {
      const target = prev.exams.find(
        (x) => x.id === examId && x.schoolId === prev.activeSchoolId
      );
      if (!target) return prev;
      const nextLocked = !target.locked;

      return {
        ...prev,
        exams: prev.exams.map((x) =>
          x.id === examId ? { ...x, locked: nextLocked } : x
        ),
        demoChecklist: nextLocked
          ? { ...prev.demoChecklist, reportCardGenerated: true }
          : prev.demoChecklist,
        audits: [
          {
            id: `aud-${nowId}`,
            schoolId: prev.activeSchoolId,
            actor: "Principal / Exam Cell",
            action: nextLocked
              ? "Marks Locked & Report Card Ready"
              : "Marks Unlocked",
            detail: `${target.studentName} (${target.examName}) ${nextLocked ? "verified and published" : "re-opened for edit"}.`,
            timestamp: tStr,
          },
          ...prev.audits,
        ],
      };
    });
  };

  const sendNotice: PathashalaContextValue["sendNotice"] = ({
    title,
    body,
    audience,
    channel,
    isEmergency,
  }) => {
    const nowId = Date.now();
    const tStr = nowTime();

    setState((prev) => {
      const school =
        prev.schools.find((s) => s.id === prev.activeSchoolId) ?? prev.schools[0];
      const newNotice: NoticeMessage = {
        id: `not-${nowId}`,
        schoolId: school.id,
        title,
        body,
        audience,
        channel,
        sentAt: `Today, ${tStr}`,
        readCount: Math.round(school.studentCount * 0.42),
        totalTargets: school.studentCount,
        isEmergency,
      };

      return {
        ...prev,
        notices: [newNotice, ...prev.notices],
        latestWhatsAppToast: {
          id: `toast-${nowId}`,
          recipient: `${audience} (${channel})`,
          message: `${isEmergency ? "[EMERGENCY] " : ""}${title}: ${body}`,
          time: tStr,
        },
      };
    });
  };

  const addMediaRequest = (title: string, type: "Static Creative" | "Short Video") => {
    setState((prev) => ({
      ...prev,
      mediaRequests: [
        {
          id: `med-${Date.now()}`,
          schoolId: prev.activeSchoolId,
          title,
          type,
          status: "Requested",
          dueDate: "09 Dec 2026",
        },
        ...prev.mediaRequests,
      ],
    }));
  };

  const updateMediaStatus = (id: string, status: MediaRequest["status"]) => {
    setState((prev) => ({
      ...prev,
      mediaRequests: prev.mediaRequests.map((m) =>
        m.id === id && m.schoolId === prev.activeSchoolId ? { ...m, status } : m
      ),
    }));
  };

  const updateLead = (leadId: number, updates: Partial<SchoolLead>) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, ...updates } : l)),
    }));
  };

  const resetDemoState = () => {
    const fresh = buildInitialState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem("deplorix_pathashala_v1");
    } catch {
      // ignore
    }
  };

  const value: PathashalaContextValue = {
    ...state,
    activeSchool,
    schoolStudents,
    schoolEnquiries,
    schoolReceipts,
    schoolExams,
    schoolNotices,
    schoolMedia,
    schoolAudits,
    setActiveSchoolId,
    setActiveRole,
    setActiveNav,
    dismissToast,
    createCustomSchool,
    toggleSchoolModule,
    updateSchoolBranding,
    addWebsiteEnquiry,
    updateEnquiryStage,
    admitEnquiryToStudent,
    importStudentsBatch,
    isClassAttendanceSubmitted,
    updateStudentAttendance,
    submitClassAttendance,
    collectFee,
    cancelReceipt,
    applyStudentConcession,
    updateExamMark,
    toggleExamLock,
    sendNotice,
    addMediaRequest,
    updateMediaStatus,
    updateLead,
    resetDemoState,
  };

  return (
    <PathashalaContext.Provider value={value}>
      {children}
    </PathashalaContext.Provider>
  );
}

export function usePathashala() {
  const ctx = useContext(PathashalaContext);
  if (!ctx) {
    throw new Error("usePathashala must be used within PathashalaProvider");
  }
  return ctx;
}
