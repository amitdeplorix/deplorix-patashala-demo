"use client";

import React, { useState } from "react";
import { Film, Image as ImageIcon, Lock, Plus, Sparkles } from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { MediaRequest } from "@/types/pathashala";

const MEDIA_STAGES: MediaRequest["status"][] = [
  "Requested",
  "In Design",
  "Approver Check",
  "School Approved",
  "Delivered",
];

export function MediaView() {
  const {
    activeSchool,
    schoolMedia,
    addMediaRequest,
    updateMediaStatus,
    updateSchoolBranding,
  } = usePathashala();

  const [title, setTitle] = useState("");
  const [type, setType] = useState<"Static Creative" | "Short Video">("Static Creative");

  const staticUsed = schoolMedia.filter((m) => m.type === "Static Creative").length;
  const videoUsed = schoolMedia.filter((m) => m.type === "Short Video").length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addMediaRequest(title.trim(), type);
    setTitle("");
  };

  if (activeSchool.packageTier === "Core") {
    return (
      <div className="grid-12">
        <div className="col-12 card" style={{ textAlign: "center", padding: "48px 24px" }}>
          <div className="icon-tile" style={{ margin: "0 auto 14px", width: 56, height: 56 }}>
            <Lock size={24} />
          </div>
          <div className="eyebrow">Package Guardrail · Section 19.4</div>
          <h2 style={{ margin: "8px 0 8px", fontSize: 24, fontWeight: 800 }}>
            Digital Media Studio is included in Complete (₹399/student)
          </h2>
          <p className="sub" style={{ maxWidth: 560, margin: "0 auto 18px" }}>
            {activeSchool.name} is currently on the <strong>Core (₹249/student)</strong> package.
            Upgrade to <strong>Complete</strong> to unlock 8 static creatives, 2 short edited reels,
            festival artwork, and a monthly content calendar.
          </p>
          <button
            className="btn btn-dark"
            onClick={() => updateSchoolBranding({ packageTier: "Complete" })}
          >
            <Sparkles size={14} /> Preview Complete (₹399) Upgrade
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid-12">
      <div className="col-12 card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="eyebrow">Section 7.3 · Complete Package Bundle (₹399/student)</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            Monthly Digital Media Workflow — {activeSchool.shortName}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Tracks school creative requests against the monthly allowance (8 static creatives + 2 reels) to protect intern capacity.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span className="pill pill-primary tabular">Static Creatives: {staticUsed} / 8 used</span>
          <span className="pill pill-blue tabular">Short Videos: {videoUsed} / 2 used</span>
        </div>
      </div>

      <div className="col-4 card">
        <h3 className="card-title" style={{ marginBottom: 12 }}>
          <Plus size={17} color="var(--primary-strong)" /> Request Monthly Creative
        </h3>
        <form onSubmit={handleAdd} style={{ display: "grid", gap: 10 }}>
          <div className="field">
            <label>Brief / Festival / Admission Topic</label>
            <input
              className="input"
              placeholder="e.g. Admissions Open 2027 Flyer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Format</label>
            <select
              className="input"
              value={type}
              onChange={(e) => setType(e.target.value as "Static Creative" | "Short Video")}
            >
              <option value="Static Creative">Static Creative (8/mo allowance)</option>
              <option value="Short Video">Short Video Reel from School Clips (2/mo)</option>
            </select>
          </div>
          <button type="submit" className="btn btn-dark">
            Add to Creative Queue
          </button>
        </form>
      </div>

      <div className="col-8 card">
        <h3 className="card-title" style={{ marginBottom: 12 }}>Creative Approval Pipeline</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {schoolMedia.map((m) => (
            <div
              key={m.id}
              className="card-soft"
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className={`icon-tile ${m.type === "Short Video" ? "blue" : ""}`} style={{ width: 38, height: 38 }}>
                  {m.type === "Short Video" ? <Film size={16} /> : <ImageIcon size={16} />}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{m.title}</div>
                  <div className="muted">{m.type} · Due {m.dueDate}</div>
                </div>
              </div>
              <select
                className="select-pill"
                value={m.status}
                onChange={(e) => updateMediaStatus(m.id, e.target.value as MediaRequest["status"])}
              >
                {MEDIA_STAGES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
