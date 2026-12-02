"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Download,
  Filter,
  Lock,
  Palette,
  Search,
  ShieldCheck,
  Target,
} from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { THEME_PRESETS } from "@/data/seed";
import { downloadCsv } from "@/lib/export";
import { LeadStage, ModuleKey } from "@/types/pathashala";

const LEAD_STAGES: LeadStage[] = [
  "Lead",
  "Discovery meeting",
  "Demo",
  "Pilot or proposal",
  "Negotiation",
  "Signed",
];

const MODULE_LABELS: Array<{ key: ModuleKey; label: string }> = [
  { key: "admissions", label: "Admissions CRM" },
  { key: "students", label: "Students & Import" },
  { key: "attendance", label: "Attendance" },
  { key: "fees", label: "Fees & Receipts" },
  { key: "exams", label: "Exams & Reports" },
  { key: "communication", label: "WhatsApp & SMS" },
  { key: "website", label: "School Website" },
  { key: "media", label: "Digital Media" },
];

export function SuperAdminView() {
  const {
    schools,
    activeSchool,
    leads,
    setActiveSchoolId,
    toggleSchoolModule,
    updateSchoolBranding,
    updateLead,
  } = usePathashala();

  const [regionFilter, setRegionFilter] = useState<string>("All");
  const [waveFilter, setWaveFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [planMode, setPlanMode] = useState<"Plan A" | "Plan B">("Plan A");
  const [completeSchools, setCompleteSchools] = useState(5);
  const [coreSchools, setCoreSchools] = useState(3);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (regionFilter !== "All" && l.region !== regionFilter) return false;
      if (waveFilter !== "All" && String(l.wave) !== waveFilter) return false;
      if (
        search.trim() &&
        !l.school.toLowerCase().includes(search.toLowerCase()) &&
        !l.area.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [leads, regionFilter, waveFilter, search]);

  const meetingsDone = leads.filter((l) => l.stage !== "Lead").length;
  const wave1Count = leads.filter((l) => l.wave === 1).length;
  const wave2Count = leads.filter((l) => l.wave === 2).length;
  const wave3Count = leads.filter((l) => l.wave === 3).length;

  // Financial projection (800 students avg from Master Plan Section 2.2 & 19.4)
  const projectedRevenue = completeSchools * 800 * 399 + coreSchools * 800 * 249;
  const planCost = planMode === "Plan A" ? 2370000 : 3031000;
  const runningAnnual = planMode === "Plan A" ? 1638000 : 2838000;

  return (
    <div className="grid-12">
      {/* Header */}
      <div className="col-12 card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="eyebrow">Section 7.4, 14.4 & Appendix A · Founder Command Center</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            DeploriX Super Admin Console & 59-School Pipeline
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Manage multi-tenant school configurations (`school_id` RLS isolation), module toggles, stage gates, and your 59 real school leads.
          </p>
        </div>
        <span className="pill pill-green">
          <Lock size={12} /> School A / School B Isolation Active
        </span>
      </div>

      {/* White-Label Tenant Module & Theme Configurator */}
      <div className="col-6 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 className="card-title">
            <Building2 size={17} color="var(--primary-strong)" /> Active Tenant Configuration
          </h3>
          <select
            className="select-pill"
            value={activeSchool.id}
            onChange={(e) => setActiveSchoolId(e.target.value)}
          >
            {schools.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="muted" style={{ marginBottom: 8, fontWeight: 700 }}>
          Enabled Modules (hides/shows instantly in sidebar — Story S1):
        </div>
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 16 }}>
          {MODULE_LABELS.map((mod) => {
            const on = activeSchool.enabledModules[mod.key];
            return (
              <button
                key={mod.key}
                className={`btn btn-sm ${on ? "btn-primary" : "btn-ghost"}`}
                onClick={() => toggleSchoolModule(mod.key)}
              >
                {on ? <CheckCircle2 size={12} /> : null}
                {mod.label}
              </button>
            );
          })}
        </div>

        <div className="muted" style={{ marginBottom: 8, fontWeight: 700 }}>
          <Palette size={12} style={{ verticalAlign: "middle" }} /> Live Theme Injection:
        </div>
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.name}
              className="btn btn-sm btn-ghost"
              onClick={() =>
                updateSchoolBranding({
                  primaryColor: preset.primaryColor,
                  primaryStrong: preset.primaryStrong,
                  primarySoft: preset.primarySoft,
                  secondaryColor: preset.secondaryColor,
                  secondarySoft: preset.secondarySoft,
                })
              }
            >
              <span
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: preset.primaryColor,
                }}
              />
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Plan A vs Plan B & Core vs Complete Break-Even Simulator (Section 4 & 19.4) */}
      <div className="col-6 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 className="card-title">
            <Target size={17} color="var(--primary-strong)" /> Break-Even & Package Mix Simulator
          </h3>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              className={`btn btn-sm ${planMode === "Plan A" ? "btn-dark" : "btn-ghost"}`}
              onClick={() => setPlanMode("Plan A")}
            >
              Plan A (₹23.70L)
            </button>
            <button
              className={`btn btn-sm ${planMode === "Plan B" ? "btn-dark" : "btn-ghost"}`}
              onClick={() => setPlanMode("Plan B")}
            >
              Plan B (₹30.31L)
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <div className="field">
            <label>Complete Schools (₹399 · 800 students)</label>
            <input
              type="range"
              min={0}
              max={15}
              value={completeSchools}
              onChange={(e) => setCompleteSchools(Number(e.target.value))}
            />
            <strong className="tabular">{completeSchools} schools = ₹{(completeSchools * 319200).toLocaleString("en-IN")}/yr</strong>
          </div>
          <div className="field">
            <label>Core Schools (₹249 · 800 students)</label>
            <input
              type="range"
              min={0}
              max={15}
              value={coreSchools}
              onChange={(e) => setCoreSchools(Number(e.target.value))}
            />
            <strong className="tabular">{coreSchools} schools = ₹{(coreSchools * 199200).toLocaleString("en-IN")}/yr</strong>
          </div>
        </div>

        <div className="card-soft" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div>
            <div className="muted">Annual Subscription Revenue ({completeSchools + coreSchools} schools)</div>
            <div className="tabular" style={{ fontSize: 20, fontWeight: 800 }}>
              ₹{projectedRevenue.toLocaleString("en-IN")}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="muted">{planMode} Post-Intern Run Rate: ₹{(runningAnnual / 100000).toFixed(2)}L/yr</div>
            <span className={`pill ${projectedRevenue >= runningAnnual ? "pill-green" : "pill-amber"}`}>
              {projectedRevenue >= runningAnnual
                ? "Operating Break-Even Met ✓"
                : `Need ₹${(runningAnnual - projectedRevenue).toLocaleString("en-IN")} more`}
            </span>
          </div>
        </div>
        <div className="muted" style={{ marginTop: 8 }}>
          12-Month Budget ({planMode} incl. 10% buffer): ₹{(planCost / 100000).toFixed(2)} lakh · Stage Gate 3 target: 5+ schools by Month 6.
        </div>
      </div>

      {/* 59-School Master Lead List (Appendix A) */}
      <div className="col-12 card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <div>
            <h3 className="card-title">
              <ShieldCheck size={17} color="var(--primary-strong)" /> Appendix A: 59 School Leads CRM
            </h3>
            <div className="muted" style={{ marginTop: 2 }}>
              Wave 1 (Udupi/Mangalore No Web): {wave1Count} · Wave 2 (Uttarakhand): {wave2Count} · Wave 3 (Has Web): {wave3Count} · Active Pipeline: {meetingsDone}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ position: "relative" }}>
              <Search size={13} style={{ position: "absolute", left: 10, top: 10, color: "var(--muted)" }} />
              <input
                className="input"
                style={{ paddingLeft: 30, width: 200 }}
                placeholder="Search school or area..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <Filter size={13} color="var(--muted)" />
              <select
                className="select-pill"
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
              >
                <option value="All">All Regions (59)</option>
                <option value="Udupi">Udupi (22)</option>
                <option value="Mangalore">Mangalore (19)</option>
                <option value="Uttarakhand">Uttarakhand (18)</option>
              </select>
            </div>

            <select
              className="select-pill"
              value={waveFilter}
              onChange={(e) => setWaveFilter(e.target.value)}
            >
              <option value="All">All Waves</option>
              <option value="1">Wave 1: No Website (20)</option>
              <option value="2">Wave 2: Uttarakhand (18)</option>
              <option value="3">Wave 3: Has Website (21)</option>
            </select>

            <button
              className="btn btn-ghost btn-sm"
              onClick={() =>
                downloadCsv(
                  "deplorix-pathashala-leads.csv",
                  ["#", "School", "Region", "Area", "Wave", "Has Website", "Phone/Email", "Management", "Current Software", "Pipeline Stage"],
                  filteredLeads.map((l) => [
                    l.id,
                    l.school,
                    l.region,
                    l.area,
                    l.wave,
                    l.hasWebsite ? "Yes" : "No",
                    l.phoneOrEmail,
                    l.management,
                    l.currentSoftware,
                    l.stage,
                  ])
                )
              }
            >
              <Download size={13} /> Export CSV
            </button>
          </div>
        </div>

        <div className="table-wrap" style={{ maxHeight: 420, overflowY: "auto" }}>
          <table className="erp-table">
            <thead>
              <tr>
                <th>#</th>
                <th>School & Management</th>
                <th>Region / Area</th>
                <th>Wave & Web</th>
                <th>Current Software (19.3 #4)</th>
                <th>Pipeline Stage</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead.id}>
                  <td className="tabular muted" style={{ fontWeight: 700 }}>{lead.id}</td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{lead.school}</div>
                    <div className="muted">{lead.management} · {lead.phoneOrEmail}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{lead.region}</div>
                    <div className="muted">{lead.area}</div>
                  </td>
                  <td>
                    <span className={`pill ${lead.wave === 1 ? "pill-primary" : lead.wave === 2 ? "pill-amber" : "pill-blue"}`}>
                      Wave {lead.wave}
                    </span>{" "}
                    <span className={`pill ${lead.hasWebsite ? "pill-muted" : "pill-green"}`}>
                      {lead.hasWebsite ? "Web: Yes" : "No Web (Hook!)"}
                    </span>
                  </td>
                  <td>
                    <input
                      className="input"
                      style={{ padding: "5px 8px", fontSize: 11.5, width: 125 }}
                      value={lead.currentSoftware}
                      onChange={(e) => updateLead(lead.id, { currentSoftware: e.target.value })}
                    />
                  </td>
                  <td style={{ paddingRight: 14 }}>
                    <select
                      className="select-pill"
                      style={{ padding: "5px 10px", fontSize: 11.5 }}
                      value={lead.stage}
                      onChange={(e) => updateLead(lead.id, { stage: e.target.value as LeadStage })}
                    >
                      {LEAD_STAGES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
