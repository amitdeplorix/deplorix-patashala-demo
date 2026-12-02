"use client";

import React, { useState } from "react";
import { FileCheck2, GraduationCap, Lock, Printer, Unlock, X } from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { calculateGrade, computeExamSummary } from "@/lib/domain";
import { ExamMark } from "@/types/pathashala";

export function ExamsView() {
  const { activeSchool, schoolExams, updateExamMark, toggleExamLock } = usePathashala();
  const [reportStudent, setReportStudent] = useState<ExamMark | null>(null);

  const computed = schoolExams.map((ex) => ({
    ...ex,
    ...computeExamSummary(ex),
  }));

  const sortedRanks = [...computed].sort((a, b) => b.total - a.total);

  return (
    <div className="grid-12">
      <div className="col-12 card no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="eyebrow">Section 6.6 · Story S12</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            Exams, Marks Verification Lock & Report Cards
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Edit marks below, click <strong>Verify & Lock</strong>, and preview or print the school-branded PDF report card on letterhead.
          </p>
        </div>
        <button
          className="btn btn-dark"
          disabled={computed.length === 0}
          onClick={() => setReportStudent(schoolExams[0] || null)}
        >
          <FileCheck2 size={15} /> Preview Class Report Card
        </button>
      </div>

      <div className="col-12 card no-print">
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student</th>
                <th>English</th>
                <th>Math</th>
                <th>Science</th>
                <th>Social</th>
                <th>2nd Lang</th>
                <th>Total / 500</th>
                <th>Grade</th>
                <th>Verification</th>
                <th>Report Card</th>
              </tr>
            </thead>
            <tbody>
              {computed.map((ex) => {
                const rank = sortedRanks.findIndex((r) => r.id === ex.id) + 1;
                const subjectKeys: Array<keyof ExamMark["subjects"]> = [
                  "english",
                  "math",
                  "science",
                  "social",
                  "kannadaOrHindi",
                ];
                return (
                  <tr key={ex.id}>
                    <td className="tabular" style={{ fontWeight: 800 }}>#{rank}</td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{ex.studentName}</div>
                      <div className="muted">{ex.classLabel} · {ex.examName}</div>
                    </td>
                    {subjectKeys.map((sub) => (
                      <td key={sub}>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          disabled={ex.locked}
                          className="input tabular"
                          style={{ width: 64, padding: "6px 8px", textAlign: "center" }}
                          value={ex.subjects[sub]}
                          onChange={(e) => updateExamMark(ex.id, sub, Number(e.target.value))}
                        />
                      </td>
                    ))}
                    <td className="tabular" style={{ fontWeight: 800 }}>
                      {ex.total} ({ex.pct}%)
                    </td>
                    <td>
                      <span className="pill pill-primary">{ex.grade}</span>
                    </td>
                    <td>
                      <button
                        className={`btn btn-sm ${ex.locked ? "btn-green" : "btn-primary"}`}
                        onClick={() => toggleExamLock(ex.id)}
                      >
                        {ex.locked ? <Lock size={12} /> : <Unlock size={12} />}
                        {ex.locked ? "Locked" : "Verify & Lock"}
                      </button>
                    </td>
                    <td>
                      <button
                        className="btn btn-dark btn-sm"
                        onClick={() => setReportStudent(ex)}
                      >
                        <GraduationCap size={13} /> PDF
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Card PDF Letterhead Modal */}
      {reportStudent && (
        <div className="modal-backdrop" onClick={() => setReportStudent(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span className="pill pill-primary">School Letterhead Report Card (Story S12)</span>
              <div style={{ display: "flex", gap: 6 }}>
                <button className="btn btn-dark btn-sm" onClick={() => window.print()}>
                  <Printer size={13} /> Print / Save PDF
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setReportStudent(null)}>
                  <X size={15} />
                </button>
              </div>
            </div>
            {(() => {
              const { total, maxTotal, pct, grade } = computeExamSummary(reportStudent);
              return (
                <div
                  style={{
                    border: `2px solid ${activeSchool.primaryColor}`,
                    borderRadius: 22,
                    padding: 22,
                    background: "#fff",
                  }}
                >
                  <div style={{ textAlign: "center", borderBottom: "1px solid var(--line)", paddingBottom: 12, marginBottom: 14 }}>
                    <div style={{ fontWeight: 800, fontSize: 18, color: activeSchool.primaryStrong }}>
                      {activeSchool.name}
                    </div>
                    <div className="muted">
                      {activeSchool.city} · {activeSchool.board} Progress Report · {reportStudent.examName}
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14, fontSize: 13 }}>
                    <div><strong>Student:</strong> {reportStudent.studentName}</div>
                    <div><strong>Class:</strong> {reportStudent.classLabel}</div>
                  </div>
                  <table className="erp-table" style={{ marginBottom: 14 }}>
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Max</th>
                        <th>Scored</th>
                        <th>Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ["English", reportStudent.subjects.english],
                        ["Mathematics", reportStudent.subjects.math],
                        ["Science", reportStudent.subjects.science],
                        ["Social Science", reportStudent.subjects.social],
                        ["Kannada / Hindi", reportStudent.subjects.kannadaOrHindi],
                      ].map(([label, score]) => (
                        <tr key={String(label)}>
                          <td>{label}</td>
                          <td className="tabular">100</td>
                          <td className="tabular" style={{ fontWeight: 700 }}>{score}</td>
                          <td>{calculateGrade(Number(score))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="card-soft" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div className="muted">Overall Result</div>
                      <strong className="tabular" style={{ fontSize: 16 }}>
                        {total} / {maxTotal} ({pct}%) · Grade {grade}
                      </strong>
                    </div>
                    <span className={`pill ${reportStudent.locked ? "pill-green" : "pill-amber"}`}>
                      {reportStudent.locked ? "Verified & Published" : "Draft (Unlockable)"}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
