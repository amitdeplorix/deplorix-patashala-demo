# DeploriX Pathashala — White-Label School Platform & 15-Min Sales Demo

Built from the **DeploriX Pathashala 12-Month Master Plan** and the **Focusly UI/UX Design System**.

## Quick Start

```bash
npm install
npm test
npm run dev
```

Open `http://localhost:3000`.

## Architecture & Key Modules

- **Domain Engine & Invariants** (`src/lib/domain.ts`, `tests/domain.test.ts`): Pure, tested TypeScript rules enforcing tenant isolation (`school_id`), least-privilege role scoping, row-by-row CSV import validation, post-submission attendance edit reason logging, monotonic per-school sequential receipt numbers, fee concessions, day-end reconciliation (`Day-End Total === Sum of Paid Receipts`), and automatic grade calculation.
- **White-Label Multi-School Switching (`S1`)**: Switch between Appendix A pilot candidates (*Sharada Residential School*, *Little Flower English Medium School*, *Doon World School*) or provision a custom school in `<30s` with dynamic CSS tokens (`--primary`, `--primary-strong`, `--primary-soft`, `--secondary`).
- **Guided 15-Minute Demo Flow (Section 11.3)**:
  1. **School Website (`S10`)**: 3 templates (`Warm Editorial`, `Modern Campus`, `Classic Academic`) with live CRM admission enquiry capture.
  2. **Admissions CRM (`S10`, `S11`)**: Duplicate-phone check, stage pipeline, and **1-Click Admit** (preserving `LKG`/`UKG`/`Grade` class sought).
  3. **Students & Excel Switch Kit (`S3`)**: CSV import validator, CSV roster export, and printable Bonafide / Transfer Certificate previews.
  4. **2-Min Teacher & Parent Mobile Simulator (`S4`, `S5`, `S7`)**: Class-scoped Teacher Android app with offline queueing, instant absentee WhatsApp/Push alerts, and Parent UPI fee payments.
  5. **Fees, Receipts & Day-End Report (`S6`, `S8`)**: Sequential receipts, printable PDFs, mandatory-reason cancellation (never deleted), fee concessions, defaulter reminders, and Day-End CSV exports.
  6. **Exams & Report Cards (`S12`)**: Marks entry, verification lock, auto-grade/rank calculation, and printable letterhead report card PDFs.
  7. **Super Admin & 59-School Pipeline (Section 7.4, Appendix A)**: Module toggles, Plan A / Plan B & Core (₹249) / Complete (₹399) break-even calculator, and searchable/exportable 59-school lead CRM across Waves 1–3.
