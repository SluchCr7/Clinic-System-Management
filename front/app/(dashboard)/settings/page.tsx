"use client";

import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/features/auth/authSelectors";
import { useChangePasswordMutation } from "@/services/api/authApi";
import {
  useUpdateUserMutation,
  useUpdateProfilePhotoMutation,
} from "@/services/api/userApi";
import {
  useGetAppointmentReminderSettingsQuery,
  useUpdateAppointmentReminderSettingsMutation,
} from "@/services/api/notificationApi";
import { useTheme, type Theme } from "@/components/providers/ThemeProvider";
import {
  PageHeader,
  Card,
  CardHeader,
  CardContent,
  Button,
  Input,
  Avatar,
  Badge,
  Tabs,
  Select,
  toast,
} from "@/components/ui";
import { extractApiError } from "@/services/api/baseQuery";
import DoctorScheduleSettings from "@/components/settings/DoctorScheduleSettings";
import {
  useGetMyClinicQuery,
  useUpdateMyClinicMutation,
} from "@/services/api/clinicApi";
import type {
  OwnerClinicView,
  ClinicWorkingHoursDay,
} from "@/types/clinic";
import {
  LuUser,
  LuShield,
  LuBuilding2,
  LuCircleCheck,
  LuCamera,
  LuKeyRound,
  LuPalette,
  LuSun,
  LuMoon,
  LuMonitor,
  LuCheck,
  LuSparkles,
  LuBell,
  LuCalendarClock,
} from "react-icons/lu";

function ClinicConfigurationForm({ clinic }: { clinic: OwnerClinicView }) {
  const { t } = useTranslation();
  const [updateMyClinic, { isLoading }] = useUpdateMyClinicMutation();
  const [clinicName, setClinicName] = useState(clinic.name);
  const [clinicLicense, setClinicLicense] = useState(clinic.license_number || "");
  const [slotDuration, setSlotDuration] = useState(clinic.slot_duration_minutes);
  const [clinicCurrency, setClinicCurrency] = useState(clinic.currency);
  const [taxNote, setTaxNote] = useState(clinic.tax_note || "");
  const [syncDoctorSchedule, setSyncDoctorSchedule] = useState(true);
  const [workingHours, setWorkingHours] = useState<Record<string, ClinicWorkingHoursDay>>(
    clinic.working_hours
  );

  const handleSaveClinic = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await updateMyClinic({
        name: clinicName.trim(),
        license_number: clinicLicense.trim() || null,
        slot_duration_minutes: Number(slotDuration),
        currency: clinicCurrency,
        tax_note: taxNote.trim() || null,
        syncDoctorSchedule,
        working_hours: workingHours,
      }).unwrap();
      toast.success(
        syncDoctorSchedule
          ? t(
              "settings.clinicSavedWithSync",
              "Clinic configuration saved and doctor schedule synchronized with no conflicts."
            )
          : t("settings.clinicSaved", "Clinic configuration saved.")
      );
    } catch (err) {
      const extracted = extractApiError(err);
      toast.error(
        extracted.message ||
          t("settings.clinicSaveFailed", "Failed to save clinic configuration")
      );
    }
  };

  return (
    <form onSubmit={handleSaveClinic} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label={t("settings.clinicFacilityName", "Clinic Name")} value={clinicName} onChange={(event) => setClinicName(event.target.value)} required />
        <Input label={t("settings.institutionalLicense", "License Number")} value={clinicLicense} onChange={(event) => setClinicLicense(event.target.value)} />
        <Input label={t("settings.standardSlotDuration", "Slot Duration (minutes)")} type="number" min="1" value={slotDuration} onChange={(event) => setSlotDuration(Number(event.target.value))} required />
        <Select
          label={t("settings.defaultCurrency", "Default Currency")}
          value={clinicCurrency}
          onChange={(event) => setClinicCurrency(event.target.value)}
          options={[
            { value: "USD", label: "USD" },
            { value: "EGP", label: t("settings.currencies.EGP", "Egyptian Pound (EGP)") },
            { value: "EUR", label: "EUR" },
            { value: "SAR", label: "SAR" },
            { value: "AED", label: "AED" },
            { value: "GBP", label: "GBP" },
          ]}
        />
      </div>

      <Input label={t("settings.taxNote", "Tax Note")} value={taxNote} onChange={(event) => setTaxNote(event.target.value)} />

      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold text-ink">{t("settings.operationalHours", "Operational Hours")}</span>
        {["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].map((day) => {
          const dayHours = workingHours[day] || { open: null, close: null, closed: false, emergency: false };
          const updateDay = (patch: Partial<ClinicWorkingHoursDay>) =>
            setWorkingHours((current) => ({
              ...current,
              [day]: { ...dayHours, ...patch },
            }));
          return (
            <div key={day} className="grid grid-cols-2 sm:grid-cols-[120px_1fr_1fr_90px_90px] items-end gap-2">
              <span className="text-xs font-medium text-ink capitalize py-2">{day}</span>
              <Input label="Open" type="time" value={dayHours.open || ""} disabled={dayHours.closed || dayHours.emergency} onChange={(event) => updateDay({ open: event.target.value || null })} />
              <Input label="Close" type="time" value={dayHours.close || ""} disabled={dayHours.closed || dayHours.emergency} onChange={(event) => updateDay({ close: event.target.value || null })} />
              <label className="flex items-center gap-2 text-xs text-slate-muted pb-2">
                <input type="checkbox" checked={dayHours.closed} onChange={(event) => updateDay({ closed: event.target.checked })} />
                Closed
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-muted pb-2">
                <input type="checkbox" checked={dayHours.emergency} onChange={(event) => updateDay({ emergency: event.target.checked })} />
                Emergency
              </label>
            </div>
          );
        })}
      </div>

      {/* Doctor Schedule Auto-Sync Option */}
      <div className="flex items-start gap-3 rounded-xl border border-teal-primary/20 bg-teal-primary/5 p-3.5">
        <input
          type="checkbox"
          id="syncDoctorSchedule"
          checked={syncDoctorSchedule}
          onChange={(e) => setSyncDoctorSchedule(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-border-medium text-teal-primary focus:ring-teal-primary"
        />
        <div className="flex flex-col">
          <label htmlFor="syncDoctorSchedule" className="text-xs font-semibold text-ink cursor-pointer">
            {t(
              "settings.syncDoctorScheduleTitle",
              "Automatically sync doctor schedule with clinic operational hours"
            )}
          </label>
          <span className="text-[11px] text-slate-muted mt-0.5">
            {t(
              "settings.syncDoctorScheduleDesc",
              "Safely aligns your personal availability with the clinic's operating days and hours, eliminating schedule conflicts and preventing patient booking on closed days."
            )}
          </span>
        </div>
      </div>

      <div className="flex justify-end border-t border-border-subtle pt-4">
        <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
          {t("settings.saveClinic", "Save Clinic")}
        </Button>
      </div>
    </form>
  );
}

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const currentUser = useAppSelector(selectCurrentUser);
  const [activeTab, setActiveTab] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (
        tabParam &&
        ["profile", "security", "clinic", "appearance"].includes(tabParam)
      ) {
        return tabParam;
      }
      if (tabParam === "schedule" && currentUser?.role === "doctor") {
        return tabParam;
      }
    }
    return "profile";
  });

  // Profile Form State
  const [firstName, setFirstName] = useState(currentUser?.firstName || "");
  const [lastName, setLastName] = useState(currentUser?.lastName || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const isAdmin = currentUser?.role === "admin";
  const canQueryClinic =
    currentUser?.role === "doctor";
  const {
    data: clinicResponse,
    isLoading: isClinicLoading,
    isError: isClinicError,
    refetch: refetchClinic,
  } = useGetMyClinicQuery(undefined, { skip: !canQueryClinic });
  const clinicData =
    clinicResponse?.data &&
    "license_number" in clinicResponse.data
      ? (clinicResponse.data as OwnerClinicView)
      : null;
  const isOwnerDoctor = Boolean(clinicData);
  const {
    data: reminderSettingsResponse,
    isLoading: isLoadingReminderSettings,
    isError: isReminderSettingsError,
    refetch: refetchReminderSettings,
  } = useGetAppointmentReminderSettingsQuery(undefined, {
    skip: !isAdmin,
  });
  const [
    updateReminderSettings,
    { isLoading: isSavingReminderSettings },
  ] = useUpdateAppointmentReminderSettingsMutation();
  const [reminderSettingsDraft, setReminderSettingsDraft] = useState<{
    enabled: boolean;
    minutesBefore: number;
  } | null>(null);
  const remindersEnabled =
    reminderSettingsDraft?.enabled ??
    reminderSettingsResponse?.data.enabled ??
    true;
  const reminderMinutesBefore =
    reminderSettingsDraft?.minutesBefore ??
    reminderSettingsResponse?.data.minutesBefore ??
    120;
  const reminderTimingOptions: Array<{ minutes: number; label: string }> = [
    { minutes: 1, label: "1 minute" },
    { minutes: 5, label: "5 minutes" },
    { minutes: 15, label: "15 minutes" },
    { minutes: 30, label: "30 minutes" },
    { minutes: 60, label: "1 hour" },
    { minutes: 120, label: "2 hours" },
    { minutes: 360, label: "6 hours" },
    { minutes: 720, label: "12 hours" },
    { minutes: 1440, label: "24 hours" },
  ];

  // Mutations
  const [updateUser, { isLoading: isUpdatingProfile }] = useUpdateUserMutation();
  const [updateProfilePhoto, { isLoading: isUploadingPhoto }] = useUpdateProfilePhotoMutation();
  const [changePassword, { isLoading: isChangingPassword }] = useChangePasswordMutation();

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      await updateUser({
        id: currentUser._id,
        data: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
        },
      }).unwrap();

      toast.success(t("settings.messages.profileUpdated", "Profile updated successfully"));
    } catch (err) {
      const extracted = extractApiError(err);
      toast.error(extracted.message || t("settings.messages.profileUpdateFailed", "Failed to update profile"));
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profilePhoto", file);

    try {
      await updateProfilePhoto(formData).unwrap();
      toast.success(t("settings.messages.photoUpdated", "Photo updated successfully"));
    } catch (err) {
      const extracted = extractApiError(err);
      toast.error(extracted.message || t("settings.messages.photoUpdateFailed", "Failed to update photo"));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword) {
      toast.error(t("settings.messages.providePasswords", "Please provide passwords"));
      return;
    }

    if (newPassword.length < 6) {
      toast.error(t("settings.messages.passwordLength", "Password must be at least 6 characters"));
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(t("settings.messages.passwordMismatch", "Passwords do not match"));
      return;
    }

    try {
      await changePassword({
        currentPassword,
        newPassword,
      }).unwrap();

      toast.success(t("settings.messages.passwordChanged", "Password changed successfully"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const extracted = extractApiError(err);
      toast.error(extracted.message || t("settings.messages.passwordChangeFailed", "Failed to change password"));
    }
  };

  const handleSaveReminderSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateReminderSettings({
        enabled: remindersEnabled,
        minutesBefore: reminderMinutesBefore,
      }).unwrap();
      toast.success(
        t("settings.reminders.saved", "Appointment reminder settings saved")
      );
    } catch (err) {
      const extracted = extractApiError(err);
      toast.error(
        extracted.message ||
          t("settings.reminders.saveFailed", "Could not save reminder settings")
      );
    }
  };

  const tabs = [
    { id: "profile", label: t("settings.profileTab", "Profile"), icon: <LuUser className="w-4 h-4" /> },
    { id: "security", label: t("settings.securityTab", "Security"), icon: <LuShield className="w-4 h-4" /> },
    { id: "appearance", label: t("settings.appearanceTab", "Appearance"), icon: <LuPalette className="w-4 h-4" /> },
    ...(isOwnerDoctor
      ? [{ id: "clinic", label: t("settings.clinicTab", "Clinic"), icon: <LuBuilding2 className="w-4 h-4" /> }]
      : []),
    ...(currentUser?.role === "doctor"
      ? [
          {
            id: "schedule",
            label: t("settings.scheduleTab", "My schedule"),
            icon: <LuCalendarClock className="w-4 h-4" />,
          },
        ]
      : []),
  ];

  const themeCards: Array<{
    id: Theme;
    title: string;
    description: string;
    icon: React.ReactNode;
    previewBg: string;
    previewSurface: string;
    previewBorder: string;
    previewText: string;
  }> = [
    {
      id: "light",
      title: t("theme.light", "Light"),
      description: t("theme.lightDesc", "Clean, high-readability daylight clinical workspace"),
      icon: <LuSun className="w-5 h-5 text-amber-500" />,
      previewBg: "#F8FAFC",
      previewSurface: "#FFFFFF",
      previewBorder: "#E2E8F0",
      previewText: "#0F172A",
    },
    {
      id: "dark",
      title: t("theme.dark", "Dark"),
      description: t("theme.darkDesc", "Layered dark slate palette for low-light clinical environments"),
      icon: <LuMoon className="w-5 h-5 text-teal-primary" />,
      previewBg: "#0B1120",
      previewSurface: "#111827",
      previewBorder: "#273449",
      previewText: "#F8FAFC",
    },
    {
      id: "system",
      title: t("theme.system", "System"),
      description: t("theme.systemDesc", "Automatically synchronizes with your device operating system"),
      icon: <LuMonitor className="w-5 h-5 text-slate-muted" />,
      previewBg: "#172033",
      previewSurface: "#111827",
      previewBorder: "#334155",
      previewText: "#CBD5E1",
    },
  ];

  const languageOptions = [
    { value: "ar", label: "العربية (RTL)" },
    { value: "en", label: "English (LTR)" },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <PageHeader
        title={t("settings.title", "Settings & Preferences")}
        subtitle={t("settings.subtitle", "Manage your account, visual appearance, and clinic configuration")}
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === "schedule" && currentUser?.role === "doctor" && (
        <DoctorScheduleSettings />
      )}

      {/* Tab: Appearance & Theme */}
      {activeTab === "appearance" && (
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader
              title={t("theme.appearance", "Visual Appearance")}
              subtitle={t("theme.appearanceSubtitle", "Customize light, dark mode and platform display preferences")}
            />
            <CardContent>
              <div className="flex flex-col gap-6">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-muted mb-3 block">
                    {t("theme.label", "Visual Theme")}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {themeCards.map((item) => {
                      const isSelected = theme === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTheme(item.id)}
                          className={`flex flex-col text-left p-4 rounded-xl border transition-all text-xs focus:outline-none relative ${
                            isSelected
                              ? "border-teal-primary bg-mint/15 shadow-subtle ring-2 ring-teal-primary/20"
                              : "border-border-subtle bg-surface hover:border-border-medium hover:bg-paper/40"
                          }`}
                        >
                          {/* Mini visual mockup preview */}
                          <div
                            className="w-full h-20 rounded-lg p-2 flex flex-col justify-between mb-3 border shadow-xs"
                            style={{
                              backgroundColor: item.previewBg,
                              borderColor: item.previewBorder,
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div
                                className="h-2 w-12 rounded-sm"
                                style={{ backgroundColor: item.previewBorder }}
                              />
                              <div className="h-2 w-4 rounded-sm bg-teal-primary" />
                            </div>
                            <div
                              className="h-9 rounded p-1.5 border flex items-center justify-between"
                              style={{
                                backgroundColor: item.previewSurface,
                                borderColor: item.previewBorder,
                              }}
                            >
                              <div
                                className="h-2 w-16 rounded-xs"
                                style={{ backgroundColor: item.previewText, opacity: 0.8 }}
                              />
                              <div className="h-3 w-3 rounded-full bg-teal-primary" />
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              {item.icon}
                              <span className="font-bold text-ink text-sm">
                                {item.title}
                              </span>
                            </div>
                            {isSelected && (
                              <span className="flex items-center gap-1 text-[11px] font-semibold text-teal-dark">
                                <LuCheck className="w-3.5 h-3.5 text-teal-primary" />
                                {t("theme.active", "Active")}
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] text-slate-muted leading-relaxed">
                            {item.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Palette Information */}
                <div className="pt-5 border-t border-border-subtle">
                  <div className="flex items-center gap-2 mb-2">
                    <LuSparkles className="w-4 h-4 text-teal-primary" />
                    <span className="text-xs font-semibold text-ink">
                      {t("theme.colorScheme", "Clinical Precision Design System")}
                    </span>
                  </div>
                  <p className="text-xs text-slate-muted mb-3 leading-relaxed">
                    {t(
                      "theme.colorSchemeDesc",
                      "Medical-grade teal accent with layered slate backgrounds and WCAG compliant contrast ratios."
                    )}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant="teal" dot size="sm">
                      Brand Teal (#14B8A6 / #2DD4BF)
                    </Badge>
                    <Badge variant="success" dot size="sm">
                      Success
                    </Badge>
                    <Badge variant="warning" dot size="sm">
                      Warning
                    </Badge>
                    <Badge variant="error" dot size="sm">
                      Error
                    </Badge>
                    <Badge variant="info" dot size="sm">
                      Info
                    </Badge>
                  </div>
                </div>

                {/* Language Switcher */}
                <div className="pt-5 border-t border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-semibold text-ink">
                      {t("theme.language", "Platform Language & Direction")}
                    </h4>
                    <p className="text-xs text-slate-muted mt-0.5">
                      {t(
                        "theme.languageDesc",
                        "Switch interface language and layout direction (Arabic RTL / English LTR)"
                      )}
                    </p>
                  </div>
                  <div className="w-48 shrink-0">
                    <Select
                      value={i18n.language}
                      onChange={(e) => i18n.changeLanguage(e.target.value)}
                      options={languageOptions}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab: Profile */}
      {activeTab === "profile" && (
        <div className="flex flex-col gap-5">
          {/* Avatar and Identity Overview */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="relative group">
                  <Avatar
                    name={currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "User"}
                    src={currentUser?.profilePhoto?.url}
                    size="lg"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="absolute inset-0 bg-overlay/80 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <LuCamera className="w-5 h-5" />
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                      disabled={isUploadingPhoto}
                    />
                  </label>
                </div>

                <div className="flex flex-col text-center sm:text-left gap-1">
                  <h3 className="font-bold text-base text-ink">
                    {currentUser?.firstName} {currentUser?.lastName}
                  </h3>
                  <p className="text-xs text-slate-muted">{currentUser?.email}</p>
                  <div className="mt-1 flex items-center justify-center sm:justify-start gap-2">
                    <Badge variant="teal" size="sm" className="capitalize font-semibold">
                      {currentUser?.role}
                    </Badge>
                    <Badge variant="success" size="sm" dot>
                      {t("settings.activeAccount", "Active Account")}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Edit Information Form */}
          <Card>
            <CardHeader
              title={t("settings.profileTitle", "Personal Details")}
              subtitle={t("settings.profileSubtitle", "Update your name and clinic contact number")}
            />
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={t("settings.firstName", "First Name")}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                  <Input
                    label={t("settings.lastName", "Last Name")}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={t("settings.emailAddress", "Email Address")}
                    value={currentUser?.email || ""}
                    disabled
                    helperText={t("settings.emailReadOnly", "Email cannot be changed")}
                  />
                  <Input
                    label={t("settings.phoneNumber", "Phone Number")}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555-0199"
                  />
                </div>

                <div className="flex justify-end pt-3 border-t border-border-subtle">
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={isUpdatingProfile}
                    leftIcon={<LuCircleCheck className="w-3.5 h-3.5" />}
                  >
                    {t("settings.saveChanges", "Save Changes")}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab: Security */}
      {activeTab === "security" && (
        <Card>
          <CardHeader
            title={t("settings.securityTitle", "Change Account Password")}
            subtitle={t("settings.securitySubtitle", "Ensure your account is protected with a secure and unique password")}
          />
          <CardContent>
            <form onSubmit={handleChangePassword} className="flex flex-col gap-4 max-w-lg">
              <Input
                label={t("settings.currentPassword", "Current Password")}
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />

              <Input
                label={t("settings.newPassword", "New Password")}
                type="password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />

              <Input
                label={t("settings.confirmPassword", "Confirm New Password")}
                type="password"
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <div className="flex justify-end pt-3 border-t border-border-subtle">
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isChangingPassword}
                  leftIcon={<LuKeyRound className="w-3.5 h-3.5" />}
                >
                  {t("settings.updatePassword", "Update Password")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab: Clinic Configuration */}
      {activeTab === "clinic" && (
        <div className="flex flex-col gap-5">
          {!isAdmin && isOwnerDoctor && clinicData && (
            <Card>
              <CardHeader
                title={t("settings.clinicTitle", "Clinic Configuration")}
                subtitle={t("settings.clinicSubtitle", "Update clinic identity and operating parameters")}
              />
              <CardContent>
                {isClinicLoading ? (
                  <p className="text-xs text-slate-muted">{t("common.loading", "Loading...")}</p>
                ) : isClinicError ? (
                  <div className="flex items-center gap-3">
                    <p className="text-xs text-status-error">{t("settings.clinicLoadFailed", "Could not load clinic configuration")}</p>
                    <Button type="button" variant="secondary" size="sm" onClick={() => refetchClinic()}>
                      {t("common.retry", "Retry")}
                    </Button>
                  </div>
                ) : (
                  <ClinicConfigurationForm clinic={clinicData} />
                )}
              </CardContent>
            </Card>
          )}
          {isAdmin && (
            <Card>
              <CardHeader
                title={t("settings.reminders.title", "Appointment Reminders")}
                subtitle={t(
                  "settings.reminders.subtitle",
                  "Choose whether staff receive an in-app reminder before each scheduled appointment."
                )}
              />
              <CardContent>
                {isLoadingReminderSettings ? (
                  <p className="text-xs text-slate-muted">
                    {t("common.loading", "Loading...")}
                  </p>
                ) : isReminderSettingsError ? (
                  <div className="flex items-center gap-3">
                    <p className="text-xs text-status-error">
                      {t(
                        "settings.reminders.loadFailed",
                        "Could not load reminder settings."
                      )}
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => refetchReminderSettings()}
                    >
                      {t("common.retry", "Retry")}
                    </Button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSaveReminderSettings}
                    className="flex flex-col gap-5"
                  >
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={remindersEnabled}
                        onChange={(event) =>
                          setReminderSettingsDraft({
                            enabled: event.target.checked,
                            minutesBefore: reminderMinutesBefore,
                          })
                        }
                        className="mt-0.5 accent-teal-primary"
                      />
                      <span>
                        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                          <LuBell className="w-4 h-4 text-teal-primary" />
                          {t(
                            "settings.reminders.enabled",
                            "Enable appointment reminders"
                          )}
                        </span>
                        <span className="block text-xs text-slate-muted mt-1">
                          {t(
                            "settings.reminders.enabledDescription",
                            "Reminders appear in the notifications page and dashboard for the assigned doctor and booking staff."
                          )}
                        </span>
                      </span>
                    </label>

                    <div className="max-w-sm">
                      <label
                        htmlFor="reminder-minutes-before"
                        className="text-xs font-semibold text-ink mb-2 block"
                      >
                        {t(
                          "settings.reminders.timing",
                          "Send reminder before appointment"
                        )}
                      </label>
                      <select
                        id="reminder-minutes-before"
                        value={reminderMinutesBefore}
                        onChange={(event) =>
                          setReminderSettingsDraft({
                            enabled: remindersEnabled,
                            minutesBefore: Number(event.target.value),
                          })
                        }
                        disabled={!remindersEnabled}
                        className="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-ink disabled:opacity-50"
                      >
                        {reminderTimingOptions.map(({ minutes, label }) => (
                          <option key={minutes} value={minutes}>
                            {t(`settings.reminders.timing${minutes}`, label)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex justify-end border-t border-border-subtle pt-4">
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        isLoading={isSavingReminderSettings}
                      >
                        {t("settings.reminders.save", "Save reminder settings")}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
