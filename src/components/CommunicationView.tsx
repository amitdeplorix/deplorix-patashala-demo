"use client";

import React, { useState } from "react";
import { AlertOctagon, Megaphone, MessageSquare, Send } from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";

export function CommunicationView() {
  const { activeSchool, schoolNotices, sendNotice } = usePathashala();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState(`All Parents (${activeSchool.studentCount})`);
  const [channel, setChannel] = useState<"WhatsApp + Push" | "SMS + Push" | "Push">(
    "WhatsApp + Push"
  );
  const [isEmergency, setIsEmergency] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    sendNotice({
      title: title.trim(),
      body: body.trim(),
      audience,
      channel,
      isEmergency,
    });
    setTitle("");
    setBody("");
    setIsEmergency(false);
  };

  return (
    <div className="grid-12">
      <div className="col-12 card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="eyebrow">Section 19.3 #1 · Story S9 (WhatsApp-First Launch)</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            WhatsApp, SMS & Push Notices — {activeSchool.shortName}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Parents live on WhatsApp—every notice delivers via WhatsApp + App Push with DLT SMS fallback and read tracking.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span className="pill pill-green">DLT Template Approved</span>
          <span className="pill pill-blue tabular">SMS/WA Fair-Use Credits: 8,420 left</span>
        </div>
      </div>

      <div className="col-5 card">
        <h3 className="card-title" style={{ marginBottom: 14 }}>
          <Megaphone size={17} color="var(--primary-strong)" /> Send Notice or Emergency Broadcast
        </h3>
        <form onSubmit={handleSend} style={{ display: "grid", gap: 11 }}>
          <div className="field">
            <label>Headline</label>
            <input
              className="input"
              placeholder="e.g. Rain Holiday / PTM Reminder"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>Audience Group</label>
            <select
              className="input"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
            >
              <option value={`All Parents (${activeSchool.studentCount})`}>
                All Parents ({activeSchool.studentCount})
              </option>
              <option value="Grade 6-A Parents">Grade 6-A Parents</option>
              <option value="Teaching Staff">Teaching Staff</option>
              <option value="Transport Route #2">Transport Route #2</option>
            </select>
          </div>
          <div className="field">
            <label>Delivery Channel</label>
            <select
              className="input"
              value={channel}
              onChange={(e) =>
                setChannel(e.target.value as "WhatsApp + Push" | "SMS + Push" | "Push")
              }
            >
              <option value="WhatsApp + Push">WhatsApp + App Push (Recommended)</option>
              <option value="SMS + Push">DLT SMS + App Push</option>
              <option value="Push">App Push Only</option>
            </select>
          </div>
          <div className="field">
            <label>Message Body</label>
            <textarea
              className="input"
              rows={4}
              placeholder="Write clear notice for parents..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 700, color: "#B53340" }}>
            <input
              type="checkbox"
              checked={isEmergency}
              onChange={(e) => setIsEmergency(e.target.checked)}
            />
            <AlertOctagon size={14} /> Mark as Emergency Broadcast (All Parents Instantly)
          </label>
          <button type="submit" className="btn btn-dark">
            <Send size={14} /> Send Notice Now
          </button>
        </form>
      </div>

      <div className="col-7 card">
        <h3 className="card-title" style={{ marginBottom: 12 }}>
          <MessageSquare size={17} color="var(--primary-strong)" /> Message Log & Read Status
        </h3>
        <div style={{ display: "grid", gap: 10 }}>
          {schoolNotices.map((n) => {
            const pct = Math.min(100, Math.round((n.readCount / n.totalTargets) * 100));
            return (
              <div
                key={n.id}
                className="card-soft"
                style={{
                  border: n.isEmergency ? "1.5px solid var(--danger)" : "1px solid var(--line)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <div style={{ fontWeight: 800, fontSize: 13.5 }}>
                    {n.isEmergency && (
                      <span className="pill pill-danger" style={{ marginRight: 6 }}>
                        EMERGENCY
                      </span>
                    )}
                    {n.title}
                  </div>
                  <span className="pill pill-blue">{n.channel}</span>
                </div>
                <p className="sub" style={{ margin: "6px 0 8px" }}>{n.body}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11.5 }} className="muted">
                  <span>{n.audience} · {n.sentAt}</span>
                  <span className="tabular" style={{ fontWeight: 700, color: "var(--green)" }}>
                    Read by {n.readCount}/{n.totalTargets} ({pct}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
