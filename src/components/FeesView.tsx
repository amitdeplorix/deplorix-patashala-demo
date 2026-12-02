"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Ban,
  CheckCircle2,
  Download,
  IndianRupee,
  MessageSquare,
  Printer,
  Receipt,
  Send,
  X,
} from "lucide-react";
import { usePathashala } from "@/context/PathashalaContext";
import { computeFeeReconciliation } from "@/lib/domain";
import { downloadCsv } from "@/lib/export";
import { FeeReceipt } from "@/types/pathashala";

export function FeesView() {
  const {
    activeSchool,
    schoolStudents,
    schoolReceipts,
    collectFee,
    cancelReceipt,
    applyStudentConcession,
    sendNotice,
  } = usePathashala();

  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    schoolStudents[1]?.id || schoolStudents[0]?.id || ""
  );
  const [amount, setAmount] = useState<number>(4000);
  const [mode, setMode] = useState<"UPI" | "Cash" | "Online" | "Cheque">("UPI");
  const [feeHead, setFeeHead] = useState<
    "Tuition" | "Admission" | "Transport" | "Exam" | "Books & Uniform"
  >("Tuition");
  const [sendWhatsApp, setSendWhatsApp] = useState(true);

  const [previewReceipt, setPreviewReceipt] = useState<FeeReceipt | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  // Concession modal state (Story S6)
  const [concessionStudentId, setConcessionStudentId] = useState<string | null>(null);
  const [concessionAmount, setConcessionAmount] = useState<number>(2000);
  const [concessionReason, setConcessionReason] = useState("");

  // Sync student selection & suggested fee amount when active school or roster changes
  useEffect(() => {
    const stillExists = schoolStudents.some((s) => s.id === selectedStudentId);
    const target = stillExists
      ? schoolStudents.find((s) => s.id === selectedStudentId)
      : schoolStudents.find((s) => s.annualFee - s.paidFee > 0) ?? schoolStudents[0];
    if (target) {
      setSelectedStudentId(target.id);
      const due = target.annualFee - target.paidFee;
      setAmount(due > 0 ? due : 2000);
    }
  }, [activeSchool.id, schoolStudents]);

  const activeStu =
    schoolStudents.find((s) => s.id === selectedStudentId) ?? schoolStudents[0];

  const {
    paidReceipts,
    dayEndTotal,
    cashTotal,
    upiOnlineTotal,
    defaulters,
    totalOutstanding,
  } = computeFeeReconciliation(schoolReceipts, schoolStudents);

  const handleCollect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStu || amount <= 0) return;
    const rec = collectFee({
      studentId: activeStu.id,
      amount: Number(amount),
      mode,
      feeHead,
      sendWhatsApp,
    });
    if (rec) setPreviewReceipt(rec);
  };

  const handleConfirmCancel = () => {
    if (!cancellingId || !cancelReason.trim()) return;
    cancelReceipt(cancellingId, cancelReason.trim());
    setCancellingId(null);
    setCancelReason("");
  };

  const handleApplyConcession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concessionStudentId || !concessionReason.trim()) return;
    const ok = applyStudentConcession(
      concessionStudentId,
      Number(concessionAmount),
      concessionReason.trim()
    );
    if (ok) {
      setConcessionStudentId(null);
      setConcessionReason("");
    }
  };

  const handleExportDayEnd = () => {
    downloadCsv(
      `${activeSchool.code}-day-end-receipts.csv`,
      ["Receipt No", "Date", "Time", "Student", "Class", "Fee Head", "Mode", "Amount (INR)", "Status", "Cancel Reason"],
      schoolReceipts.map((r) => [
        r.receiptNo,
        r.date,
        r.time,
        r.studentName,
        r.classLabel,
        r.feeHead,
        r.mode,
        r.amount,
        r.status,
        r.cancelReason || "",
      ])
    );
  };

  const handleExportDefaulters = () => {
    downloadCsv(
      `${activeSchool.code}-fee-defaulters.csv`,
      ["Admission No", "Student", "Class", "Guardian", "Phone", "Annual Fee", "Paid", "Balance Due"],
      defaulters.map((s) => [
        s.admissionNo,
        s.name,
        `${s.className}-${s.section}`,
        s.guardianName,
        s.guardianPhone,
        s.annualFee,
        s.paidFee,
        s.annualFee - s.paidFee,
      ])
    );
  };

  const activeDue = activeStu ? activeStu.annualFee - activeStu.paidFee : 0;

  return (
    <div className="grid-12">
      <div className="col-12 card no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div className="eyebrow">Section 6.5 · Most Important Module (Stories S6, S7, S8)</div>
          <h2 style={{ margin: "4px 0 2px", fontSize: 21, fontWeight: 800 }}>
            Fees, Branded WhatsApp Receipts & Day-End Report
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Auto-numbered sequential receipts. Never deleted—cancelled only with a logged reason. Day-end report always matches paid receipts.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn btn-ghost btn-sm" onClick={handleExportDayEnd}>
            <Download size={14} /> Export Day-End CSV
          </button>
          <button
            className="btn btn-primary"
            disabled={defaulters.length === 0}
            onClick={() =>
              sendNotice({
                title: "Fee Due Reminder",
                body: `Gentle reminder: Term 2 fee dues are pending for ${defaulters.length} students. Pay via UPI in the ${activeSchool.shortName} Parent App.`,
                audience: `${defaulters.length} Fee Defaulters`,
                channel: "WhatsApp + Push",
              })
            }
          >
            <Send size={14} /> Remind All {defaulters.length} Defaulters
          </button>
        </div>
      </div>

      {/* Day-End Reconciliation Metrics */}
      <div className="col-3 card no-print">
        <div className="muted">Day-End Collection Total</div>
        <div className="metric-val" style={{ color: "var(--green)" }}>
          ₹{dayEndTotal.toLocaleString("en-IN")}
        </div>
        <span className="pill pill-green">{paidReceipts.length} valid receipts</span>
      </div>
      <div className="col-3 card no-print">
        <div className="muted">Cash Counter</div>
        <div className="metric-val">₹{cashTotal.toLocaleString("en-IN")}</div>
        <span className="pill pill-muted">Matches register</span>
      </div>
      <div className="col-3 card no-print">
        <div className="muted">UPI & Online Gateway</div>
        <div className="metric-val">₹{upiOnlineTotal.toLocaleString("en-IN")}</div>
        <span className="pill pill-blue">Verified callback</span>
      </div>
      <div className="col-3 card no-print">
        <div className="muted">Pending Dues ({defaulters.length} students)</div>
        <div className="metric-val" style={{ color: "#B53340" }}>
          ₹{totalOutstanding.toLocaleString("en-IN")}
        </div>
        <span className="pill pill-danger">Defaulter alerts ready</span>
      </div>

      {/* Collect Payment Form */}
      <div className="col-5 card no-print">
        <h3 className="card-title" style={{ marginBottom: 14 }}>
          <IndianRupee size={17} color="var(--primary-strong)" /> Collect Fee & Issue Receipt
        </h3>
        <form onSubmit={handleCollect} style={{ display: "grid", gap: 11 }}>
          <div className="field">
            <label>Student</label>
            <select
              className="input"
              value={activeStu?.id || ""}
              onChange={(e) => {
                setSelectedStudentId(e.target.value);
                const found = schoolStudents.find((s) => s.id === e.target.value);
                if (found) {
                  const due = found.annualFee - found.paidFee;
                  setAmount(due > 0 ? due : 2000);
                }
              }}
            >
              {schoolStudents.map((s) => {
                const due = s.annualFee - s.paidFee;
                return (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.className}-{s.section}) ·{" "}
                    {due > 0 ? `Due ₹${due.toLocaleString("en-IN")}` : "Paid (Advance OK)"}
                  </option>
                );
              })}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div className="field">
              <label>
                Amount (₹) · {amount > activeDue ? "Advance/Excess OK" : "Part Pay OK"}
              </label>
              <input
                type="number"
                min={100}
                className="input tabular"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                required
              />
            </div>
            <div className="field">
              <label>Payment Mode</label>
              <select
                className="input"
                value={mode}
                onChange={(e) => setMode(e.target.value as "UPI" | "Cash" | "Online" | "Cheque")}
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Online">Online Gateway</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Fee Head</label>
            <select
              className="input"
              value={feeHead}
              onChange={(e) =>
                setFeeHead(
                  e.target.value as
                    | "Tuition"
                    | "Admission"
                    | "Transport"
                    | "Exam"
                    | "Books & Uniform"
                )
              }
            >
              <option value="Tuition">Tuition Fee</option>
              <option value="Admission">Admission Fee</option>
              <option value="Transport">Transport Fee</option>
              <option value="Exam">Exam Fee</option>
              <option value="Books & Uniform">Books & Uniform</option>
            </select>
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={sendWhatsApp}
              onChange={(e) => setSendWhatsApp(e.target.checked)}
            />
            Send PDF receipt immediately over WhatsApp & Push
          </label>

          <button type="submit" className="btn btn-dark" style={{ marginTop: 4 }} disabled={!activeStu || amount <= 0}>
            <Receipt size={15} /> Issue Sequential Receipt
          </button>
        </form>
      </div>

      {/* Sequential Receipts Ledger */}
      <div className="col-7 card no-print">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 className="card-title">Sequential Receipt Register (Day-End Verified)</h3>
          <span className="pill pill-green">Sum = ₹{dayEndTotal.toLocaleString("en-IN")}</span>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Receipt No.</th>
                <th>Student</th>
                <th>Head & Mode</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schoolReceipts.map((r) => (
                <tr key={r.id}>
                  <td className="tabular" style={{ fontWeight: 700, fontSize: 12 }}>
                    {r.receiptNo}
                    <div className="muted">{r.time}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{r.studentName}</div>
                    <div className="muted">{r.classLabel}</div>
                  </td>
                  <td>
                    <span className="pill pill-muted">{r.feeHead}</span>{" "}
                    <span className="pill pill-blue">{r.mode}</span>
                  </td>
                  <td className="tabular" style={{ fontWeight: 800 }}>
                    ₹{r.amount.toLocaleString("en-IN")}
                  </td>
                  <td>
                    {r.status === "Paid" ? (
                      <span className="pill pill-green">
                        <CheckCircle2 size={11} /> Paid
                      </span>
                    ) : (
                      <div>
                        <span className="pill pill-danger">Cancelled</span>
                        <div className="muted" style={{ fontSize: 10 }}>{r.cancelReason}</div>
                      </div>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setPreviewReceipt(r)}
                      >
                        <Printer size={12} /> View
                      </button>
                      {r.status === "Paid" && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setCancellingId(r.id)}
                        >
                          <Ban size={12} /> Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Defaulters Table (Story S8) + Concession action (Story S6) */}
      <div className="col-12 card no-print">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
          <h3 className="card-title">
            Fee Defaulters, Balance Dues & Concessions
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={handleExportDefaulters}>
            <Download size={13} /> Export Defaulters CSV
          </button>
        </div>
        <div className="table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Class</th>
                <th>Guardian Phone</th>
                <th>Annual Fee</th>
                <th>Paid</th>
                <th>Balance Due</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {defaulters.map((stu) => {
                const due = stu.annualFee - stu.paidFee;
                return (
                  <tr key={stu.id}>
                    <td style={{ fontWeight: 700 }}>{stu.name}</td>
                    <td>{stu.className}-{stu.section}</td>
                    <td className="tabular muted">{stu.guardianPhone}</td>
                    <td className="tabular">₹{stu.annualFee.toLocaleString("en-IN")}</td>
                    <td className="tabular">₹{stu.paidFee.toLocaleString("en-IN")}</td>
                    <td className="tabular" style={{ fontWeight: 800, color: "#B53340" }}>
                      ₹{due.toLocaleString("en-IN")}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            sendNotice({
                              title: `Fee Reminder: ${stu.name}`,
                              body: `Dear ${stu.guardianName}, balance fee of ₹${due.toLocaleString("en-IN")} for ${stu.name} is due. Pay instantly via Parent App.`,
                              audience: stu.guardianPhone,
                              channel: "WhatsApp + Push",
                            })
                          }
                        >
                          <MessageSquare size={12} /> WhatsApp
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setConcessionStudentId(stu.id);
                            setConcessionAmount(Math.min(2000, due));
                          }}
                        >
                          <Award size={12} /> Concession
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {defaulters.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: 24 }} className="muted">
                    Zero pending fee dues for {activeSchool.shortName}!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Branded Receipt Modal with Print / PDF */}
      {previewReceipt && (
        <div className="modal-backdrop" onClick={() => setPreviewReceipt(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span className="pill pill-primary">School-Branded PDF Receipt</span>
              <div style={{ display: "flex", gap: 6 }}>
                <button className="btn btn-dark btn-sm" onClick={() => window.print()}>
                  <Printer size={13} /> Print / Save PDF
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setPreviewReceipt(null)}>
                  <X size={15} />
                </button>
              </div>
            </div>
            <div
              style={{
                border: `2px solid ${activeSchool.primaryColor}`,
                borderRadius: 20,
                padding: 22,
                background: "#fff",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--line)", paddingBottom: 12, marginBottom: 14 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 17, color: activeSchool.primaryStrong }}>
                    {activeSchool.name}
                  </div>
                  <div className="muted">{activeSchool.city} · {activeSchool.phone}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="tabular" style={{ fontWeight: 800 }}>{previewReceipt.receiptNo}</div>
                  <div className="muted">{previewReceipt.date} · {previewReceipt.time}</div>
                </div>
              </div>
              <div style={{ display: "grid", gap: 8, fontSize: 13 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Student Name</span>
                  <strong>{previewReceipt.studentName} ({previewReceipt.classLabel})</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Fee Head</span>
                  <strong>{previewReceipt.feeHead}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Payment Mode</span>
                  <strong>{previewReceipt.mode}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px dashed var(--line)", paddingTop: 10, marginTop: 6, fontSize: 16 }}>
                  <strong>Total Received</strong>
                  <strong className="tabular" style={{ color: previewReceipt.status === "Paid" ? "var(--green)" : "#B53340" }}>
                    ₹{previewReceipt.amount.toLocaleString("en-IN")} ({previewReceipt.status})
                  </strong>
                </div>
              </div>
              <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="pill pill-green">
                  {previewReceipt.whatsappSent ? "Delivered on WhatsApp" : "Counter Receipt"}
                </span>
                <span className="muted">Authorized Signatory · {activeSchool.shortName}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Receipt Reason Modal (Never Delete Rule) */}
      {cancellingId && (
        <div className="modal-backdrop" onClick={() => setCancellingId(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Cancel Receipt (Audit Logged)</h3>
            <p className="muted">
              Per Section 6.5, receipts are never deleted. Enter a mandatory reason for cancellation.
            </p>
            <div className="field" style={{ marginBottom: 14 }}>
              <label>Cancellation Reason</label>
              <input
                className="input"
                placeholder="e.g. Duplicate UPI entry / wrong fee head"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                autoFocus
              />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button className="btn btn-ghost" onClick={() => setCancellingId(null)}>Close</button>
              <button
                className="btn btn-danger"
                disabled={!cancelReason.trim()}
                onClick={handleConfirmCancel}
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fee Concession Modal (Story S6) */}
      {concessionStudentId && (
        <div className="modal-backdrop" onClick={() => setConcessionStudentId(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Approve Fee Concession (Logged)</h3>
            <p className="muted">
              Sibling, staff ward, or scholarship concessions require a logged approval reason.
            </p>
            <form onSubmit={handleApplyConcession} style={{ display: "grid", gap: 12 }}>
              <div className="field">
                <label>Concession Amount (₹)</label>
                <input
                  type="number"
                  min={100}
                  className="input tabular"
                  value={concessionAmount}
                  onChange={(e) => setConcessionAmount(Number(e.target.value))}
                  required
                />
              </div>
              <div className="field">
                <label>Category & Reason</label>
                <input
                  className="input"
                  placeholder="e.g. Sibling concession approved by Principal"
                  value={concessionReason}
                  onChange={(e) => setConcessionReason(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setConcessionStudentId(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-dark" disabled={!concessionReason.trim()}>
                  Approve Concession
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
