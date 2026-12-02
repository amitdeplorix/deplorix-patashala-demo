"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  CloudOff,
  CreditCard,
  GraduationCap,
  IndianRupee,
  RefreshCw,
  Send,
  Smartphone,
  Wifi,
} from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { BooksPencilIllustration, ChartEaselIllustration } from "@/components/Illustrations";

export function MobileSimulatorView() {
  const {
    activeSchool,
    schoolStudents,
    schoolNotices,
    schoolExams,
    updateStudentAttendance,
    submitClassAttendance,
    collectFee,
  } = usePathashala();

  // Teacher app class/section options (prevents Grade 5 vs Grade 6 roster mismatch!)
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
    classOptions[0] || ""
  );
  const [offlineMode, setOfflineMode] = useState(false);
  const [queuedSync, setQueuedSync] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(14);
  const [teacherSubmitted, setTeacherSubmitted] = useState(false);

  // Parent app state
  const [selectedChildId, setSelectedChildId] = useState<string>(
    schoolStudents[2]?.id || schoolStudents[0]?.id || ""
  );
  const [parentTab, setParentTab] = useState<"home" | "fees" | "results">("home");

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec((s) => (s < 120 ? s + 1 : 120));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!classOptions.includes(selectedClassLabel) && classOptions[0]) {
      setSelectedClassLabel(classOptions[0]);
    }
  }, [activeSchool.id, classOptions, selectedClassLabel]);

  useEffect(() => {
    if (!schoolStudents.some((s) => s.id === selectedChildId) && schoolStudents[0]) {
      setSelectedChildId(schoolStudents[0].id);
    }
  }, [schoolStudents, selectedChildId]);

  const activeClass = classOptions.includes(selectedClassLabel)
    ? selectedClassLabel
    : classOptions[0] || "Grade 6-A";

  const teacherRoster = useMemo(() => {
    return schoolStudents.filter(
      (s) => `${s.className}-${s.section}` === activeClass
    );
  }, [schoolStudents, activeClass]);

  const activeChild =
    schoolStudents.find((s) => s.id === selectedChildId) ?? schoolStudents[0];
  const childDue = activeChild ? Math.max(0, activeChild.annualFee - activeChild.paidFee) : 0;
  const childExam = schoolExams.find((e) => e.studentId === activeChild?.id);

  const presentCount = teacherRoster.filter((s) => s.todayAttendance === "Present").length;
  const absentCount = teacherRoster.filter((s) => s.todayAttendance === "Absent").length;

  const handleTeacherTap = (studentId: string, currentlyAbsent: boolean) => {
    updateStudentAttendance(
      studentId,
      currentlyAbsent ? "Present" : "Absent",
      "Teacher mobile tap update"
    );
    setTeacherSubmitted(false);
  };

  const handleTeacherSubmit = () => {
    if (offlineMode) {
      setQueuedSync(true);
      return;
    }
    submitClassAttendance(activeClass, elapsedSec);
    setTeacherSubmitted(true);
    setQueuedSync(false);
  };

  const handleSyncOffline = () => {
    setOfflineMode(false);
    setQueuedSync(false);
    submitClassAttendance(activeClass, elapsedSec);
    setTeacherSubmitted(true);
  };

  return (
    <div className="grid-12">
      <div className="col-12 card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="eyebrow">Section 7.1 · White-Label Shared App (School Code: {activeSchool.code})</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            Live Mobile App Simulator — Teacher & Parent Android Apps
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Built directly from the Focusly 12-screen mobile system. Mark a child absent on the Teacher phone (left) and watch the Parent phone (right) + WhatsApp react immediately.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span className="pill pill-primary">
            <Smartphone size={12} /> School Code: {activeSchool.code}
          </span>
          <button
            className={`btn btn-sm ${offlineMode ? "btn-danger" : "btn-ghost"}`}
            onClick={() => setOfflineMode((v) => !v)}
          >
            {offlineMode ? <CloudOff size={13} /> : <Wifi size={13} />}
            {offlineMode ? "Weak Network (Offline)" : "4G Online"}
          </button>
        </div>
      </div>

      {/* Center Stage: Dual Focusly Mobile Frames */}
      <div
        className="col-12"
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 28,
          flexWrap: "wrap",
          padding: "8px 0 18px",
        }}
      >
        {/* LEFT PHONE: TEACHER APP */}
        <div className="phone-frame" aria-label="Teacher Android App Simulator">
          <div className="phone-status">
            <span>9:02 AM</span>
            <span className="pill pill-primary" style={{ padding: "2px 8px", fontSize: 10 }}>
              Teacher App · {activeSchool.code}
            </span>
            <span>{offlineMode ? "Offline" : "4G"}</span>
          </div>

          {/* Focusly-style Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div className="muted" style={{ fontSize: 10.5 }}>{activeSchool.shortName}</div>
              <div style={{ fontWeight: 800, fontSize: 17 }}>2-Min Attendance</div>
            </div>
            <div
              className="pill pill-blue tabular"
              style={{ fontSize: 11 }}
              title="Target: under 2 minutes for 40 students"
            >
              ⏱ {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, "0")}
            </div>
          </div>

          {/* Class Summary Pill Card with Class Selector */}
          <div
            style={{
              background: "linear-gradient(135deg, var(--secondary-soft), var(--primary-soft))",
              borderRadius: 20,
              padding: "12px 14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div>
              <select
                aria-label="Teacher App Class Selector"
                className="select-pill"
                style={{ padding: "4px 10px", fontSize: 12, marginBottom: 4 }}
                value={activeClass}
                onChange={(e) => {
                  setSelectedClassLabel(e.target.value);
                  setTeacherSubmitted(false);
                }}
              >
                {classOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <div className="muted" style={{ fontSize: 11 }}>
                {presentCount} Present · {absentCount} Absent
              </div>
            </div>
            <BooksPencilIllustration size={46} />
          </div>

          <div className="muted" style={{ fontSize: 11, fontWeight: 600 }}>
            All present by default — tap any absentee:
          </div>

          {/* Student Tap List scoped strictly to selected class */}
          <div style={{ display: "grid", gap: 7, maxHeight: 280, overflowY: "auto", paddingRight: 2 }}>
            {teacherRoster.map((stu) => {
              const isAbsent = stu.todayAttendance === "Absent";
              return (
                <button
                  key={stu.id}
                  onClick={() => handleTeacherTap(stu.id, isAbsent)}
                  style={{
                    border: `1px solid ${isAbsent ? "rgba(232,107,120,0.45)" : "var(--line)"}`,
                    background: isAbsent ? "var(--danger-soft)" : "var(--surface-soft)",
                    borderRadius: 14,
                    padding: "9px 12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    textAlign: "left",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{stu.name}</div>
                    <div className="muted" style={{ fontSize: 10.5 }}>
                      Roll #{stu.rollNo} · {stu.guardianPhone}
                    </div>
                  </div>
                  <span className={`pill ${isAbsent ? "pill-danger" : "pill-green"}`}>
                    {stu.todayAttendance}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Submit / Sync Button */}
          <div style={{ marginTop: "auto", display: "grid", gap: 6 }}>
            {queuedSync ? (
              <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleSyncOffline}>
                <RefreshCw size={14} /> Saved Offline! Tap to Reconnect & Sync
              </button>
            ) : (
              <button className="btn btn-dark" style={{ width: "100%" }} onClick={handleTeacherSubmit}>
                <Send size={14} /> Submit Attendance ({absentCount}{" "}
                {absentCount === 1 ? "Alert" : "Alerts"})
              </button>
            )}
            {teacherSubmitted && !queuedSync && (
              <div style={{ textAlign: "center", fontSize: 11, color: "#1E7B45", fontWeight: 700 }}>
                ✓ Synced & Parent WhatsApp/Push sent
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PHONE: PARENT APP */}
        <div className="phone-frame" aria-label="Parent Android App Simulator">
          <div className="phone-status">
            <span>9:03 AM</span>
            <span className="pill pill-blue" style={{ padding: "2px 8px", fontSize: 10 }}>
              Parent App · {activeSchool.shortName}
            </span>
            <span>4G</span>
          </div>

          {/* Child Switcher (Matches Focusly Top Date/Chip Selector) */}
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
            {schoolStudents.slice(0, 5).map((stu) => {
              const selected = stu.id === activeChild?.id;
              return (
                <button
                  key={stu.id}
                  onClick={() => setSelectedChildId(stu.id)}
                  style={{
                    border: 0,
                    borderRadius: 14,
                    padding: "7px 11px",
                    background: selected ? "var(--dark)" : "var(--surface-soft)",
                    color: selected ? "#fff" : "var(--ink-2)",
                    fontSize: 11,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {stu.name.split(" ")[0]}
                </button>
              );
            })}
          </div>

          {activeChild && (
            <>
              {/* Live Attendance Alert Banner (S5) */}
              <div
                style={{
                  borderRadius: 18,
                  padding: "11px 13px",
                  background:
                    activeChild.todayAttendance === "Absent"
                      ? "var(--danger-soft)"
                      : "var(--green-soft)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: 12.5,
                      color:
                        activeChild.todayAttendance === "Absent" ? "#B53340" : "#1E7B45",
                    }}
                  >
                    Today: {activeChild.todayAttendance}
                  </div>
                  <div className="muted" style={{ fontSize: 10.5 }}>
                    {activeChild.className}-{activeChild.section} · Updated{" "}
                    {activeChild.attendanceLastUpdated || "just now"}
                  </div>
                </div>
                {activeChild.todayAttendance === "Absent" ? (
                  <span className="pill pill-danger">Alert Sent</span>
                ) : (
                  <CheckCircle2 size={18} color="#1E7B45" />
                )}
              </div>

              {parentTab === "home" && (
                <>
                  {/* Focusly Pastel Blue "Today's Purpose" style Fee Card */}
                  <div className="purpose-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#2D5D78" }}>
                        Fee Balance Due
                      </div>
                      <div className="tabular" style={{ fontSize: 22, fontWeight: 800, margin: "2px 0" }}>
                        ₹{childDue.toLocaleString("en-IN")}
                      </div>
                      <div style={{ fontSize: 10.5, color: "#2D5D78" }}>
                        Paid ₹{activeChild.paidFee.toLocaleString("en-IN")} of ₹
                        {activeChild.annualFee.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <ChartEaselIllustration size={56} />
                  </div>

                  {childDue > 0 ? (
                    <button
                      className="btn btn-dark"
                      style={{ width: "100%" }}
                      onClick={() =>
                        collectFee({
                          studentId: activeChild.id,
                          amount: Math.min(childDue, 5000),
                          mode: "Online",
                          feeHead: "Tuition",
                          sendWhatsApp: true,
                        })
                      }
                    >
                      <CreditCard size={14} /> Pay ₹{Math.min(childDue, 5000).toLocaleString("en-IN")} via UPI
                    </button>
                  ) : (
                    <div className="pill pill-green" style={{ justifyContent: "center", padding: "8px 12px" }}>
                      <CheckCircle2 size={14} /> All Annual Fees Paid
                    </div>
                  )}

                  {/* Latest School Notices */}
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 12.5, marginBottom: 6 }}>
                      Latest School Notices
                    </div>
                    <div style={{ display: "grid", gap: 7 }}>
                      {schoolNotices.slice(0, 2).map((n) => (
                        <div key={n.id} className="card-soft" style={{ padding: 10 }}>
                          <div style={{ fontWeight: 700, fontSize: 11.5 }}>{n.title}</div>
                          <div className="muted" style={{ fontSize: 10.5, marginTop: 2 }}>
                            {n.body.slice(0, 72)}...
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {parentTab === "fees" && (
                <div style={{ display: "grid", gap: 10 }}>
                  <div className="card-soft">
                    <div className="muted">Annual Fee Plan</div>
                    <div className="tabular" style={{ fontWeight: 800, fontSize: 18 }}>
                      ₹{activeChild.annualFee.toLocaleString("en-IN")}
                    </div>
                    <div className="muted" style={{ marginTop: 4 }}>
                      Balance: ₹{childDue.toLocaleString("en-IN")}
                    </div>
                  </div>
                  {childDue > 0 && (
                    <button
                      className="btn btn-dark"
                      onClick={() =>
                        collectFee({
                          studentId: activeChild.id,
                          amount: childDue,
                          mode: "Online",
                          feeHead: "Tuition",
                          sendWhatsApp: true,
                        })
                      }
                    >
                      Pay Full Balance ₹{childDue.toLocaleString("en-IN")}
                    </button>
                  )}
                </div>
              )}

              {parentTab === "results" && (
                <div style={{ display: "grid", gap: 8 }}>
                  <div className="card-soft">
                    <div style={{ fontWeight: 800, fontSize: 13 }}>
                      {childExam ? childExam.examName : "Term 1 Assessment"}
                    </div>
                    {childExam ? (
                      <div style={{ display: "grid", gap: 5, marginTop: 8, fontSize: 11.5 }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>English</span><strong>{childExam.subjects.english}/100</strong>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Mathematics</span><strong>{childExam.subjects.math}/100</strong>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Science</span><strong>{childExam.subjects.science}/100</strong>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Social</span><strong>{childExam.subjects.social}/100</strong>
                        </div>
                      </div>
                    ) : (
                      <div className="muted" style={{ marginTop: 6 }}>
                        Report card will appear once marks are verified in Exams tab.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Focusly Bottom Mobile Nav Bar */}
          <div
            style={{
              marginTop: "auto",
              borderTop: "1px solid var(--line)",
              paddingTop: 10,
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 6,
            }}
          >
            <button
              className={`btn btn-sm ${parentTab === "home" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setParentTab("home")}
            >
              Home
            </button>
            <button
              className={`btn btn-sm ${parentTab === "fees" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setParentTab("fees")}
            >
              <IndianRupee size={12} /> Fees
            </button>
            <button
              className={`btn btn-sm ${parentTab === "results" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setParentTab("results")}
            >
              <GraduationCap size={12} /> Results
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
