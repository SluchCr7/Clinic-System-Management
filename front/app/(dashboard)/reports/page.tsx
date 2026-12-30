"use client";

import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  useGetRevenueReportQuery,
  useGetAppointmentsReportQuery,
  useGetPatientsReportQuery,
  useGetDoctorsReportQuery,
  useGetLabOrdersReportQuery,
  useGetPaymentsReportQuery,
  useGetMedicalServicesReportQuery,
} from "@/services/api/dashboardApi";
import type {
  AppointmentsReport,
  DashboardReportPeriod,
  DashboardReportQuery,
  DoctorPerformance,
  DoctorsReport,
  LabOrdersReport,
  MedicalServicesReport,
  PaymentsReport,
  PatientsReport,
  RevenueReport,
} from "@/types/dashboard";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  DataTable,
  Input,
  PageHeader,
  Select,
  Skeleton,
  StatCard,
  Tabs,
  type Column,
} from "@/components/ui";
import { DailyClosingModal } from "@/components/payments/DailyClosingModal";
import { useClinicCurrency } from "@/components/providers/ClinicCurrencyProvider";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  LuActivity,
  LuCalendar,
  LuCalendarCheck,
  LuCreditCard,
  LuDollarSign,
  LuDownload,
  LuFlaskConical,
  LuRefreshCw,
  LuStethoscope,
  LuUsers,
} from "react-icons/lu";

type ReportTab =
  | "revenue"
  | "appointments"
  | "patients"
  | "doctors"
  | "lab"
  | "payments"
  | "services";

interface ChartItem {
  label: string;
  value: number;
}

const getCairoDate = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = (type: string) =>
    parts.find((part) => part.type === type)?.value || "";
  return `${value("year")}-${value("month")}-${value("day")}`;
};

const formatDate = (date: string, language: string) => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(language.startsWith("ar") ? "ar-EG" : "en-US", {
    dateStyle: "medium",
    timeZone: "Africa/Cairo",
  }).format(parsed);
};

const formatChartDate = (date: string, language: string) => {
  const parsed = new Date(`${date}T12:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat(language.startsWith("ar") ? "ar-EG" : "en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(parsed);
};

function ReportLoadState({
  isLoading,
  isError,
  onRetry,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5" aria-live="polite">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-lg border border-status-error/20 bg-status-error-bg/30 p-8 text-center"
      >
        <h2 className="text-sm font-semibold text-ink">
          {t("reports.states.errorTitle")}
        </h2>
        <p className="max-w-lg text-xs text-slate-muted">
          {t("reports.states.errorDescription")}
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<LuRefreshCw className="h-3.5 w-3.5" />}
        >
          {t("reports.states.retry")}
        </Button>
      </div>
    );
  }

  return children;
}

function DailyBarChart({
  title,
  subtitle,
  items,
  language,
  emptyMessage,
  formatValue,
}: {
  title: string;
  subtitle?: string;
  items: ChartItem[];
  language: string;
  emptyMessage: string;
  formatValue: (value: number) => string;
}) {
  const maximum = Math.max(0, ...items.map((item) => item.value));

  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <CardContent>
        {items.length === 0 ? (
          <p className="py-12 text-center text-xs text-slate-muted">
            {emptyMessage}
          </p>
        ) : (
          <div
            className="h-56 overflow-x-auto overflow-y-hidden"
            role="img"
            aria-label={title}
          >
            <div className="flex h-full w-max min-w-full items-end gap-3 border-b border-border-subtle px-1 pb-1">
              {items.map((item) => {
                const height =
                  maximum > 0 && item.value > 0
                    ? Math.max(4, (item.value / maximum) * 100)
                    : 0;
                return (
                  <div
                    key={item.label}
                    className="flex h-full w-9 shrink-0 flex-col items-center justify-end gap-2"
                    title={`${formatDate(item.label, language)}: ${formatValue(item.value)}`}
                  >
                    <span className="max-w-full truncate text-[9px] text-slate-muted">
                      {new Intl.NumberFormat(language.startsWith("ar") ? "ar-EG" : "en-US", {
                        notation: "compact",
                        maximumFractionDigits: 1,
                      }).format(item.value)}
                    </span>
                    <div className="flex h-36 w-full items-end">
                      <div
                        className="w-full rounded-t-sm bg-teal-primary/80 transition-[height]"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <time
                      className="whitespace-nowrap text-[9px] text-slate-muted"
                      dateTime={item.label}
                    >
                      {formatChartDate(item.label, language)}
                    </time>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function BreakdownChart({
  title,
  subtitle,
  items,
  emptyMessage,
  formatValue,
}: {
  title: string;
  subtitle?: string;
  items: ChartItem[];
  emptyMessage: string;
  formatValue: (value: number) => string;
}) {
  const maximum = Math.max(0, ...items.map((item) => item.value));

  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} />
      <CardContent>
        {items.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-muted">
            {emptyMessage}
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {items.map((item) => (
              <div key={item.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="min-w-0 truncate font-medium text-ink">
                    {item.label}
                  </span>
                  <span className="shrink-0 font-semibold text-slate-dark">
                    {formatValue(item.value)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-paper">
                  <div
                    className="h-full rounded-full bg-teal-primary transition-[width]"
                    style={{
                      width: `${maximum > 0 ? (item.value / maximum) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyReport({ description }: { description: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border-subtle bg-surface px-6 py-12 text-center text-xs text-slate-muted">
      {description}
    </div>
  );
}

export default function ReportsPage() {
  const { t, i18n } = useTranslation();
  const { currency } = useClinicCurrency();
  const [period, setPeriod] = useState<DashboardReportPeriod>("month");
  const [reportQuery, setReportQuery] = useState<DashboardReportQuery>({
    period: "month",
  });
  const [startDate, setStartDate] = useState(() => {
    const today = getCairoDate();
    return `${today.slice(0, 7)}-01`;
  });
  const [endDate, setEndDate] = useState(getCairoDate);
  const [rangeError, setRangeError] = useState("");
  const [activeTab, setActiveTab] = useState<ReportTab>("revenue");
  const [isDailyClosingOpen, setIsDailyClosingOpen] = useState(false);
  const language = i18n.resolvedLanguage || i18n.language || "ar";

  const revenueQuery = useGetRevenueReportQuery(reportQuery, {
    skip: activeTab !== "revenue",
  });
  const appointmentsQuery = useGetAppointmentsReportQuery(reportQuery, {
    skip: activeTab !== "appointments",
  });
  const patientsQuery = useGetPatientsReportQuery(reportQuery, {
    skip: activeTab !== "patients",
  });
  const doctorsQuery = useGetDoctorsReportQuery(reportQuery, {
    skip: activeTab !== "doctors",
  });
  const labQuery = useGetLabOrdersReportQuery(reportQuery, {
    skip: activeTab !== "lab",
  });
  const paymentsQuery = useGetPaymentsReportQuery(reportQuery, {
    skip: activeTab !== "payments",
  });
  const servicesQuery = useGetMedicalServicesReportQuery(reportQuery, {
    skip: activeTab !== "services",
  });

  const tabs = [
    { id: "revenue", label: t("reports.tabs.revenue"), icon: <LuDollarSign className="h-3.5 w-3.5" /> },
    { id: "appointments", label: t("reports.tabs.appointments"), icon: <LuCalendar className="h-3.5 w-3.5" /> },
    { id: "patients", label: t("reports.tabs.patients"), icon: <LuUsers className="h-3.5 w-3.5" /> },
    { id: "doctors", label: t("reports.tabs.doctors"), icon: <LuStethoscope className="h-3.5 w-3.5" /> },
    { id: "lab", label: t("reports.tabs.lab"), icon: <LuFlaskConical className="h-3.5 w-3.5" /> },
    { id: "payments", label: t("reports.tabs.payments"), icon: <LuCreditCard className="h-3.5 w-3.5" /> },
    { id: "services", label: t("reports.tabs.services"), icon: <LuActivity className="h-3.5 w-3.5" /> },
  ];

  const activeQuery = {
    revenue: revenueQuery,
    appointments: appointmentsQuery,
    patients: patientsQuery,
    doctors: doctorsQuery,
    lab: labQuery,
    payments: paymentsQuery,
    services: servicesQuery,
  }[activeTab];
  const hasExportRows = {
    revenue: (revenueQuery.data?.data?.dailyRevenue.length || 0) > 0,
    appointments: (appointmentsQuery.data?.data?.dailyAppointments.length || 0) > 0,
    patients: (patientsQuery.data?.data?.dailyNewPatients.length || 0) > 0,
    doctors: (doctorsQuery.data?.data?.doctorPerformance.length || 0) > 0,
    lab: (labQuery.data?.data?.topTests.length || 0) > 0,
    payments: (paymentsQuery.data?.data?.dailyPayments.length || 0) > 0,
    services: (servicesQuery.data?.data?.services.length || 0) > 0,
  }[activeTab];
  const activeRange = activeQuery.data?.data?.range;
  const rangeLabel = activeRange
    ? `${formatDate(activeRange.start, language)} – ${formatDate(activeRange.end, language)}`
    : reportQuery.period === "custom"
    ? `${formatDate(reportQuery.startDate || "", language)} – ${formatDate(reportQuery.endDate || "", language)}`
    : t(`reports.period.${reportQuery.period || "month"}`);

  const handleApplyFilters = (event: React.FormEvent) => {
    event.preventDefault();
    setRangeError("");
    if (period === "custom") {
      if (!startDate || !endDate || startDate > endDate) {
        setRangeError(t("reports.filters.invalidRange"));
        return;
      }
      setReportQuery({ period, startDate, endDate });
      return;
    }
    setReportQuery({ period });
  };

  const handleExport = () => {
    let headers: string[] = [];
    let rows: Array<Array<string | number>> = [];

    switch (activeTab) {
      case "revenue": {
        headers = [t("reports.date"), t("reports.revenue.dailyCollectedAmount")];
        rows = (revenueQuery.data?.data?.dailyRevenue || []).map((item) => [
          item.date,
          item.revenue,
        ]);
        break;
      }
      case "appointments": {
        headers = [t("reports.date"), t("reports.appointments.totalEncounters")];
        rows = (appointmentsQuery.data?.data?.dailyAppointments || []).map((item) => [
          item.date,
          item.total,
        ]);
        break;
      }
      case "patients": {
        headers = [t("reports.date"), t("reports.patients.newRegistered")];
        rows = (patientsQuery.data?.data?.dailyNewPatients || []).map((item) => [
          item.date,
          item.count,
        ]);
        break;
      }
      case "doctors": {
        headers = [
          t("reports.doctors.name"),
          t("reports.doctors.specialization"),
          t("reports.doctors.appointments"),
          t("reports.doctors.visitsConducted"),
          t("reports.doctors.revenueYield"),
        ];
        rows = (doctorsQuery.data?.data?.doctorPerformance || []).map((item) => [
          item.doctorName,
          item.specialization,
          item.appointmentCount,
          item.visitCount,
          item.revenueGenerated,
        ]);
        break;
      }
      case "lab": {
        headers = [t("reports.lab.topTests"), t("reports.lab.orderCount", { count: 1 })];
        rows = (labQuery.data?.data?.topTests || []).map((item) => [
          item.name,
          item.count,
        ]);
        break;
      }
      case "payments": {
        headers = [
          t("reports.date"),
          t("reports.payments.totalCollected"),
          t("reports.payments.transactions"),
          t("reports.payments.reversed"),
        ];
        rows = (paymentsQuery.data?.data?.dailyPayments || []).map((item) => [
          item.date,
          item.amount,
          item.count,
          item.reversalCount,
        ]);
        break;
      }
      case "services": {
        headers = [
          t("reports.services.name"),
          t("reports.services.performedCount"),
          t("reports.services.grossRevenue"),
        ];
        rows = (servicesQuery.data?.data?.services || []).map((item) => [
          item.serviceName,
          item.quantity,
          item.revenue,
        ]);
        break;
      }
    }

    if (rows.length === 0) return;
    const csvCell = (value: string | number) => {
      const text = String(value);
      const safeText = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
      return `"${safeText.replace(/"/g, '""')}"`;
    };
    const csv = `\uFEFF${[headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n")}`;
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `aura-clinic-${activeTab}-${period}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const formatCount = (value: number) =>
    new Intl.NumberFormat(language.startsWith("ar") ? "ar-EG" : "en-US").format(value);
  const formatMoney = (value: number | null | undefined) =>
    formatCurrency(value, currency);
  const formatRate = (value: number) =>
    new Intl.NumberFormat(language.startsWith("ar") ? "ar-EG" : "en-US", {
      style: "percent",
      maximumFractionDigits: 1,
    }).format(value);
  const statusLabel = (status: string) =>
    t(`reports.status.${status}`, {
      defaultValue: status.replace(/[_-]/g, " "),
    });

  const renderActiveReport = () => {
    switch (activeTab) {
      case "revenue":
        return (
          <RevenueReportView
            report={revenueQuery.data?.data}
            language={language}
            formatMoney={formatMoney}
            emptyMessage={t("reports.states.emptyChart")}
          />
        );
      case "appointments":
        return (
          <AppointmentsReportView
            report={appointmentsQuery.data?.data}
            language={language}
            formatCount={formatCount}
            formatRate={formatRate}
            emptyMessage={t("reports.states.emptyChart")}
            statusLabel={statusLabel}
          />
        );
      case "patients":
        return (
          <PatientsReportView
            report={patientsQuery.data?.data}
            language={language}
            formatCount={formatCount}
            emptyMessage={t("reports.states.emptyChart")}
          />
        );
      case "doctors":
        return (
          <DoctorsReportView
            report={doctorsQuery.data?.data}
            language={language}
            formatCount={formatCount}
            formatMoney={formatMoney}
            emptyMessage={t("reports.states.empty")}
          />
        );
      case "lab":
        return (
          <LabReportView
            report={labQuery.data?.data}
            language={language}
            formatCount={formatCount}
            emptyMessage={t("reports.states.emptyChart")}
            statusLabel={statusLabel}
          />
        );
      case "payments":
        return (
          <PaymentsReportView
            report={paymentsQuery.data?.data}
            language={language}
            formatCount={formatCount}
            formatMoney={formatMoney}
            emptyMessage={t("reports.states.emptyChart")}
            onDailyClosing={() => setIsDailyClosingOpen(true)}
          />
        );
      case "services":
        return (
          <ServicesReportView
            report={servicesQuery.data?.data}
            language={language}
            formatCount={formatCount}
            formatMoney={formatMoney}
            emptyMessage={t("reports.states.emptyChart")}
          />
        );
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("reports.title")}
        subtitle={t("reports.subtitle")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void activeQuery.refetch()}
              disabled={activeQuery.isFetching}
              leftIcon={<LuRefreshCw className={`h-3.5 w-3.5 ${activeQuery.isFetching ? "animate-spin" : ""}`} />}
            >
              {t("reports.filters.refresh")}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExport}
              disabled={!activeQuery.data || !hasExportRows || activeQuery.isFetching}
              leftIcon={<LuDownload className="h-3.5 w-3.5" />}
            >
              {t("reports.filters.export")}
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4">
          <form
            onSubmit={handleApplyFilters}
            className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(190px,1fr)_minmax(170px,1fr)_minmax(170px,1fr)_auto]"
          >
            <Select
              label={t("reports.filters.range")}
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value as DashboardReportPeriod)
              }
              options={[
                { value: "today", label: t("reports.period.today") },
                { value: "week", label: t("reports.period.week") },
                { value: "month", label: t("reports.period.month") },
                { value: "year", label: t("reports.period.year") },
                { value: "custom", label: t("reports.period.custom") },
              ]}
            />
            {period === "custom" ? (
              <>
                <Input
                  type="date"
                  label={t("reports.filters.startDate")}
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) => setStartDate(event.target.value)}
                  required
                />
                <Input
                  type="date"
                  label={t("reports.filters.endDate")}
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                  required
                />
              </>
            ) : (
              <div className="hidden lg:block" />
            )}
            <Button type="submit" variant="primary" size="sm">
              {t("reports.filters.apply")}
            </Button>
          </form>
          {rangeError && (
            <p role="alert" className="text-xs font-medium text-status-error">
              {rangeError}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs">
            <span className="text-slate-muted">{t("reports.filters.range")}</span>
            <span className="font-semibold text-ink" aria-live="polite">
              {rangeLabel}
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="overflow-x-auto pb-1">
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={(tab) => setActiveTab(tab as ReportTab)}
          className="min-w-max"
        />
      </div>

      <ReportLoadState
        isLoading={activeQuery.isLoading}
        isError={activeQuery.isError && !activeQuery.data}
        onRetry={() => void activeQuery.refetch()}
      >
        {activeQuery.data ? (
          renderActiveReport()
        ) : (
          <EmptyReport description={t("reports.states.empty")} />
        )}
      </ReportLoadState>

      <DailyClosingModal
        isOpen={isDailyClosingOpen}
        onClose={() => setIsDailyClosingOpen(false)}
      />
    </div>
  );
}

function RevenueReportView({
  report,
  language,
  formatMoney,
  emptyMessage,
}: {
  report?: RevenueReport;
  language: string;
  formatMoney: (value: number | null | undefined) => string;
  emptyMessage: string;
}) {
  const { t } = useTranslation();
  if (!report) return null;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title={t("reports.revenue.totalCollectedRevenue")}
          value={formatMoney(report.totalRevenue)}
          description={t("reports.revenue.collectedDescription")}
          icon={<LuDollarSign className="h-5 w-5" />}
          variant="teal"
        />
        <StatCard
          title={t("reports.revenue.totalInvoicedValue")}
          value={formatMoney(report.totalInvoiced)}
          description={t("reports.revenue.invoicedDescription")}
          icon={<LuActivity className="h-5 w-5" />}
        />
        <StatCard
          title={t("reports.revenue.outstandingReceivables")}
          value={formatMoney(report.totalOutstanding)}
          description={t("reports.revenue.currentReceivablesNote")}
          icon={<LuCreditCard className="h-5 w-5" />}
          variant="warning"
        />
      </div>
      <DailyBarChart
        title={t("reports.revenue.trendTitle")}
        subtitle={t("reports.revenue.dailySubtitle")}
        items={report.dailyRevenue.map((item) => ({
          label: item.date,
          value: item.revenue,
        }))}
        language={language}
        emptyMessage={emptyMessage}
        formatValue={formatMoney}
      />
    </div>
  );
}

function AppointmentsReportView({
  report,
  language,
  formatCount,
  formatRate,
  emptyMessage,
  statusLabel,
}: {
  report?: AppointmentsReport;
  language: string;
  formatCount: (value: number) => string;
  formatRate: (value: number) => string;
  emptyMessage: string;
  statusLabel: (status: string) => string;
}) {
  const { t } = useTranslation();
  if (!report) return null;
  const statuses = [
    "scheduled",
    "confirmed",
    "checked_in",
    "in_progress",
    "completed",
    "cancelled",
    "no-show",
  ];
  const completed = report.byStatus.completed || 0;
  const completionRate = report.totalAppointments
    ? completed / report.totalAppointments
    : 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("reports.appointments.totalEncounters")}
          value={formatCount(report.totalAppointments)}
          description={t("reports.appointments.totalEncountersDescription")}
          icon={<LuCalendar className="h-5 w-5" />}
          variant="teal"
        />
        <StatCard
          title={t("reports.appointments.completed")}
          value={formatCount(completed)}
          description={t("reports.appointments.completedDescription")}
          icon={<LuCalendarCheck className="h-5 w-5" />}
          variant="success"
        />
        <StatCard
          title={t("reports.appointments.scheduledConfirmed")}
          value={formatCount(
            (report.byStatus.scheduled || 0) + (report.byStatus.confirmed || 0)
          )}
          description={t("reports.appointments.scheduledDescription")}
          icon={<LuCalendar className="h-5 w-5" />}
        />
        <StatCard
          title={t("reports.appointments.completionRate")}
          value={formatRate(completionRate)}
          description={t("reports.appointments.completedDescription")}
          icon={<LuActivity className="h-5 w-5" />}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <BreakdownChart
          title={t("reports.appointments.volumeByStatus")}
          subtitle={t("reports.appointments.volumeSubtitle")}
          items={statuses.map((status) => ({
            label: statusLabel(status),
            value: report.byStatus[status === "checked_in" ? "checkedIn" : status === "in_progress" ? "inProgress" : status === "no-show" ? "noShow" : status] || 0,
          }))}
          emptyMessage={emptyMessage}
          formatValue={formatCount}
        />
        <DailyBarChart
          title={t("reports.appointments.dailyTitle")}
          items={report.dailyAppointments.map((item) => ({
            label: item.date,
            value: item.total,
          }))}
          language={language}
          emptyMessage={emptyMessage}
          formatValue={formatCount}
        />
      </div>
    </div>
  );
}

function PatientsReportView({
  report,
  language,
  formatCount,
  emptyMessage,
}: {
  report?: PatientsReport;
  language: string;
  formatCount: (value: number) => string;
  emptyMessage: string;
}) {
  const { t } = useTranslation();
  if (!report) return null;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("reports.patients.newRegistered")}
          value={formatCount(report.periodStats.newPatients)}
          description={t("reports.patients.newRegisteredDescription")}
          icon={<LuUsers className="h-5 w-5" />}
          variant="teal"
        />
        <StatCard
          title={t("reports.patients.totalPatients")}
          value={formatCount(report.current.totalPatients)}
          description={t("reports.patients.activeFilesDescription")}
          icon={<LuUsers className="h-5 w-5" />}
        />
        <StatCard
          title={t("reports.patients.activeFiles")}
          value={formatCount(report.current.activePatients)}
          description={t("reports.patients.activeFilesDescription")}
          icon={<LuUsers className="h-5 w-5" />}
          variant="success"
        />
        <StatCard
          title={t("reports.patients.inactiveRecords")}
          value={formatCount(report.current.inactivePatients)}
          description={t("reports.patients.inactiveRecordsDescription")}
          icon={<LuUsers className="h-5 w-5" />}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <BreakdownChart
          title={t("reports.patients.genderDistribution")}
          subtitle={t("reports.patients.genderSubtitle")}
          items={Object.entries(report.patientsByGender).map(([gender, count]) => ({
            label: t(`reports.genders.${gender}`, { defaultValue: gender }),
            value: count,
          }))}
          emptyMessage={emptyMessage}
          formatValue={formatCount}
        />
        <BreakdownChart
          title={t("reports.patients.ageDemographics")}
          subtitle={t("reports.patients.ageSubtitle")}
          items={Object.entries(report.patientsByAgeGroup).map(([age, count]) => ({
            label: age,
            value: count,
          }))}
          emptyMessage={emptyMessage}
          formatValue={formatCount}
        />
      </div>
      <DailyBarChart
        title={t("reports.patients.dailyTitle")}
        items={report.dailyNewPatients.map((item) => ({
          label: item.date,
          value: item.count,
        }))}
        language={language}
        emptyMessage={emptyMessage}
        formatValue={formatCount}
      />
    </div>
  );
}

function DoctorsReportView({
  report,
  language,
  formatCount,
  formatMoney,
  emptyMessage,
}: {
  report?: DoctorsReport;
  language: string;
  formatCount: (value: number) => string;
  formatMoney: (value: number | null | undefined) => string;
  emptyMessage: string;
}) {
  const { t } = useTranslation();
  if (!report) return null;
  const columns: Column<DoctorPerformance & { id: string }>[] = [
    { key: "doctorName", header: t("reports.doctors.name") },
    { key: "specialization", header: t("reports.doctors.specialization") },
    {
      key: "appointmentCount",
      header: t("reports.doctors.appointments"),
      align: "right",
      render: (item) => formatCount(item.appointmentCount),
    },
    {
      key: "visitCount",
      header: t("reports.doctors.visitsConducted"),
      align: "right",
      render: (item) => formatCount(item.visitCount),
    },
    {
      key: "revenueGenerated",
      header: t("reports.doctors.revenueYield"),
      align: "right",
      render: (item) => formatMoney(item.revenueGenerated),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("reports.doctors.totalStaff")}
          value={formatCount(report.current.totalDoctors)}
          description={t("reports.doctors.totalStaffDescription")}
          icon={<LuStethoscope className="h-5 w-5" />}
          variant="teal"
        />
        <StatCard
          title={t("reports.doctors.activePractitioners")}
          value={formatCount(report.current.activeDoctors)}
          description={t("reports.doctors.activePractitionersDescription")}
          icon={<LuStethoscope className="h-5 w-5" />}
          variant="success"
        />
        <StatCard
          title={t("reports.doctors.newThisPeriod")}
          value={formatCount(report.periodStats.newDoctors)}
          description={t("reports.doctors.newThisPeriod")}
          icon={<LuUsers className="h-5 w-5" />}
        />
        <StatCard
          title={t("reports.doctors.averageFee")}
          value={formatMoney(report.current.averageConsultationFee)}
          description={t("reports.doctorProfile.consultationFee", {
            defaultValue: "Average current consultation fee",
          })}
          icon={<LuDollarSign className="h-5 w-5" />}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <BreakdownChart
          title={t("reports.doctors.specializationMix")}
          items={report.periodStats.specializations.map((item) => ({
            label: item.specialization || t("common.unknown", { defaultValue: "Unknown" }),
            value: item.count,
          }))}
          emptyMessage={emptyMessage}
          formatValue={formatCount}
        />
        <DailyBarChart
          title={t("reports.doctors.registrationsTrend")}
          items={report.dailyNewDoctors.map((item) => ({
            label: item.date,
            value: item.count,
          }))}
          language={language}
          emptyMessage={emptyMessage}
          formatValue={formatCount}
        />
      </div>
      <Card>
        <CardHeader
          title={t("reports.doctors.productivityTitle")}
          subtitle={t("reports.doctors.productivitySubtitle")}
        />
        <CardContent>
          <DataTable
            columns={columns}
            data={report.doctorPerformance.map((item) => ({
              ...item,
              id: item.doctorId,
            }))}
            emptyTitle={t("reports.doctors.empty")}
            emptyDescription={emptyMessage}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function LabReportView({
  report,
  language,
  formatCount,
  emptyMessage,
  statusLabel,
}: {
  report?: LabOrdersReport;
  language: string;
  formatCount: (value: number) => string;
  emptyMessage: string;
  statusLabel: (status: string) => string;
}) {
  const { t } = useTranslation();
  if (!report) return null;
  const statusItems = Object.entries(report.byStatus).map(([status, count]) => ({
    label: statusLabel(status),
    value: count,
  }));
  const priorityItems = Object.entries(report.byPriority).map(([priority, count]) => ({
    label: statusLabel(priority),
    value: count,
  }));
  const testColumns: Column<{ id: string; name: string; count: number }>[] = [
    { key: "name", header: t("reports.lab.topTests") },
    {
      key: "count",
      header: t("reports.lab.orderCount", { count: 1 }),
      align: "right",
      render: (item) => formatCount(item.count),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title={t("reports.lab.totalRequisitions")}
          value={formatCount(report.totalOrders)}
          description={t("reports.lab.totalRequisitionsDescription")}
          icon={<LuFlaskConical className="h-5 w-5" />}
          variant="teal"
        />
        <StatCard
          title={t("reports.lab.urgentOrders")}
          value={formatCount(report.byPriority.urgent || 0)}
          description={t("reports.lab.urgentOrdersDescription")}
          icon={<LuActivity className="h-5 w-5" />}
          variant="warning"
        />
        <StatCard
          title={t("reports.lab.routineOrders")}
          value={formatCount(report.byPriority.routine || 0)}
          description={t("reports.lab.routineOrdersDescription")}
          icon={<LuFlaskConical className="h-5 w-5" />}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <BreakdownChart
          title={t("reports.lab.byStatus")}
          items={statusItems}
          emptyMessage={emptyMessage}
          formatValue={formatCount}
        />
        <BreakdownChart
          title={t("reports.lab.byPriority")}
          items={priorityItems}
          emptyMessage={emptyMessage}
          formatValue={formatCount}
        />
      </div>
      <DailyBarChart
        title={t("reports.lab.dailyTitle")}
        items={report.dailyOrders.map((item) => ({
          label: item.date,
          value: item.total,
        }))}
        language={language}
        emptyMessage={emptyMessage}
        formatValue={formatCount}
      />
      <Card>
        <CardHeader
          title={t("reports.lab.topTests")}
          subtitle={t("reports.lab.topTestsSubtitle")}
        />
        <CardContent>
          <DataTable
            columns={testColumns}
            data={report.topTests.map((item) => ({
              ...item,
              id: item.name,
            }))}
            emptyTitle={t("reports.lab.empty")}
            emptyDescription={emptyMessage}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function PaymentsReportView({
  report,
  language,
  formatCount,
  formatMoney,
  emptyMessage,
  onDailyClosing,
}: {
  report?: PaymentsReport;
  language: string;
  formatCount: (value: number) => string;
  formatMoney: (value: number | null | undefined) => string;
  emptyMessage: string;
  onDailyClosing: () => void;
}) {
  const { t } = useTranslation();
  if (!report) return null;
  const methodItems = Object.entries(report.byMethod).map(([method, amount]) => ({
    label: t(`payments.methods.${method}`, { defaultValue: method.replace(/_/g, " ") }),
    value: amount,
  }));

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("reports.payments.totalCollected")}
          value={formatMoney(report.payments.totalCollected)}
          description={t("reports.payments.totalCollectedDescription")}
          icon={<LuDollarSign className="h-5 w-5" />}
          variant="teal"
        />
        <StatCard
          title={t("reports.payments.grossCollected")}
          value={formatMoney(report.payments.grossCollected)}
          description={t("reports.payments.collectionsSubtitle")}
          icon={<LuCreditCard className="h-5 w-5" />}
        />
        <StatCard
          title={t("reports.payments.totalReversed")}
          value={formatMoney(report.payments.totalReversed)}
          description={t("reports.payments.reversed")}
          icon={<LuActivity className="h-5 w-5" />}
          variant="warning"
        />
        <StatCard
          title={t("reports.payments.transactions")}
          value={formatCount(report.payments.paymentCount)}
          description={`${t("reports.payments.averagePayment")}: ${formatMoney(report.payments.averagePayment)}`}
          icon={<LuCreditCard className="h-5 w-5" />}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <BreakdownChart
          title={t("reports.payments.collectionsByMethod")}
          subtitle={t("reports.payments.collectionsSubtitle")}
          items={methodItems}
          emptyMessage={emptyMessage}
          formatValue={formatMoney}
        />
        <DailyBarChart
          title={t("reports.payments.dailyTitle")}
          items={report.dailyPayments.map((item) => ({
            label: item.date,
            value: item.amount,
          }))}
          language={language}
          emptyMessage={emptyMessage}
          formatValue={formatMoney}
        />
      </div>
      <Card>
        <CardHeader
          title={t("reports.payments.invoicesInPeriod")}
          subtitle={t("reports.payments.invoicedInPeriod")}
          action={
            <Button variant="outline" size="sm" onClick={onDailyClosing}>
              {t("invoices.payment.dailyClosing")}
            </Button>
          }
        />
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title={t("reports.payments.invoicesInPeriod")}
              value={formatCount(report.invoices.invoiceCount)}
              icon={<LuCalendar className="h-5 w-5" />}
            />
            <StatCard
              title={t("reports.payments.invoicedInPeriod")}
              value={formatMoney(report.invoices.totalInvoiced)}
              icon={<LuDollarSign className="h-5 w-5" />}
            />
            <StatCard
              title={t("reports.payments.outstandingInPeriod")}
              value={formatMoney(report.invoices.totalOutstanding)}
              icon={<LuCreditCard className="h-5 w-5" />}
              variant="warning"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ServicesReportView({
  report,
  language,
  formatCount,
  formatMoney,
  emptyMessage,
}: {
  report?: MedicalServicesReport;
  language: string;
  formatCount: (value: number) => string;
  formatMoney: (value: number | null | undefined) => string;
  emptyMessage: string;
}) {
  const { t } = useTranslation();
  if (!report) return null;
  const serviceColumns: Column<MedicalServicesReport["services"][number] & { id: string }>[] = [
    { key: "serviceName", header: t("reports.services.name") },
    {
      key: "quantity",
      header: t("reports.services.performedCount"),
      align: "right",
      render: (item) => formatCount(item.quantity),
    },
    {
      key: "operations",
      header: t("reports.services.operations"),
      align: "right",
      render: (item) => formatCount(item.operations),
    },
    {
      key: "revenue",
      header: t("reports.services.grossRevenue"),
      align: "right",
      render: (item) => formatMoney(item.revenue),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("reports.services.performed")}
          value={formatCount(report.summary.totalServices)}
          description={t("reports.services.performedDescription")}
          icon={<LuActivity className="h-5 w-5" />}
          variant="teal"
        />
        <StatCard
          title={t("reports.services.operations")}
          value={formatCount(report.summary.totalOperations)}
          description={t("reports.services.performedDescription")}
          icon={<LuActivity className="h-5 w-5" />}
        />
        <StatCard
          title={t("reports.services.revenueYield")}
          value={formatMoney(report.summary.totalRevenue)}
          description={t("reports.services.revenueDescription")}
          icon={<LuDollarSign className="h-5 w-5" />}
          variant="success"
        />
        <StatCard
          title={t("reports.services.averagePrice")}
          value={formatMoney(report.summary.averageServicePrice)}
          description={t("reports.services.averagePrice")}
          icon={<LuCreditCard className="h-5 w-5" />}
        />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <BreakdownChart
          title={t("reports.services.categoryBreakdown")}
          items={report.categories.map((item) => ({
            label: item.category,
            value: item.revenue,
          }))}
          emptyMessage={emptyMessage}
          formatValue={formatMoney}
        />
        <DailyBarChart
          title={t("reports.services.dailyTitle")}
          items={report.dailyServices.map((item) => ({
            label: item.date,
            value: item.revenue,
          }))}
          language={language}
          emptyMessage={emptyMessage}
          formatValue={formatMoney}
        />
      </div>
      <Card>
        <CardHeader
          title={t("reports.services.topTitle")}
          subtitle={t("reports.services.topSubtitle")}
        />
        <CardContent>
          <DataTable
            columns={serviceColumns}
            data={report.services.map((item) => ({
              ...item,
              id: item.serviceId || item.serviceCode,
            }))}
            emptyTitle={t("reports.services.empty")}
            emptyDescription={emptyMessage}
          />
        </CardContent>
      </Card>
    </div>
  );
}
