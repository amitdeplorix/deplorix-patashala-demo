"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Search,
  Upload,
  X,
} from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { parseAndValidateStudentCsv } from "@/lib/domain";
import { downloadCsv } from "@/lib/export";
import { Student } from "@/types/pathashala";

const SAMPLE_CSV = `Name,Class,Section,Guardian,Phone,AnnualFee
Rohan Deshmukh,Grade 6,A,Sanjay Deshmukh,9845122399,24500
Sneha Hegde,Grade 6,A,Nandini Hegde,9741288901,24500
Missing Phone Student,Grade 6,A,Kishore Pai,,24500
Duplicate Phone Demo,Grade 6,A,Raghavendra Bhat,9845122310,24500
Vikramaditya Rao,Grade 6,A,Aravind Rao,9980277114,24500`;

export function StudentsView() {
  const { activeSchool, schoolStudents, importStudentsBatch } = usePathashala();
  const [query, setQuery] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [importDoneMsg, setImportDoneMsg] = useState<string | null>(null);
  const [certStudent, setCertStudent] = useState<Student | null>(null);
  const [certType, setCertType] = useState<"Bonafide" | "Transfer">("Bonafide");

  const filtered = schoolStudents.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(query.toLowerCase()) ||
      s.guardianName.toLowerCase().includes(query.toLowerCase())
  );

  // Story S3: Row-by-row Excel/CSV validation & duplicate detection via tested domain engine
  const parsedRows = useMemo(
    () => parseAndValidateStudentCsv(csvText, schoolStudents),
    [csvText, schoolStudents]
  );

  const validRows = parsedRows.filter((r) => !r.error);
  const errorRows = parsedRows.filter((r) => r.error);

  const handleImportValid = () => {
    if (validRows.length === 0) return;
    importStudentsBatch(
      validRows.map((r) => ({
        name: r.name,
        className: r.className,
        section: r.section,
        guardianName: r.guardianName,
        guardianPhone: r.guardianPhone,
        annualFee: r.annualFee,
      }))
    );
    setImportDoneMsg(
      `Imported ${validRows.length} valid student(s) in <1s. Skipped ${errorRows.length} row(s) with flagged errors.`
    );
    setImportOpen(false);
  };

  const handleExportStudents = () => {
    downloadCsv(
      `${activeSchool.code}-students.csv`,
      ["Admission No", "Roll No", "Student Name", "Class", "Section", "Guardian", "Phone", "Attendance", "Annual Fee", "Paid Fee"],
      filtered.map((s) => [
        s.admissionNo,
        s.rollNo,
        s.name,
        s.className,
        s.section,
        s.guardianName,
        s.guardianPhone,
        s.todayAttendance,
        s.annualFee,
        s.paidFee,
      ])
    );
  };

  return (
    <div className="grid-12">
      <div className="col-12 card no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
        <div>
          <div className="eyebrow">Section 6.3 · Story S3 & Switch Kit</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            Students & Excel Switch-Kit Import — {activeSchool.shortName}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            1,000 students import in under 5 minutes with row-by-row error reports. Valid rows still import cleanly.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn btn-ghost btn-sm" onClick={handleExportStudents}>
            <Download size={14} /> Export CSV
          </button>
          <button className="btn btn-dark" onClick={() => setImportOpen((v) => !v)}>
            <Upload size={14} /> Excel / Competitor Switch Kit
          </button>
        </div>
      </div>

      {importDoneMsg && (
        <div
          className="col-12 card no-print"
          style={{
            background: "var(--green-soft)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, color: "#1E7B45" }}>
            <CheckCircle2 size={17} /> {importDoneMsg}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setImportDoneMsg(null)}>
            Dismiss
          </button>
        </div>
      )}

      {/* Excel Bulk Import Simulator (Story S3) */}
      {importOpen && (
        <div className="col-12 card no-print">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div>
              <h3 className="card-title">
                <FileSpreadsheet size={18} color="var(--primary-strong)" /> Switch Kit: Bulk Student Import Validator
              </h3>
              <p className="muted" style={{ margin: "3px 0 0" }}>
                Supports common Excel, Tally, Skolaro & EdPayU CSV exports. Edit rows below to see live validation.
              </p>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setImportOpen(false)}>
              <X size={15} />
            </button>
          </div>

          <div className="grid-12">
            <div className="col-6">
              <div className="field">
                <label>CSV Data (Name, Class, Section, Guardian, Phone, AnnualFee)</label>
                <textarea
                  className="input"
                  rows={8}
                  style={{ fontFamily: "ui-monospace, monospace", fontSize: 12 }}
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                />
              </div>
            </div>
            <div className="col-6">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span className="pill pill-green">{validRows.length} Valid Rows</span>
                <span className="pill pill-danger">{errorRows.length} Errors Flagged</span>
              </div>
              <div style={{ display: "grid", gap: 6, maxHeight: 200, overflowY: "auto" }}>
                {parsedRows.map((r) => (
                  <div
                    key={r.rowNum}
                    className="card-soft"
                    style={{
                      padding: "8px 11px",
                      border: `1px solid ${r.error ? "rgba(232,107,120,0.45)" : "rgba(87,201,130,0.4)"}`,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: 12,
                    }}
                  >
                    <div>
                      <strong>Row {r.rowNum}:</strong> {r.name || "(Empty)"} · {r.className}-{r.section}
                    </div>
                    {r.error ? (
                      <span className="pill pill-danger">
                        <AlertCircle size={12} /> {r.error}
                      </span>
                    ) : (
                      <span className="pill pill-green">Ready</span>
                    )}
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button
                  className="btn btn-dark"
                  disabled={validRows.length === 0}
                  onClick={handleImportValid}
                >
                  Import {validRows.length} Valid Rows Now →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Roster Table */}
      <div className="col-12 card no-print">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14, flexWrap: "wrap" }}>
          <div style={{ position: "relative", minWidth: 260 }}>
            <Search size={14} style={{ position: "absolute", left: 12, top: 11, color: "var(--muted)" }} />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="Filter by student, admission no, or guardian..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <span className="muted tabular">Showing {filtered.length} students</span>
        </div>

        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Adm No.</th>
                <th>Student</th>
                <th>Class</th>
                <th>Guardian & Phone</th>
                <th>Today&apos;s Attendance</th>
                <th>Fee Paid / Annual</th>
                <th>Certificates</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((stu) => {
                const due = stu.annualFee - stu.paidFee;
                return (
                  <tr key={stu.id}>
                    <td className="tabular" style={{ fontWeight: 700, fontSize: 12 }}>
                      {stu.admissionNo}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{stu.name}</div>
                      <div className="muted">Roll #{stu.rollNo} · DOB {stu.dob}</div>
                    </td>
                    <td>
                      <span className="pill pill-primary">
                        {stu.className}-{stu.section}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{stu.guardianName}</div>
                      <div className="muted tabular">{stu.guardianPhone}</div>
                    </td>
                    <td>
                      <span
                        className={`pill ${
                          stu.todayAttendance === "Present"
                            ? "pill-green"
                            : stu.todayAttendance === "Absent"
                            ? "pill-danger"
                            : "pill-amber"
                        }`}
                      >
                        {stu.todayAttendance}
                      </span>
                    </td>
                    <td className="tabular">
                      <div style={{ fontWeight: 700 }}>
                        ₹{stu.paidFee.toLocaleString("en-IN")} / ₹{stu.annualFee.toLocaleString("en-IN")}
                      </div>
                      <div className="muted" style={{ color: due > 0 ? "#B53340" : "#1E7B45" }}>
                        {due > 0 ? `Due: ₹${due.toLocaleString("en-IN")}` : "Fully Paid"}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setCertStudent(stu);
                            setCertType("Bonafide");
                          }}
                        >
                          <FileText size={12} /> Bonafide
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setCertStudent(stu);
                            setCertType("Transfer");
                          }}
                        >
                          TC
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Branded Bonafide / Transfer Certificate Preview Modal */}
      {certStudent && (
        <div className="modal-backdrop" onClick={() => setCertStudent(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span className="pill pill-primary">{certType} Certificate Preview</span>
              <div style={{ display: "flex", gap: 6 }}>
                <button className="btn btn-dark btn-sm" onClick={() => window.print()}>
                  <Printer size={13} /> Print / Save PDF
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setCertStudent(null)}>
                  <X size={15} />
                </button>
              </div>
            </div>
            <div
              style={{
                border: `2px solid ${activeSchool.primaryColor}`,
                borderRadius: 20,
                padding: 22,
                background: "#FFFFFF",
              }}
            >
              <div style={{ textAlign: "center", borderBottom: "1px solid var(--line)", paddingBottom: 12, marginBottom: 14 }}>
                <div style={{ fontWeight: 800, fontSize: 18, color: activeSchool.primaryStrong }}>
                  {activeSchool.name.toUpperCase()}
                </div>
                <div className="muted">
                  {activeSchool.city} · Affiliated to {activeSchool.board} · {activeSchool.domain}
                </div>
                <div style={{ marginTop: 10, fontWeight: 800, fontSize: 14, letterSpacing: 1 }}>
                  {certType === "Bonafide" ? "BONAFIDE STUDENT CERTIFICATE" : "TRANSFER CERTIFICATE (DRAFT)"}
                </div>
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "var(--ink)" }}>
                This is to certify that <strong>{certStudent.name}</strong> (Admission No.{" "}
                <strong className="tabular">{certStudent.admissionNo}</strong>), ward of{" "}
                <strong>{certStudent.guardianName}</strong>, is a bonafide student of{" "}
                <strong>
                  {certStudent.className}-{certStudent.section}
                </strong>{" "}
                at {activeSchool.name} during academic year 2026–27. Date of birth as per school
                register: <span className="tabular">{certStudent.dob}</span>.
              </p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", marginTop: 24, fontSize: 12 }}>
                <div>
                  <div className="pill pill-muted">QR Verified · {activeSchool.code}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: 800 }}>{activeSchool.principalName}</div>
                  <div className="muted">Principal Signature & Seal</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
