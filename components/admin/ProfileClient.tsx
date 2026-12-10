"use client";

import React, { useState, useTransition } from "react";
import { Save, Lock, Eye, EyeOff, ShieldCheck, Mail } from "lucide-react";
import { AdminProfile } from "@/lib/cms/types";
import { updateProfileAction, changePasswordAction } from "@/app/admin/actions";
import Button from "@/components/ui/Button";
import CustomInputField from "@/components/ui/CustomInputField";
import CustomSelect from "@/components/ui/CustomSelect";
import ScrambleText from "@/components/ui/ScrambleText";
import StudioFileUpload from "@/components/ui/StudioFileUpload";
import { useStudioToast } from "@/components/ui/StudioToast";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";

interface ProfileClientProps {
  initialProfile: AdminProfile;
  currentPasscode?: string;
  roles?: string[];
  isPrimaryAdmin?: boolean;
  accentColor?: string;
}

export default function ProfileClient({
  initialProfile,
  currentPasscode = "",
  roles = ["Super Admin", "Sales"],
  isPrimaryAdmin = false,
  accentColor = "#ED3327",
}: ProfileClientProps) {
  const { isLight } = useAdminTheme();
  const { showToast } = useStudioToast();
  const [profile, setProfile] = useState<AdminProfile>(initialProfile);
  const [activePasscode, setActivePasscode] = useState(currentPasscode);
  const [showActivePasscode, setShowActivePasscode] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPending, startTransition] = useTransition();

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900"
    : "bg-[#09090C] border-neutral-800 text-white";
  const borderCls = isLight ? "border-neutral-200" : "border-neutral-800";
  const headingCls = isLight ? "text-neutral-950" : "text-white";
  const subCls = isLight ? "text-neutral-500" : "text-neutral-400";

  const handleSaveProfile = (e?: React.FormEvent) => {
    e?.preventDefault();
    startTransition(async () => {
      const res = await updateProfileAction(profile);
      if (res.success) {
        showToast({
          type: "success",
          title: "PROFILE SAVED",
          message: "Your profile details have been updated.",
        });
      } else {
        showToast({
          type: "error",
          title: "SAVE FAILED",
          message: res.error || "Failed to update profile.",
        });
      }
    });
  };

  const handleChangePassword = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast({
        type: "error",
        title: "MISSING FIELDS",
        message: "Please enter current passcode, new passcode, and confirmation.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast({
        type: "error",
        title: "PASSCODE MISMATCH",
        message: "New passcode and confirm passcode do not match.",
      });
      return;
    }

    startTransition(async () => {
      const res = await changePasswordAction(currentPassword, newPassword);
      if (res.success) {
        setActivePasscode(newPassword);
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        showToast({
          type: "success",
          title: "PASSCODE UPDATED",
          message: "Your login passcode has been updated!",
        });
      } else {
        showToast({
          type: "error",
          title: "UPDATE FAILED",
          message: res.error || "Failed to change passcode.",
        });
      }
    });
  };

  return (
    <div className="lg:h-[calc(100vh-5.5rem)] flex flex-col justify-between gap-3 select-none">
      {/* Compact Header */}
      <div className={`flex items-center justify-between gap-4 pb-3 border-b shrink-0 ${borderCls}`}>
        <div>
          <span className="text-[10px] font-mono text-blue-500 uppercase tracking-widest block">
            ACCOUNT & SECURITY WORKSPACE
          </span>
          <h1 className={`text-lg sm:text-xl font-mg12-regular font-normal tracking-tight ${headingCls}`}>
            <ScrambleText text="My Profile & Security" hoverColor={accentColor} />
          </h1>
        </div>
        <div className={`hidden sm:flex items-center gap-2 text-[11px] font-mono ${subCls}`}>
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>ASSIGNED ROLE: {profile.role || "User"}</span>
        </div>
      </div>

      {/* Main 12-Col Workspace (Fits cleanly inside 100vh without vertical scroll) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0 items-stretch">
        {/* LEFT 7 COLS: Social-Style Profile Header + Account Details */}
        <form
          id="profile-form"
          onSubmit={handleSaveProfile}
          className={`lg:col-span-7 p-4 sm:p-5 border flex flex-col justify-between gap-4 ${cardCls}`}
        >
          <div className="space-y-4">
            {/* Social-Media Style Profile Identity Banner */}
            <div
              className={`p-4 border flex flex-col sm:flex-row sm:items-center gap-5 ${
                isLight ? "bg-neutral-50 border-neutral-200" : "bg-[#050507] border-neutral-800"
              }`}
            >
              <StudioFileUpload
                variant="avatar"
                value={profile.avatarUrl || ""}
                onChange={(dataUrl) => setProfile((prev) => ({ ...prev, avatarUrl: dataUrl }))}
                onClear={() => setProfile((prev) => ({ ...prev, avatarUrl: "" }))}
                isDark={!isLight}
              />

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className={`text-lg font-bold tracking-tight truncate ${headingCls}`}>
                    {profile.fullName || profile.username || "Studio Member"}
                  </h2>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 border border-[#ED3327]/40 text-[#ED3327]">
                    {profile.role || "User"}
                  </span>
                </div>
                <div className={`text-xs font-mono ${subCls}`}>
                  @{profile.username}
                </div>
                {profile.email && (
                  <div className={`flex items-center gap-1.5 text-[11px] font-mono ${subCls}`}>
                    <Mail className="w-3 h-3 text-blue-500" />
                    <span className="truncate">{profile.email}</span>
                  </div>
                )}
                <p className="text-[10px] font-mono text-neutral-500 pt-0.5">
                  Click photo to View, Change, or Remove.
                </p>
              </div>
            </div>

            {/* 2x2 Account Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <CustomInputField
                label="Username (Login)"
                name="username"
                required
                value={profile.username}
                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                isDark={!isLight}
              />
              <div>
                <input type="hidden" name="role" value={profile.role} />
                {isPrimaryAdmin ? (
                  <CustomSelect
                    label="Role / Title *"
                    options={
                      roles.includes(profile.role)
                        ? roles
                        : [profile.role, ...roles].filter(Boolean)
                    }
                    value={profile.role}
                    onChange={(val) => setProfile({ ...profile, role: val })}
                    isDark={!isLight}
                  />
                ) : (
                  <div className="space-y-1.5">
                    <span className={`block text-[10px] font-mono uppercase tracking-wider ${subCls}`}>
                      Assigned Role
                    </span>
                    <div
                      className={`px-3.5 py-2.5 border text-xs font-mono ${
                        isLight
                          ? "bg-neutral-100 border-neutral-300 text-neutral-600"
                          : "bg-neutral-900 border-neutral-800 text-neutral-400"
                      }`}
                    >
                      {profile.role}
                    </div>
                  </div>
                )}
              </div>
              <CustomInputField
                label="Full Name"
                name="fullName"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                isDark={!isLight}
              />
              <CustomInputField
                label="Email Address"
                name="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                isDark={!isLight}
              />
            </div>

            <CustomInputField
              label="Short Bio"
              name="bio"
              multiline
              rows={2}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              isDark={!isLight}
            />
          </div>
        </form>

        {/* RIGHT 5 COLS: Security & Master Passcode */}
        <form
          id="passcode-form"
          onSubmit={handleChangePassword}
          className={`lg:col-span-5 p-4 sm:p-5 border flex flex-col justify-between gap-3 ${cardCls}`}
        >
          <div className="space-y-3.5">
            <div className={`flex items-center gap-2 pb-2 border-b ${borderCls}`}>
              <Lock className="w-3.5 h-3.5 text-[#ED3327]" />
              <h2 className={`text-xs font-mono uppercase tracking-widest font-bold ${headingCls}`}>
                Security & Passcode
              </h2>
            </div>

            {/* Current Active Passcode Display with Show / Hide Toggle */}
            <div
              className={`p-3 border rounded-none flex items-center justify-between gap-3 ${
                isLight ? "bg-neutral-50 border-neutral-200" : "bg-neutral-950 border-neutral-800"
              }`}
            >
              <div className="min-w-0 space-y-0.5">
                <span className={`text-[10px] font-mono uppercase tracking-wider block ${subCls}`}>
                  Current Active Passcode
                </span>
                <div className={`text-xs font-mono font-bold truncate ${headingCls}`}>
                  {showActivePasscode
                    ? activePasscode || "Not set"
                    : "•".repeat(Math.min(Math.max(activePasscode.length || 8, 8), 16))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowActivePasscode((prev) => !prev)}
                aria-label={showActivePasscode ? "Hide current passcode" : "Show current passcode"}
                title={showActivePasscode ? "Hide current passcode" : "Show current passcode"}
                className={`p-1.5 border rounded-none transition-colors cursor-pointer shrink-0 ${
                  isLight
                    ? "bg-white border-neutral-300 text-neutral-700 hover:text-black"
                    : "bg-[#0D0D10] border-neutral-800 text-neutral-300 hover:text-white"
                }`}
              >
                {showActivePasscode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            <CustomInputField
              label="Current Passcode"
              name="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              isDark={!isLight}
            />

            <CustomInputField
              label="New Passcode"
              name="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              isDark={!isLight}
            />

            <CustomInputField
              label="Confirm New Passcode"
              name="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              isDark={!isLight}
            />
          </div>
        </form>
      </div>

      {/* Unified Bottom Action Bar: Save Profile + Update Passcode together */}
      <div
        className={`border p-3 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 ${cardCls}`}
      >
        <div className={`text-[11px] font-mono flex items-center gap-2 ${subCls}`}>
          <span className="w-2 h-2 bg-emerald-500 inline-block" />
          <span>Updates apply to your active account (@{profile.username}).</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            onClick={() => handleChangePassword()}
            variant="brand"
            shape="square"
            disabled={isPending}
            className="!py-2.5 !px-5 text-xs font-mono font-bold uppercase tracking-wider"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{isPending ? "UPDATING..." : "UPDATE PASSCODE"}</span>
          </Button>

          <Button
            type="button"
            onClick={() => handleSaveProfile()}
            variant={isLight ? "success" : "white-green"}
            shape="square"
            disabled={isPending}
            className="!py-2.5 !px-5 text-xs font-mono font-bold uppercase tracking-wider"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isPending ? "SAVING..." : "SAVE PROFILE"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
