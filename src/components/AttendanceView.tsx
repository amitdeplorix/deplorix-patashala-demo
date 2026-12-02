"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Lock,
  MessageSquare,
  Smartphone,
} from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { AttendanceStatus } from "@/types/pathashala";

const STATUSES: AttendanceStatus[] = ["Present", "Absent", "Late", "Half Day", "On Leave"];

export function AttendanceView() {
  const {
    activeSchool,
    schoolStudents,
    isClassAttendanceSubmitted,
    updateStudentAttendance,
    submitClassAttendance,
    setActiveNav,
  } = usePathashala();

  const classOptions = useMemo(() => {
    const seen = new Set<string>();
    const opts: string[] = [];
    schoolStudents.forEach((s) => {
      const label = `${s.className}-${s.section}`;
      if (!seen.has(label)) {
        seen.add(label);
        opts.push(label);
      }
    });
    return opts;
  }, [schoolStudents]);

  const [selectedClassLabel, setSelectedClassLabel] = useState<string>(
    classOptions[0] || "All Classes"
  );
  const [editReason, setEditReason] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (
      selectedClassLabel !== "All Classes" &&
      !classOptions.includes(selectedClassLabel)
    ) {
      setSelectedClassLabel(classOptions[0] || "All Classes");
    }
  }, [activeSchool.id, classOptions, selectedClassLabel]);

  const visibleStudents = useMemo(() => {
    if (selectedClassLabel === "All Classes") return schoolStudents;
    return schoolStudents.filter(
      (s) => `${s.className}-${s.section}` === selectedClassLabel
    );
  }, [schoolStudents, selectedClassLabel]);

  const isSelectedClassSubmitted =
    selectedClassLabel !== "All Classes"
      ? isClassAttendanceSubmitted(selectedClassLabel)
      : classOptions.some((c) => isClassAttendanceSubmitted(c));

  const present = visibleStudents.filter((s) => s.todayAttendance === "Present").length;
  const absent = visibleStudents.filter((s) => s.todayAttendance === "Absent").length;
  const late = visibleStudents.filter((s) => s.todayAttendance === "Late").length;

  const handlePublish = () => {
    submitClassAttendance(selectedClassLabel, 42);
    setSubmittedNotice(true);
    setErrorMsg(null);
  };

  const handleStatusTap = (studentId: string, status: AttendanceStatus) => {
    const res = updateStudentAttendance(studentId, status, editReason);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setErrorMsg(null);
      if (isSelectedClassSubmitted) {
        setEditReason("");
      }
    }
  };

  return (
    <div className="grid-12">
      <div className="col-12 card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="eyebrow">Section 6.4 · Stories S4 & S5</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            Daily Attendance & Parent Alerts — {activeSchool.shortName}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            All present by default; tap only absentees. Edits after submission require a logged reason and write to the audit trail.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <select
            aria-label="Filter attendance by class"
            className="select-pill"
            value={selectedClassLabel}
            onChange={(e) => {
              setSelectedClassLabel(e.target.value);
              setErrorMsg(null);
            }}
          >
            <option value="All Classes">All Classes ({schoolStudents.length})</option>
            {classOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setActiveNav("mobile")}>
            <Smartphone size={14} /> Try 2-Min Teacher Phone App
          </button>
          <button className="btn btn-dark" onClick={handlePublish}>
            <MessageSquare size={14} /> Submit & Alert Parents
          </button>
        </div>
      </div>

      {submittedNotice && (
        <div className="col-12 card" style={{ background: "var(--green-soft)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, color: "#1E7B45" }}>
            <CheckCircle2 size={17} /> Attendance submitted & Push/WhatsApp alerts dispatched for {absent} absent student(s).
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setSubmittedNotice(false)}>Dismiss</button>
        </div>
      )}

      {errorMsg && (
        <div
          className="col-12 card"
          role="alert"
          style={{
            background: "var(--amber-soft)",
            border: "1px solid rgba(245,184,73,0.45)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, color: "#946109" }}>
            <AlertTriangle size={17} /> {errorMsg}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setErrorMsg(null)}>Dismiss</button>
        </div>
      )}

      <div className="col-4 card">
        <div className="muted">Present Today</div>
        <div className="metric-val" style={{ color: "var(--green)" }}>{present}</div>
        <span className="pill pill-green">Default present flow</span>
      </div>
      <div className="col-4 card">
        <div className="muted">Absent (Parent Alert Queued)</div>
        <div className="metric-val" style={{ color: "#B53340" }}>{absent}</div>
        <span className="pill pill-danger">SMS + WhatsApp within 5 min</span>
      </div>
      <div className="col-4 card">
        <div className="muted">Late / Half Day / Leave</div>
        <div className="metric-val">{late}</div>
        <span className="pill pill-amber">Logged with timestamp</span>
      </div>

      <div className="col-12 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h3 className="card-title">
              <CalendarCheck2 size={17} color="var(--primary-strong)" /> Class Attendance Register
            </h3>
            {isSelectedClassSubmitted && (
              <span className="pill pill-amber">
                <Lock size={11} /> Submitted — Edit Reason Required
              </span>
            )}
          </div>
          <input
            className="input"
            style={{
              maxWidth: 340,
              borderColor: errorMsg ? "var(--amber)" : undefined,
            }}
            placeholder={
              isSelectedClassSubmitted
                ? "Required: reason for editing submitted attendance..."
                : "Optional edit note..."
            }
            value={editReason}
            onChange={(e) => {
              setEditReason(e.target.value);
              if (e.target.value.trim()) setErrorMsg(null);
            }}
          />
        </div>

        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Roll</th>
                <th>Student</th>
                <th>Class</th>
                <th>Guardian Contact</th>
                <th>Tap Status</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {visibleStudents.map((stu) => (
                <tr key={stu.id}>
                  <td className="tabular" style={{ fontWeight: 700 }}>#{stu.rollNo}</td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{stu.name}</div>
                    <div className="muted">{stu.admissionNo}</div>
                  </td>
                  <td>{stu.className}-{stu.section}</td>
                  <td className="muted tabular">{stu.guardianName} · {stu.guardianPhone}</td>
                  <td>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                      {STATUSES.map((st) => {
                        const active = stu.todayAttendance === st;
                        const activeStyle =
                          st === "Present"
                            ? "btn-green"
                            : st === "Absent"
                            ? "btn-danger"
                            : "btn-primary";
                        return (
                          <button
                            key={st}
                            className={`btn btn-sm ${active ? activeStyle : "btn-ghost"}`}
                            onClick={() => handleStatusTap(stu.id, st)}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="muted tabular">{stu.attendanceLastUpdated || "Pending"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
