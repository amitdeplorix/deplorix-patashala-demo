"use client";

import React from "react";
import { PathashalaProvider, usePathashala } from "@/context/PathashalaContext";
import { AppShell } from "@/components/AppShell";
import { DashboardView } from "@/components/DashboardView";
import { AdmissionsView } from "@/components/AdmissionsView";
import { StudentsView } from "@/components/StudentsView";
import { AttendanceView } from "@/components/AttendanceView";
import { FeesView } from "@/components/FeesView";
import { ExamsView } from "@/components/ExamsView";
import { CommunicationView } from "@/components/CommunicationView";
import { WebsiteView } from "@/components/WebsiteView";
import { MediaView } from "@/components/MediaView";
import { MobileSimulatorView } from "@/components/MobileSimulatorView";
import { SuperAdminView } from "@/components/SuperAdminView";

function PathashalaRouter() {
  const { activeNav } = usePathashala();

  switch (activeNav) {
    case "dashboard":
      return <DashboardView />;
    case "admissions":
      return <AdmissionsView />;
    case "students":
      return <StudentsView />;
    case "attendance":
      return <AttendanceView />;
    case "fees":
      return <FeesView />;
    case "exams":
      return <ExamsView />;
    case "communication":
      return <CommunicationView />;
    case "website":
      return <WebsiteView />;
    case "media":
      return <MediaView />;
    case "mobile":
      return <MobileSimulatorView />;
    case "superadmin":
      return <SuperAdminView />;
    default:
      return <DashboardView />;
  }
}

export default function HomePage() {
  return (
    <PathashalaProvider>
      <AppShell>
        <PathashalaRouter />
      </AppShell>
    </PathashalaProvider>
  );
}
