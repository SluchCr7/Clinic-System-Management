import React from "react";
import AppShell from "@/components/layout/AppShell";
import ClinicCurrencyProvider from "@/components/providers/ClinicCurrencyProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <ClinicCurrencyProvider>{children}</ClinicCurrencyProvider>
    </AppShell>
  );
}
