"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  BookOpen,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  Command,
  Globe,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Palette,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { THEME_PRESETS } from "@/data/seed";
import { isNavAllowedForRoleAndSchool } from "@/lib/domain";
import { ModuleKey, NavSection, PackageTier, UserRole } from "@/types/pathashala";
import { BooksPencilIllustration } from "@/components/Illustrations";

interface NavItemDef {
  id: NavSection;
  label: string;
  icon: React.ReactNode;
  moduleKey?: ModuleKey;
  group: "school" | "growth" | "platform";
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    schools,
    activeSchool,
    activeRole,
    activeNav,
    schoolStudents,
    schoolEnquiries,
    schoolAudits,
    leads,
    demoChecklist,
    latestWhatsAppToast,
    setActiveSchoolId,
    setActiveRole,
    setActiveNav,
    dismissToast,
    createCustomSchool,
    resetDemoState,
  } = usePathashala();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);

  // Custom demo school form state
  const [newSchoolName, setNewSchoolName] = useState("St. Thomas Residential School");
  const [newCity, setNewCity] = useState("Udupi");
  const [newBoard, setNewBoard] = useState<"CBSE" | "KSEEB" | "ICSE">("CBSE");
  const [newStudentCount, setNewStudentCount] = useState(750);
  const [newPackage, setNewPackage] = useState<PackageTier>("Complete");
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setCustomModalOpen(false);
        setAuditOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navItems: NavItemDef[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={17} />, group: "school" },
    { id: "admissions", label: "Admissions CRM", icon: <UserPlus size={17} />, moduleKey: "admissions", group: "school" },
    { id: "students", label: "Students & Import", icon: <Users size={17} />, moduleKey: "students", group: "school" },
    { id: "attendance", label: "Attendance", icon: <CalendarCheck2 size={17} />, moduleKey: "attendance", group: "school" },
    { id: "fees", label: "Fees & Receipts", icon: <IndianRupee size={17} />, moduleKey: "fees", group: "school" },
    { id: "exams", label: "Exams & Reports", icon: <GraduationCap size={17} />, moduleKey: "exams", group: "school" },
    { id: "communication", label: "WhatsApp & Notices", icon: <Megaphone size={17} />, moduleKey: "communication", group: "school" },
    { id: "website", label: "School Website", icon: <Globe size={17} />, moduleKey: "website", group: "growth" },
    { id: "media", label: "Digital Media", icon: <Palette size={17} />, moduleKey: "media", group: "growth" },
    { id: "mobile", label: "Mobile Apps (Live)", icon: <Smartphone size={17} />, group: "platform" },
    { id: "superadmin", label: "Super Admin & Leads", icon: <ShieldCheck size={17} />, group: "platform" },
  ];

  const visibleNavItems = navItems.filter((item) =>
    isNavAllowedForRoleAndSchool(item.id, activeRole, activeSchool, item.moduleKey)
  );

  const schoolNavs = visibleNavItems.filter((i) => i.group === "school");
  const growthNavs = visibleNavItems.filter((i) => i.group === "growth");
  const platformNavs = visibleNavItems.filter((i) => i.group === "platform");

  const jumpDemoStep = (nav: NavSection) => {
    const targetDef = navItems.find((n) => n.id === nav);
    if (!isNavAllowedForRoleAndSchool(nav, activeRole, activeSchool, targetDef?.moduleKey)) {
      setActiveRole("Principal");
    }
    setActiveNav(nav);
  };

  const badgeForNav = (id: NavSection): string | null => {
    if (id === "admissions") {
      const open = schoolEnquiries.filter((e) => e.stage !== "Admitted" && e.stage !== "Lost").length;
      return open > 0 ? String(open) : null;
    }
    if (id === "superadmin") {
      return String(leads.length);
    }
    return null;
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { students: schoolStudents.slice(0, 4), leads: leads.slice(0, 4) };
    return {
      students: schoolStudents
        .filter(
          (s) =>
            s.name.toLowerCase().includes(q) ||
            s.admissionNo.toLowerCase().includes(q) ||
            s.guardianPhone.includes(q)
        )
        .slice(0, 5),
      leads: leads
        .filter(
          (l) =>
            l.school.toLowerCase().includes(q) ||
            l.area.toLowerCase().includes(q) ||
            l.region.toLowerCase().includes(q)
        )
        .slice(0, 5),
    };
  }, [searchQuery, schoolStudents, leads]);

  const demoCompletedCount = Object.values(demoChecklist).filter(Boolean).length;

  const handleCreateCustomSchool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchoolName.trim()) return;
    createCustomSchool({
      name: newSchoolName.trim(),
      city: newCity.trim() || "Udupi",
      board: newBoard,
      studentCount: Number(newStudentCount) || 800,
      packageTier: newPackage,
      theme: THEME_PRESETS[selectedPresetIdx],
    });
    setCustomModalOpen(false);
    setActiveNav("dashboard");
  };

  const roles: UserRole[] = [
    "Principal",
    "Accountant",
    "Admission Desk",
    "Teacher",
    "Parent",
    "Super Admin",
  ];

  const initials = activeSchool.shortName
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      {/* Left Floating Rounded Sidebar matching Focusly */}
      <aside className="sidebar no-print" aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-badge">{initials || "DP"}</div>
          <div style={{ minWidth: 0 }}>
            <div className="brand-title" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {activeSchool.shortName}
            </div>
            <div className="brand-sub">
              DeploriX Pathashala · {activeSchool.packageTier}
            </div>
          </div>
        </div>

        <nav className="nav-list">
          {schoolNavs.length > 0 && <div className="nav-group-label">School ERP</div>}
          {schoolNavs.map((item) => {
            const badge = badgeForNav(item.id);
            return (
              <button
                key={item.id}
                className={`nav-item ${activeNav === item.id ? "active" : ""}`}
                onClick={() => setActiveNav(item.id)}
              >
                <span className="nav-item-left">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {badge && <span className="nav-badge">{badge}</span>}
              </button>
            );
          })}

          {growthNavs.length > 0 && <div className="nav-group-label">Website & Media</div>}
          {growthNavs.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeNav === item.id ? "active" : ""}`}
              onClick={() => setActiveNav(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
            </button>
          ))}

          {platformNavs.length > 0 && <div className="nav-group-label">Apps & Operations</div>}
          {platformNavs.map((item) => {
            const badge = badgeForNav(item.id);
            return (
              <button
                key={item.id}
                className={`nav-item ${activeNav === item.id ? "active" : ""}`}
                onClick={() => setActiveNav(item.id)}
              >
                <span className="nav-item-left">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {badge && <span className="nav-badge muted">{badge}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom-left Focusly-style Package Card */}
        <div className="sidebar-promo">
          <div style={{ display: "grid", placeItems: "center" }}>
            <BooksPencilIllustration size={42} />
          </div>
          <h4>
            {activeSchool.packageTier === "Core"
              ? "Upgrade to Complete"
              : "Complete Bundle Active"}
          </h4>
          <p>
            {activeSchool.packageTier === "Core"
              ? "Add 8 creatives + 2 reels/mo at ₹399/student/yr."
              : "₹399/student · ERP, Website & Media included."}
          </p>
          <button
            className="btn btn-dark btn-sm"
            style={{ width: "100%" }}
            onClick={() => setCustomModalOpen(true)}
          >
            <Sparkles size={13} /> Personalize School
          </button>
        </div>

        {/* Active Role Footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 10px 0",
            borderTop: "1px solid var(--line)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "var(--secondary-soft)",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
                fontSize: 12,
                color: "#2379A3",
              }}
            >
              {activeRole[0]}
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{activeRole}</div>
              <div style={{ fontSize: 10, color: "var(--muted)" }}>
                {activeSchool.code} · {activeSchool.board}
              </div>
            </div>
          </div>
          <BookOpen size={14} color="var(--muted)" />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-area">
        {/* Topbar matching Focusly */}
        <header className="topbar no-print">
          <button
            className="search-trigger"
            onClick={() => setSearchOpen(true)}
            title="Search students, receipts, or 59 school leads"
          >
            <Search size={15} />
            <span>Search students, leads, actions...</span>
            <span className="kbd">Ctrl + K</span>
          </button>

          <div className="topbar-controls">
            {/* White-label school selector */}
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Building2 size={15} color="var(--primary-strong)" />
              <select
                aria-label="Switch active white-label school"
                className="select-pill"
                value={activeSchool.id}
                onChange={(e) => setActiveSchoolId(e.target.value)}
              >
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.packageTier} ₹{s.packageTier === "Complete" ? 399 : 249})
                  </option>
                ))}
              </select>
            </div>

            {/* Role Switcher */}
            <select
              aria-label="Switch user role"
              className="select-pill"
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as UserRole)}
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  Role: {r}
                </option>
              ))}
            </select>

            <button
              className="btn btn-primary btn-sm"
              onClick={() => setCustomModalOpen(true)}
            >
              <Plus size={14} /> New Demo School
            </button>

            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setAuditOpen(true)}
              title="View immutable audit log"
              style={{ position: "relative" }}
            >
              <Bell size={15} />
              <span className="tabular">{schoolAudits.length}</span>
            </button>

            <button
              className="btn btn-ghost btn-sm"
              onClick={resetDemoState}
              title="Reset demo data"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </header>

        {/* Section 11.3 Interactive 15-Minute Demo Walkthrough Strip or Role Scope Banner */}
        {activeRole === "Principal" || activeRole === "Super Admin" ? (
          <section className="demo-strip no-print" aria-label="15-Minute Sales Demo Flow">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="pill pill-primary">
                15-Min Live Demo ({demoCompletedCount}/5)
              </span>
              <span className="muted" style={{ fontWeight: 600 }}>
                Click each step to test the Section 11.3 sales flow for{" "}
                <strong style={{ color: "var(--ink)" }}>{activeSchool.shortName}</strong>:
              </span>
            </div>
            <div className="demo-steps">
              <button
                className={`demo-chip ${demoChecklist.websiteEnquirySubmitted ? "done" : ""}`}
                onClick={() => jumpDemoStep("website")}
              >
                {demoChecklist.websiteEnquirySubmitted ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                1. Website Enquiry
              </button>
              <button
                className={`demo-chip ${demoChecklist.studentAdmitted ? "done" : ""}`}
                onClick={() => jumpDemoStep("admissions")}
              >
                {demoChecklist.studentAdmitted ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                2. Admit Child
              </button>
              <button
                className={`demo-chip ${demoChecklist.attendanceMarkedAndAlerted ? "done" : ""}`}
                onClick={() => jumpDemoStep("mobile")}
              >
                {demoChecklist.attendanceMarkedAndAlerted ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                3. 2-Min Attendance
              </button>
              <button
                className={`demo-chip ${demoChecklist.feeCollectedAndReceiptSent ? "done" : ""}`}
                onClick={() => jumpDemoStep("fees")}
              >
                {demoChecklist.feeCollectedAndReceiptSent ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                4. WhatsApp Fee Receipt
              </button>
              <button
                className={`demo-chip ${demoChecklist.reportCardGenerated ? "done" : ""}`}
                onClick={() => jumpDemoStep("exams")}
              >
                {demoChecklist.reportCardGenerated ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                5. Report Card PDF
              </button>
            </div>
          </section>
        ) : (
          <section className="demo-strip no-print" aria-label="Least-Privilege Role Scope">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="pill pill-blue">Section 6.1 · Least-Privilege Scope</span>
              <span className="muted" style={{ fontWeight: 600 }}>
                Viewing as <strong style={{ color: "var(--ink)" }}>{activeRole}</strong> — sidebar
                restricted to permitted modules for {activeSchool.shortName}.
              </span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setActiveRole("Principal")}>
              Return to Principal View
            </button>
          </section>
        )}

        {children}
      </main>

      {/* Live WhatsApp / SMS Notification Toast */}
      {latestWhatsAppToast && (
        <div className="wa-toast no-print" role="status">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              background: "#25D366",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <MessageSquare size={18} color="#fff" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#7CEB9F" }}>
                WhatsApp Business API · {latestWhatsAppToast.time}
              </span>
              <button
                onClick={dismissToast}
                style={{ background: "transparent", border: 0, color: "#aaa", padding: 2 }}
                aria-label="Close notification"
              >
                <X size={14} />
              </button>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, marginTop: 2 }}>
              To: {latestWhatsAppToast.recipient}
            </div>
            <div style={{ fontSize: 12, color: "#D9D8E5", marginTop: 3, lineHeight: 1.4 }}>
              {latestWhatsAppToast.message}
            </div>
          </div>
        </div>
      )}

      {/* Ctrl+K Search Modal */}
      {searchOpen && (
        <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <Command size={18} color="var(--primary-strong)" />
              <input
                autoFocus
                className="input"
                placeholder="Type student name, admission no, or any of 59 schools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="btn btn-ghost btn-sm" onClick={() => setSearchOpen(false)}>
                Esc
              </button>
            </div>

            <div className="nav-group-label" style={{ paddingLeft: 0 }}>
              Students in {activeSchool.shortName}
            </div>
            <div style={{ display: "grid", gap: 6, marginBottom: 14 }}>
              {searchResults.students.map((stu) => (
                <button
                  key={stu.id}
                  className="card-soft"
                  style={{
                    border: "1px solid var(--line)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    textAlign: "left",
                  }}
                  onClick={() => {
                    setActiveNav("students");
                    setSearchOpen(false);
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{stu.name}</div>
                    <div className="muted">
                      {stu.admissionNo} · {stu.className}-{stu.section} · Guardian: {stu.guardianName}
                    </div>
                  </div>
                  <span className="pill pill-primary">View Student</span>
                </button>
              ))}
            </div>

            <div className="nav-group-label" style={{ paddingLeft: 0 }}>
              59-School Master Plan Leads (Appendix A)
            </div>
            <div style={{ display: "grid", gap: 6 }}>
              {searchResults.leads.map((lead) => (
                <button
                  key={lead.id}
                  className="card-soft"
                  style={{
                    border: "1px solid var(--line)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    textAlign: "left",
                  }}
                  onClick={() => {
                    setActiveNav("superadmin");
                    setSearchOpen(false);
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      #{lead.id} {lead.school}
                    </div>
                    <div className="muted">
                      {lead.area}, {lead.region} · Wave {lead.wave} ·{" "}
                      {lead.hasWebsite ? "Has Website" : "No Website Found"}
                    </div>
                  </div>
                  <span className="pill pill-blue">{lead.stage}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Custom White-Label Demo School Modal (S1) */}
      {customModalOpen && (
        <div className="modal-backdrop" onClick={() => setCustomModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <div className="eyebrow">Story S1 · Live White-Labeling</div>
                <h3 style={{ margin: "4px 0 0", fontSize: 19, fontWeight: 800 }}>
                  Personalize Demo for Visiting School
                </h3>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setCustomModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <p className="muted" style={{ marginTop: 0 }}>
              Master Plan Section 11.3: Always personalize the 15-minute demo with the visiting
              school&apos;s own name, colours, and package tier.
            </p>
            <form onSubmit={handleCreateCustomSchool} style={{ display: "grid", gap: 12 }}>
              <div className="field">
                <label>School Name</label>
                <input
                  className="input"
                  value={newSchoolName}
                  onChange={(e) => setNewSchoolName(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div className="field">
                  <label>City / Region</label>
                  <input
                    className="input"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Board & Session</label>
                  <select
                    className="input"
                    value={newBoard}
                    onChange={(e) => setNewBoard(e.target.value as "CBSE" | "KSEEB" | "ICSE")}
                  >
                    <option value="CBSE">CBSE (April start)</option>
                    <option value="KSEEB">KSEEB State (May/June start)</option>
                    <option value="ICSE">ICSE</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div className="field">
                  <label>Student Strength</label>
                  <input
                    className="input"
                    type="number"
                    min={100}
                    max={5000}
                    value={newStudentCount}
                    onChange={(e) => setNewStudentCount(Number(e.target.value))}
                  />
                </div>
                <div className="field">
                  <label>Package Tier (Section 19.4)</label>
                  <select
                    className="input"
                    value={newPackage}
                    onChange={(e) => setNewPackage(e.target.value as PackageTier)}
                  >
                    <option value="Complete">Complete (₹399/student/yr + Media)</option>
                    <option value="Core">Core (₹249/student/yr · Software + Web)</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label>School Brand Accent Theme</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {THEME_PRESETS.map((preset, idx) => (
                    <button
                      type="button"
                      key={preset.name}
                      onClick={() => setSelectedPresetIdx(idx)}
                      className="btn btn-sm"
                      style={{
                        background: idx === selectedPresetIdx ? preset.primarySoft : "var(--surface-soft)",
                        border: idx === selectedPresetIdx ? `2px solid ${preset.primaryStrong}` : "1px solid var(--line)",
                        color: "var(--ink)",
                      }}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          background: preset.primaryColor,
                        }}
                      />
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                <span className="muted tabular">
                  Annual Contract Value:{" "}
                  <strong style={{ color: "var(--ink)" }}>
                    ₹{((newStudentCount || 0) * (newPackage === "Complete" ? 399 : 249)).toLocaleString("en-IN")}
                  </strong>{" "}
                  / yr
                </span>
                <button type="submit" className="btn btn-dark">
                  Provision School in &lt;30s →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Immutable Audit Log Modal */}
      {auditOpen && (
        <div className="modal-backdrop" onClick={() => setAuditOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <div className="eyebrow">Section 6.1 · Security & Isolation</div>
                <h3 style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 800 }}>
                  Immutable Audit Log ({activeSchool.shortName})
                </h3>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setAuditOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {schoolAudits.map((aud) => (
                <div key={aud.id} className="card-soft">
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                    <span style={{ fontWeight: 800, color: "var(--primary-strong)" }}>{aud.actor}</span>
                    <span className="muted">{aud.timestamp}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, marginTop: 2 }}>{aud.action}</div>
                  <div className="muted" style={{ marginTop: 2 }}>{aud.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
