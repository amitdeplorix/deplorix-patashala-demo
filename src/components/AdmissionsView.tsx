"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, PhoneCall, Plus, Sparkles, UserCheck } from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { EnquiryStage } from "@/types/pathashala";

const STAGES: EnquiryStage[] = [
  "New",
  "Contacted",
  "Visit scheduled",
  "Applied",
  "Documents verified",
  "Admitted",
  "Lost",
];

export function AdmissionsView() {
  const {
    activeSchool,
    schoolEnquiries,
    addWebsiteEnquiry,
    updateEnquiryStage,
    admitEnquiryToStudent,
    setActiveNav,
  } = usePathashala();

  const [filterStage, setFilterStage] = useState<string>("All");
  const [showAdd, setShowAdd] = useState(false);
  const [childName, setChildName] = useState("");
  const [classSought, setClassSought] = useState("Grade 6");
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [dupWarning, setDupWarning] = useState(false);

  const filtered =
    filterStage === "All"
      ? schoolEnquiries
      : schoolEnquiries.filter((e) => e.stage === filterStage);

  const admittedCount = schoolEnquiries.filter((e) => e.stage === "Admitted").length;
  const conversionRate =
    schoolEnquiries.length > 0
      ? Math.round((admittedCount / schoolEnquiries.length) * 100)
      : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim() || !parentName.trim() || !phone.trim()) return;
    const { duplicateWarning } = addWebsiteEnquiry({
      childName: childName.trim(),
      classSought,
      parentName: parentName.trim(),
      phone: phone.trim(),
      notes: notes.trim() || "Walk-in / phone enquiry logged at admission desk.",
    });
    setDupWarning(duplicateWarning);
    setChildName("");
    setParentName("");
    setPhone("");
    setNotes("");
    setShowAdd(false);
  };

  const stagePillClass = (stage: EnquiryStage) => {
    if (stage === "Admitted") return "pill-green";
    if (stage === "New") return "pill-primary";
    if (stage === "Documents verified" || stage === "Applied") return "pill-blue";
    if (stage === "Lost") return "pill-danger";
    return "pill-amber";
  };

  return (
    <div className="grid-12">
      {/* Header & Summary */}
      <div className="col-12 card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
        <div>
          <div className="eyebrow">Section 6.2 · Stories S10 & S11</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            Admissions & Enquiry CRM — {activeSchool.shortName}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Every website, walk-in, and WhatsApp enquiry tracked. One click turns a verified applicant into an enrolled student.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={() => setActiveNav("website")}>
            Test Website Enquiry Form →
          </button>
          <button className="btn btn-dark" onClick={() => setShowAdd((v) => !v)}>
            <Plus size={15} /> Log Walk-in / Call
          </button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="col-4 card">
        <div className="muted">Total Enquiries Captured</div>
        <div className="metric-val">{schoolEnquiries.length}</div>
        <span className="pill pill-primary">Duplicate phone check active</span>
      </div>
      <div className="col-4 card">
        <div className="muted">Ready for 1-Click Admit</div>
        <div className="metric-val">
          {schoolEnquiries.filter((e) => e.stage === "Documents verified" || e.stage === "New").length}
        </div>
        <span className="pill pill-blue">Creates Adm No + Parent Login + Fee Plan</span>
      </div>
      <div className="col-4 card">
        <div className="muted">Admitted Conversion Rate</div>
        <div className="metric-val">{conversionRate}%</div>
        <span className="pill pill-green">{admittedCount} enrolled from CRM</span>
      </div>

      {dupWarning && (
        <div
          className="col-12 card"
          style={{
            background: "var(--amber-soft)",
            border: "1px solid rgba(245,184,73,0.4)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <AlertTriangle size={18} color="#946109" />
            <span style={{ fontWeight: 700, fontSize: 13 }}>
              Duplicate Phone Detected (S10): Another enquiry already exists with that parent number. Added with flag for review.
            </span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setDupWarning(false)}>
            Dismiss
          </button>
        </div>
      )}

      {/* Inline Add Enquiry Form */}
      {showAdd && (
        <div className="col-12 card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>Log New Walk-in / Phone Enquiry</h3>
          <form onSubmit={handleAdd} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            <div className="field">
              <label>Child Name</label>
              <input className="input" placeholder="e.g. Aarohi Kamath" value={childName} onChange={(e) => setChildName(e.target.value)} required />
            </div>
            <div className="field">
              <label>Class Sought</label>
              <select className="input" value={classSought} onChange={(e) => setClassSought(e.target.value)}>
                <option>LKG</option>
                <option>UKG</option>
                <option>Grade 1</option>
                <option>Grade 4</option>
                <option>Grade 5</option>
                <option>Grade 6</option>
                <option>Grade 8</option>
              </select>
            </div>
            <div className="field">
              <label>Parent Name</label>
              <input className="input" placeholder="e.g. Rajesh Kamath" value={parentName} onChange={(e) => setParentName(e.target.value)} required />
            </div>
            <div className="field">
              <label>Parent Phone</label>
              <input className="input" placeholder="98450 12345" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="field">
              <label>Notes</label>
              <input className="input" placeholder="Transport needed, Aadhaar optional" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div style={{ display: "flex", alignItems: "end", gap: 8 }}>
              <button type="submit" className="btn btn-dark">Save Enquiry</button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Pipeline Filter & Dense Table */}
      <div className="col-12 card">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          {["All", ...STAGES].map((st) => (
            <button
              key={st}
              className={`btn btn-sm ${filterStage === st ? "btn-dark" : "btn-ghost"}`}
              onClick={() => setFilterStage(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Child & Class</th>
                <th>Parent & Phone</th>
                <th>Source</th>
                <th>Stage</th>
                <th>Follow-up</th>
                <th>Notes</th>
                <th>Action (Story S11)</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((enq) => (
                <tr key={enq.id}>
                  <td>
                    <div style={{ fontWeight: 700 }}>{enq.childName}</div>
                    <div className="muted">{enq.classSought} · {enq.createdAt}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{enq.parentName}</div>
                    <div className="muted tabular" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <PhoneCall size={11} /> {enq.phone}
                    </div>
                  </td>
                  <td>
                    <span className="pill pill-muted">{enq.source}</span>
                  </td>
                  <td>
                    <select
                      aria-label={`Stage for ${enq.childName}`}
                      className="select-pill"
                      value={enq.stage}
                      onChange={(e) => updateEnquiryStage(enq.id, e.target.value as EnquiryStage)}
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <div style={{ marginTop: 4 }}>
                      <span className={`pill ${stagePillClass(enq.stage)}`}>{enq.stage}</span>
                    </div>
                  </td>
                  <td className="tabular">
                    <div style={{ fontWeight: 600 }}>{enq.followUpDate}</div>
                    <div className="muted">{enq.owner}</div>
                  </td>
                  <td style={{ maxWidth: 220 }}>
                    <span className="muted">{enq.notes}</span>
                  </td>
                  <td>
                    {enq.stage === "Admitted" ? (
                      <span className="pill pill-green">
                        <CheckCircle2 size={13} /> Admitted
                      </span>
                    ) : (
                      <button
                        className="btn btn-dark btn-sm"
                        onClick={() => admitEnquiryToStudent(enq.id, 24500)}
                      >
                        <UserCheck size={13} /> <Sparkles size={12} /> 1-Click Admit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 28 }} className="muted">
                    No enquiries in this stage. Submit one from the School Website tab to test S10!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
