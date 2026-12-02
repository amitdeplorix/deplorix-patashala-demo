"use client";

import React, { useState } from "react";
import { CheckCircle2, Globe, MapPin, Phone, Send } from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { SchoolCampusIllustration } from "@/components/Illustrations";

export function WebsiteView() {
  const {
    activeSchool,
    updateSchoolBranding,
    addWebsiteEnquiry,
    setActiveNav,
  } = usePathashala();

  const [childName, setChildName] = useState("");
  const [classSought, setClassSought] = useState("Grade 5");
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childName.trim() || !parentName.trim() || !phone.trim()) return;
    addWebsiteEnquiry({
      childName: childName.trim(),
      classSought,
      parentName: parentName.trim(),
      phone: phone.trim(),
    });
    setChildName("");
    setParentName("");
    setPhone("");
    setSubmitted(true);
  };

  const templates: Array<"Warm Editorial" | "Modern Campus" | "Classic Academic"> = [
    "Warm Editorial",
    "Modern Campus",
    "Classic Academic",
  ];

  return (
    <div className="grid-12">
      {/* Control Strip */}
      <div className="col-12 card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="eyebrow">Section 7.2 · Wave 1 Pitch Hook (No-Website Schools)</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            Live Branded School Website — {activeSchool.domain}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Auto-themed with {activeSchool.shortName}&apos;s colours & logo. Submitting the Admission Form sends the enquiry into the CRM in &lt;1 second!
          </p>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {templates.map((tpl) => (
            <button
              key={tpl}
              className={`btn btn-sm ${
                activeSchool.websiteTemplate === tpl ? "btn-dark" : "btn-ghost"
              }`}
              onClick={() => updateSchoolBranding({ websiteTemplate: tpl })}
            >
              {tpl}
            </button>
          ))}
        </div>
      </div>

      {/* Simulated Browser Frame */}
      <div className="col-12 card" style={{ padding: 0, overflow: "hidden", border: "1px solid var(--line)" }}>
        {/* Fake browser bar */}
        <div
          style={{
            background: "var(--surface-soft)",
            padding: "10px 18px",
            borderBottom: "1px solid var(--line)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#F27979" }} />
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#F6C86B" }} />
            <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#57C982" }} />
          </div>
          <div
            style={{
              background: "#fff",
              borderRadius: 999,
              padding: "5px 16px",
              fontSize: 12,
              fontWeight: 600,
              color: "var(--ink-2)",
              border: "1px solid var(--line)",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Globe size={12} color="var(--green)" /> https://{activeSchool.domain} · {activeSchool.websiteTemplate}
          </div>
          <span className="pill pill-green">HTTPS · SEO Ready</span>
        </div>

        {/* Website Header & Navigation */}
        <div style={{ padding: "22px 28px", background: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, paddingBottom: 18, borderBottom: "1px solid var(--line)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="brand-badge">{activeSchool.shortName.slice(0, 2).toUpperCase()}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{activeSchool.name}</div>
                <div className="muted">{activeSchool.city} · {activeSchool.board} Affiliation</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 14, fontSize: 12.5, fontWeight: 600, color: "var(--ink-2)", flexWrap: "wrap" }}>
              <span>Home</span>
              <span>About</span>
              <span>Admissions</span>
              <span>Academics</span>
              <span>Facilities</span>
              <span>Gallery</span>
              <span>Notices</span>
              <span>Contact</span>
            </div>
          </div>

          {/* Website Hero + Live Admission Enquiry Form */}
          <div
            className="grid-12"
            style={{
              marginTop: 22,
              alignItems: "center",
            }}
          >
            <div
              className="col-7"
              style={{
                background:
                  activeSchool.websiteTemplate === "Warm Editorial"
                    ? `linear-gradient(135deg, var(--primary-soft) 0%, var(--secondary-soft) 100%)`
                    : activeSchool.websiteTemplate === "Modern Campus"
                    ? `linear-gradient(135deg, #FFFFFF 20%, var(--primary-soft) 100%)`
                    : `linear-gradient(135deg, var(--surface-soft) 0%, var(--secondary-soft) 100%)`,
                borderRadius: 26,
                padding: 28,
              }}
            >
              <span className="pill pill-primary">Admissions Open · {activeSchool.sessionStart}</span>
              <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: -1, margin: "12px 0 10px", lineHeight: 1.12 }}>
                Welcome to {activeSchool.name}
              </h1>
              <p className="sub" style={{ margin: "0 0 18px", fontSize: 14.5 }}>
                {activeSchool.tagline}
              </p>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "grid", gap: 6, fontSize: 12.5 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <MapPin size={14} color="var(--primary-strong)" /> {activeSchool.city}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Phone size={14} color="var(--primary-strong)" /> {activeSchool.phone}
                  </div>
                </div>
                <SchoolCampusIllustration size={92} />
              </div>
            </div>

            {/* Live Enquiry Form -> Feeds Admissions CRM */}
            <div
              className="col-5"
              style={{
                background: "var(--surface-soft)",
                borderRadius: 24,
                padding: 22,
                border: "1px solid var(--line)",
              }}
            >
              <div className="eyebrow">Live CRM Integration (Story S10)</div>
              <h3 style={{ margin: "4px 0 4px", fontSize: 17, fontWeight: 800 }}>
                Admission Enquiry 2027–28
              </h3>
              <p className="muted" style={{ margin: "0 0 12px" }}>
                Fill this form to test real-time capture into {activeSchool.shortName}&apos;s Admissions CRM.
              </p>

              {submitted && (
                <div
                  style={{
                    background: "var(--green-soft)",
                    borderRadius: 14,
                    padding: 12,
                    marginBottom: 12,
                    fontSize: 12.5,
                    color: "#1E7B45",
                    fontWeight: 700,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <CheckCircle2 size={15} /> Enquiry synced to CRM & WhatsApp alert sent!
                  </div>
                  <button
                    className="btn btn-dark btn-sm"
                    style={{ marginTop: 8 }}
                    onClick={() => setActiveNav("admissions")}
                  >
                    Open Admissions CRM to Admit →
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10 }}>
                <div className="field">
                  <label>Child&apos;s Full Name</label>
                  <input
                    className="input"
                    placeholder="e.g. Pranav Shetty"
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    required
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div className="field">
                    <label>Class Sought</label>
                    <select
                      className="input"
                      value={classSought}
                      onChange={(e) => setClassSought(e.target.value)}
                    >
                      <option>LKG</option>
                      <option>UKG</option>
                      <option>Grade 1</option>
                      <option>Grade 5</option>
                      <option>Grade 6</option>
                      <option>Grade 8</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Parent Phone</label>
                    <input
                      className="input"
                      placeholder="98450 88776"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Parent / Guardian Name</label>
                  <input
                    className="input"
                    placeholder="e.g. Harish Shetty"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-dark" style={{ marginTop: 4 }}>
                  <Send size={14} /> Submit Admission Enquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
