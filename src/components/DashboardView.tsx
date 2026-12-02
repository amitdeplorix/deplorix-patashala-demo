"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  IndianRupee,
  TrendingUp,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { computeFeeReconciliation, isNavAllowedForRoleAndSchool } from "@/lib/domain";
import {
  BooksPencilIllustration,
  ChartEaselIllustration,
  TrophyIllustration,
} from "@/components/Illustrations";

export function DashboardView() {
  const {
    activeSchool,
    activeRole,
    schoolStudents,
    schoolEnquiries,
    schoolReceipts,
    schoolAudits,
    setActiveNav,
  } = usePathashala();

  const [chartPeriod, setChartPeriod] = useState<"This Week" | "This Month">("This Week");

  const { paidReceipts, dayEndTotal: todayCollected, defaulters } =
    computeFeeReconciliation(schoolReceipts, schoolStudents);
  const totalBilled = schoolStudents.reduce((acc, s) => acc + s.annualFee, 0);
  const totalPaid = schoolStudents.reduce((acc, s) => acc + s.paidFee, 0);
  const collectionPct = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 75;

  const presentCount = schoolStudents.filter(
    (s) => s.todayAttendance === "Present" || s.todayAttendance === "Late"
  ).length;
  const attendancePct =
    schoolStudents.length > 0 ? Math.round((presentCount / schoolStudents.length) * 100) : 92;

  const openEnquiries = schoolEnquiries.filter(
    (e) => e.stage !== "Admitted" && e.stage !== "Lost"
  );
  const defaultersCount = defaulters.length;

  // Progress ring math
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (collectionPct / 100) * circumference;

  const weeklyBars =
    chartPeriod === "This Week"
      ? [
          { day: "Mon", val: 58 },
          { day: "Tue", val: 72 },
          { day: "Wed", val: 65 },
          { day: "Thu", val: 89 },
          { day: "Fri", val: 76 },
          { day: "Sat", val: 82 },
        ]
      : [
          { day: "Wk 1", val: 64 },
          { day: "Wk 2", val: 78 },
          { day: "Wk 3", val: 84 },
          { day: "Wk 4", val: 91 },
        ];

  const principalTokens = activeSchool.principalName.split(/\s+/);
  const greetingName =
    principalTokens[0]?.endsWith(".") && principalTokens[1]
      ? `${principalTokens[0]} ${principalTokens[1]}`
      : principalTokens[0] || "Principal";

  const teamChampions = [
    { name: greetingName, role: "Principal", active: true, color: "#E2F5FF" },
    { name: "Ramesh", role: "Accountant", active: true, color: "#EEE8FF" },
    { name: "Shreya", role: "Admissions", active: true, color: "#E5F7EC" },
    { name: "Kavitha", role: "Class 6-A", active: false, color: "#FCEEF7" },
  ];

  return (
    <div className="grid-12">
      {/* Row 1: Focusly Hero Greeting + 3 Metric Cards */}
      <div className="col-6 hero-welcome">
        <div style={{ maxWidth: 340 }}>
          <div className="eyebrow">
            {activeSchool.city} · {activeSchool.board} · {activeSchool.sessionStart}
          </div>
          <h1 className="h1-hero">
            Good Morning, {greetingName}!
          </h1>
          <p className="sub" style={{ margin: "0 0 16px" }}>
            {activeSchool.tagline}
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-dark" onClick={() => setActiveNav("mobile")}>
              Open Teacher & Parent Apps <ArrowRight size={14} />
            </button>
            <button className="btn btn-primary" onClick={() => setActiveNav("website")}>
              Live School Website
            </button>
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          <BooksPencilIllustration size={118} />
        </div>
      </div>

      {/* Metric Card 1: North Star Fee Collected */}
      <div className="col-2 card">
        <div className="icon-tile">
          <IndianRupee size={19} />
        </div>
        <div className="metric-val">₹{todayCollected.toLocaleString("en-IN")}</div>
        <div style={{ fontWeight: 700, fontSize: 12.5 }}>Today&apos;s Receipts</div>
        <div style={{ color: "var(--green)", fontSize: 11.5, fontWeight: 700, marginTop: 4 }}>
          ↑ {paidReceipts.length} receipts · 100% digital
        </div>
      </div>

      {/* Metric Card 2: Attendance % */}
      <div className="col-2 card">
        <div className="icon-tile blue">
          <CalendarCheck2 size={19} />
        </div>
        <div className="metric-val">{attendancePct}%</div>
        <div style={{ fontWeight: 700, fontSize: 12.5 }}>Attendance Marked</div>
        <div style={{ color: "var(--green)", fontSize: 11.5, fontWeight: 700, marginTop: 4 }}>
          {presentCount}/{schoolStudents.length} present · &lt;2 min flow
        </div>
      </div>

      {/* Metric Card 3: Admission Pipeline */}
      <div className="col-2 card">
        <div className="icon-tile amber">
          <TrophyIllustration size={28} />
        </div>
        <div className="metric-val">{openEnquiries.length}</div>
        <div style={{ fontWeight: 700, fontSize: 12.5 }}>Open Enquiries</div>
        <div style={{ color: "var(--primary-strong)", fontSize: 11.5, fontWeight: 700, marginTop: 4 }}>
          {schoolStudents.length} active sample cohort
        </div>
      </div>

      {/* Row 2: Your Progress (Ring + Curve) | Today's Purpose (Blue Card) | Priority Actions */}
      <div className="col-5 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 className="card-title">
            <TrendingUp size={17} color="var(--primary-strong)" /> Fee Collection Progress
          </h2>
          <select
            className="select-pill"
            value={chartPeriod}
            onChange={(e) => setChartPeriod(e.target.value as "This Week" | "This Month")}
          >
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
          {/* Progress Ring */}
          <div style={{ position: "relative", width: 126, height: 126, flexShrink: 0 }}>
            <svg width="126" height="126" viewBox="0 0 126 126">
              <circle
                cx="63"
                cy="63"
                r={radius}
                fill="none"
                stroke="var(--primary-soft)"
                strokeWidth="12"
              />
              <circle
                cx="63"
                cy="63"
                r={radius}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 63 63)"
              />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                textAlign: "center",
              }}
            >
              <div>
                <div className="tabular" style={{ fontSize: 23, fontWeight: 800, lineHeight: 1 }}>
                  {collectionPct}%
                </div>
                <div className="muted" style={{ fontSize: 11 }}>Collected</div>
              </div>
            </div>
          </div>

          {/* Smooth curve + stats */}
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span className="muted">Annual Fees Billed</span>
              <strong className="tabular">₹{totalBilled.toLocaleString("en-IN")}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <span className="muted">Received to Date</span>
              <strong className="tabular" style={{ color: "var(--green)" }}>
                ₹{totalPaid.toLocaleString("en-IN")}
              </strong>
            </div>
            <svg viewBox="0 0 240 68" style={{ width: "100%", height: 68, overflow: "visible" }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 54 C35 38, 65 46, 100 32 C135 18, 165 10, 200 26 C218 34, 230 20, 240 16 L240 68 L0 68 Z"
                fill="url(#areaGrad)"
              />
              <path
                d="M0 54 C35 38, 65 46, 100 32 C135 18, 165 10, 200 26 C218 34, 230 20, 240 16"
                fill="none"
                stroke="var(--primary)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="158" cy="14" r="5" fill="#fff" stroke="var(--primary-strong)" strokeWidth="3" />
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--muted)" }}>
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Purpose — Pastel Blue Highlight Card */}
      <div className="col-3 card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <h2 className="card-title">Today&apos;s Operations</h2>
          <span className="pill pill-blue">{activeSchool.packageTier}</span>
        </div>
        <div className="purpose-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.25 }}>
              Daily School<br />Health Check
            </div>
            <div style={{ fontSize: 11.5, color: "#2D5D78", marginTop: 6, fontWeight: 600 }}>
              {defaultersCount} fee dues · {openEnquiries.length} enquiries
            </div>
          </div>
          <ChartEaselIllustration size={66} />
        </div>
        <button
          className="btn btn-dark btn-sm"
          style={{ marginTop: 12, width: "100%" }}
          onClick={() =>
            setActiveNav(
              isNavAllowedForRoleAndSchool("fees", activeRole, activeSchool, "fees")
                ? "fees"
                : "admissions"
            )
          }
        >
          {isNavAllowedForRoleAndSchool("fees", activeRole, activeSchool, "fees")
            ? "Send Due Reminders (WhatsApp)"
            : "Open Admissions Pipeline"}
        </button>
      </div>

      {/* Upcoming Tasks / Action Queue */}
      <div className="col-4 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h2 className="card-title">
            <Clock size={16} color="var(--primary-strong)" /> Priority Queue
          </h2>
          {isNavAllowedForRoleAndSchool("admissions", activeRole, activeSchool, "admissions") && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setActiveNav("admissions")}
            >
              See all →
            </button>
          )}
        </div>

        <div style={{ display: "grid", gap: 9 }}>
          {isNavAllowedForRoleAndSchool("admissions", activeRole, activeSchool, "admissions") && (
            <button
              className="card-soft"
              onClick={() => setActiveNav("admissions")}
              style={{
                border: "1px solid var(--line)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className="icon-tile" style={{ width: 34, height: 34, borderRadius: 11 }}>
                  <UserPlus size={15} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                    Follow up {openEnquiries.length} admission enquiries
                  </div>
                  <div className="muted">Target: &lt;24h SLA</div>
                </div>
              </div>
              <span className="pill pill-primary">Admit</span>
            </button>
          )}

          {isNavAllowedForRoleAndSchool("mobile", activeRole, activeSchool) && (
            <button
              className="card-soft"
              onClick={() => setActiveNav("mobile")}
              style={{
                border: "1px solid var(--line)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className="icon-tile green" style={{ width: 34, height: 34, borderRadius: 11 }}>
                  <CalendarCheck2 size={15} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                    Run 2-min Teacher Attendance
                  </div>
                  <div className="muted">Works offline & notifies parents</div>
                </div>
              </div>
              <span className="pill pill-green">App</span>
            </button>
          )}

          {isNavAllowedForRoleAndSchool("exams", activeRole, activeSchool, "exams") && (
            <button
              className="card-soft"
              onClick={() => setActiveNav("exams")}
              style={{
                border: "1px solid var(--line)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className="icon-tile amber" style={{ width: 34, height: 34, borderRadius: 11 }}>
                  <UserCheck size={15} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                    Verify & lock Term 1 marks
                  </div>
                  <div className="muted">Generates class report card PDFs</div>
                </div>
              </div>
              <span className="pill pill-amber">Lock</span>
            </button>
          )}

          {isNavAllowedForRoleAndSchool("fees", activeRole, activeSchool, "fees") && (
            <button
              className="card-soft"
              onClick={() => setActiveNav("fees")}
              style={{
                border: "1px solid var(--line)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className="icon-tile" style={{ width: 34, height: 34, borderRadius: 11 }}>
                  <IndianRupee size={15} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                    Reconcile {paidReceipts.length} day-end fee receipts
                  </div>
                  <div className="muted">{defaultersCount} pending dues</div>
                </div>
              </div>
              <span className="pill pill-primary">Fees</span>
            </button>
          )}
        </div>
      </div>

      {/* Row 3: Recent Activities (Audit Feed) | Staff Champions | Weekly Bar Chart */}
      <div className="col-5 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h2 className="card-title">Recent School Activity</h2>
          <span className="muted">Live audit feed</span>
        </div>
        <div style={{ display: "grid", gap: 10, minWidth: 0 }}>
          {schoolAudits.slice(0, 4).map((aud) => (
            <div
              key={aud.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                paddingBottom: 9,
                borderBottom: "1px solid var(--line)",
                minWidth: 0,
              }}
            >
              <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                <div style={{ fontWeight: 700, fontSize: 12.5 }}>{aud.action}</div>
                <div className="muted" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {aud.detail}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                <span className="muted">{aud.timestamp}</span>
                <CheckCircle2 size={17} color="var(--green)" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Staff Champions card (adapted from Focusly Friends card) */}
      <div className="col-4 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 className="card-title">School Team & Champions</h2>
          <span className="pill pill-green">4 online</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8, textAlign: "center" }}>
          {teamChampions.map((member) => (
            <div key={member.name} style={{ minWidth: 0 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  margin: "0 auto 6px",
                  borderRadius: "50%",
                  background: member.color,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  fontSize: 15,
                  position: "relative",
                }}
              >
                {member.name[0]}
                {member.active && (
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "var(--green)",
                      border: "2px solid #fff",
                      position: "absolute",
                      right: 0,
                      bottom: 0,
                    }}
                  />
                )}
              </div>
              <div style={{ fontWeight: 700, fontSize: 11.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {member.name}
              </div>
              <div className="muted" style={{ fontSize: 10.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {member.role}
              </div>
            </div>
          ))}
        </div>
        <div className="card-soft" style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span className="muted">Annual Subscription Value</span>
          <strong className="tabular" style={{ color: "var(--primary-strong)" }}>
            ₹{(activeSchool.studentCount * (activeSchool.packageTier === "Complete" ? 399 : 249)).toLocaleString("en-IN")}/yr
          </strong>
        </div>
      </div>

      {/* Statistics Bar Chart matching Focusly */}
      <div className="col-3 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 className="card-title">Daily Adoption</h2>
          <span className="muted">{chartPeriod}</span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 8,
            height: 115,
            paddingTop: 8,
          }}
        >
          {weeklyBars.map((bar) => (
            <div
              key={bar.day}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                height: "100%",
                justifyContent: "flex-end",
              }}
            >
              <div
                title={`${bar.day}: ${bar.val}%`}
                style={{
                  width: "100%",
                  maxWidth: 26,
                  height: `${bar.val}%`,
                  borderRadius: "10px 10px 6px 6px",
                  background: `linear-gradient(180deg, var(--primary) 0%, var(--primary-soft) 100%)`,
                }}
              />
              <span style={{ fontSize: 10.5, color: "var(--muted)", fontWeight: 600 }}>
                {bar.day}
              </span>
            </div>
          ))}
        </div>
        <div
          className="card-soft"
          style={{
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 12px",
          }}
        >
          <TrophyIllustration size={26} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 12 }}>Target: 85% Class Adoption</div>
            <div className="muted" style={{ fontSize: 10.5 }}>Pilot Gate 2 benchmark</div>
          </div>
        </div>
      </div>
    </div>
  );
}
