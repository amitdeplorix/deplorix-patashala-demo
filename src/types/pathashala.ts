export type UserRole =
  | "Principal"
  | "Accountant"
  | "Admission Desk"
  | "Teacher"
  | "Parent"
  | "Super Admin";

export type PackageTier = "Core" | "Complete";

export type ModuleKey =
  | "admissions"
  | "students"
  | "attendance"
  | "fees"
  | "exams"
  | "communication"
  | "website"
  | "media";

export interface SchoolConfig {
  id: string;
  code: string;
  name: string;
  shortName: string;
  city: string;
  board: "CBSE" | "KSEEB" | "ICSE";
  sessionStart: string;
  studentCount: number;
  packageTier: PackageTier;
  primaryColor: string;
  primaryStrong: string;
  primarySoft: string;
  secondaryColor: string;
  secondarySoft: string;
  domain: string;
  tagline: string;
  principalName: string;
  phone: string;
  websiteTemplate: "Warm Editorial" | "Modern Campus" | "Classic Academic";
  enabledModules: Record<ModuleKey, boolean>;
}

export type EnquiryStage =
  | "New"
  | "Contacted"
  | "Visit scheduled"
  | "Applied"
  | "Documents verified"
  | "Admitted"
  | "Lost";

export interface Enquiry {
  id: string;
  schoolId: string;
  childName: string;
  classSought: string;
  parentName: string;
  phone: string;
  source: "Website Form" | "Walk-in" | "Phone" | "WhatsApp";
  stage: EnquiryStage;
  owner: string;
  followUpDate: string;
  notes: string;
  createdAt: string;
}

export type AttendanceStatus = "Present" | "Absent" | "Late" | "Half Day" | "On Leave";

export interface Student {
  id: string;
  schoolId: string;
  admissionNo: string;
  rollNo: number;
  name: string;
  className: string;
  section: string;
  guardianName: string;
  guardianPhone: string;
  dob: string;
  status: "Active" | "Transferred" | "Passed Out";
  annualFee: number;
  paidFee: number;
  todayAttendance: AttendanceStatus;
  attendanceLastUpdated?: string;
}

export interface FeeReceipt {
  id: string;
  receiptNo: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  classLabel: string;
  amount: number;
  mode: "Cash" | "UPI" | "Online" | "Cheque";
  feeHead: "Tuition" | "Admission" | "Transport" | "Exam" | "Books & Uniform";
  date: string;
  time: string;
  status: "Paid" | "Cancelled";
  cancelReason?: string;
  whatsappSent: boolean;
}

export interface ExamMark {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: string;
  classLabel: string;
  examName: string;
  subjects: {
    english: number;
    math: number;
    science: number;
    social: number;
    kannadaOrHindi: number;
  };
  locked: boolean;
}

export interface NoticeMessage {
  id: string;
  schoolId: string;
  title: string;
  body: string;
  audience: string;
  channel: "WhatsApp + Push" | "SMS + Push" | "Push";
  sentAt: string;
  readCount: number;
  totalTargets: number;
  isEmergency?: boolean;
}

export interface MediaRequest {
  id: string;
  schoolId: string;
  title: string;
  type: "Static Creative" | "Short Video";
  status: "Requested" | "In Design" | "Approver Check" | "School Approved" | "Delivered";
  dueDate: string;
}

export interface AuditEntry {
  id: string;
  schoolId: string;
  actor: string;
  action: string;
  detail: string;
  timestamp: string;
}

export type LeadStage =
  | "Lead"
  | "Discovery meeting"
  | "Demo"
  | "Pilot or proposal"
  | "Negotiation"
  | "Signed";

export interface SchoolLead {
  id: number;
  school: string;
  region: "Udupi" | "Mangalore" | "Uttarakhand";
  area: string;
  hasWebsite: boolean;
  wave: 1 | 2 | 3;
  phoneOrEmail: string;
  management: string;
  currentSoftware: string;
  stage: LeadStage;
}

export type NavSection =
  | "dashboard"
  | "admissions"
  | "students"
  | "attendance"
  | "fees"
  | "exams"
  | "communication"
  | "website"
  | "media"
  | "mobile"
  | "superadmin";

export interface DemoChecklistState {
  websiteEnquirySubmitted: boolean;
  studentAdmitted: boolean;
  attendanceMarkedAndAlerted: boolean;
  feeCollectedAndReceiptSent: boolean;
  reportCardGenerated: boolean;
}
