"use client";

import React, { useState, useTransition } from "react";
import { User, Upload, Save, Lock, Check, ShieldAlert } from "lucide-react";
import { AdminProfile } from "@/lib/cms/types";
import { updateProfileAction, changePasswordAction } from "@/app/admin/actions";
import Button from "@/components/ui/Button";
import CustomInputField from "@/components/ui/CustomInputField";
import ScrambleText from "@/components/ui/ScrambleText";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";

interface ProfileClientProps {
  initialProfile: AdminProfile;
  accentColor?: string;
}

export default function ProfileClient({
  initialProfile,
  accentColor = "#ED3327",
}: ProfileClientProps) {
  const { isLight } = useAdminTheme();
  const [profile, setProfile] = useState<AdminProfile>(initialProfile);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const cardCls = isLight
    ? "bg-white border-neutral-200 text-neutral-900"
    : "bg-[#09090C] border-neutral-800 text-white";
  const borderCls = isLight ? "border-neutral-200" : "border-neutral-800";
  const headingCls = isLight ? "text-neutral-950" : "text-white";
  const subCls = isLight ? "text-neutral-500" : "text-neutral-400";

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProfile((prev) => ({ ...prev, avatarUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
    startTransition(async () => {
      const res = await updateProfileAction(profile);
      if (res.success) {
        setToast({ type: "success", text: "Profile updated in MongoDB (`profiles` collection)!" });
        setTimeout(() => setToast(null), 4000);
      } else {
        setToast({ type: "error", text: res.error || "Failed to update profile." });
      }
    });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setToast(null);
    if (newPassword !== confirmPassword) {
      setToast({ type: "error", text: "New passcode and confirm passcode do not match." });
      return;
    }

    startTransition(async () => {
      const res = await changePasswordAction(currentPassword, newPassword);
      if (res.success) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setToast({ type: "success", text: "Master passcode changed successfully!" });
        setTimeout(() => setToast(null), 4000);
      } else {
        setToast({ type: "error", text: res.error || "Failed to change passcode." });
      }
    });
  };

  return (
    <div className="space-y-6 select-none">
      {/* Header */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b ${borderCls}`}>
        <div>
          <span className="text-[11px] font-mono text-blue-500 block mb-1">
            API: /api/profile · COLLECTION: profiles
          </span>
          <h1 className={`text-xl sm:text-2xl font-mg12-regular font-normal tracking-tight ${headingCls}`}>
            <ScrambleText text="Studio Lead Profile & Security" hoverColor={accentColor} />
          </h1>
          <p className={`text-xs font-mono mt-1 ${subCls}`}>
            Manage your avatar, username, role, and master passcode
          </p>
        </div>
      </div>

      {toast && (
        <div
          className={`p-4 border text-xs font-mono flex items-center justify-between ${
            toast.type === "success"
              ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-400"
              : "bg-rose-950/30 border-rose-500/40 text-rose-400"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === "success" ? <Check className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT 7 COLS: Profile Picture & Account Details */}
        <form onSubmit={handleSaveProfile} className={`lg:col-span-7 p-6 border space-y-6 ${cardCls}`}>
          <div className={`flex items-center justify-between pb-3 border-b ${borderCls}`}>
            <h2 className={`text-sm font-bold font-mg12-bold ${headingCls}`}>
              Profile Information
            </h2>
            <Button
              type="submit"
              variant="white-green"
              shape="square"
              disabled={isPending}
              className="!py-2 !px-5 text-xs font-mono font-bold"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isPending ? "SAVING..." : "SAVE PROFILE"}</span>
            </Button>
          </div>

          {/* Square Avatar Preview & Upload */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div
              className={`w-20 h-20 border flex items-center justify-center overflow-hidden shrink-0 ${
                isLight ? "bg-neutral-100 border-neutral-300" : "bg-black border-neutral-800"
              }`}
            >
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={profile.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-neutral-500" />
              )}
            </div>

            <div className="flex-1 space-y-2">
              <CustomInputField
                label="Profile Picture URL"
                name="avatarUrl"
                value={profile.avatarUrl || ""}
                onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                placeholder="https://... or upload below"
                isDark={!isLight}
              />
              <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-blue-500 hover:text-blue-600 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Avatar Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CustomInputField
              label="Username"
              name="username"
              required
              value={profile.username}
              onChange={(e) => setProfile({ ...profile, username: e.target.value })}
              isDark={!isLight}
            />
            <CustomInputField
              label="Role / Title"
              name="role"
              required
              value={profile.role}
              onChange={(e) => setProfile({ ...profile, role: e.target.value })}
              isDark={!isLight}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            rows={3}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            isDark={!isLight}
          />
        </form>

        {/* RIGHT 5 COLS: Change Master Passcode */}
        <form onSubmit={handleChangePassword} className={`lg:col-span-5 p-6 border space-y-5 ${cardCls}`}>
          <div className={`flex items-center gap-2 pb-3 border-b ${borderCls}`}>
            <Lock className="w-4 h-4 text-[#ED3327]" />
            <h2 className={`text-sm font-bold font-mg12-bold ${headingCls}`}>
              Change Master Passcode
            </h2>
          </div>

          <CustomInputField
            label="Current Passcode"
            name="currentPassword"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            isDark={!isLight}
          />

          <CustomInputField
            label="New Passcode"
            name="newPassword"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            isDark={!isLight}
          />

          <CustomInputField
            label="Confirm New Passcode"
            name="confirmPassword"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            isDark={!isLight}
          />

          <Button
            type="submit"
            variant="brand"
            shape="square"
            disabled={isPending}
            className="w-full !py-3 text-xs font-mono font-bold"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{isPending ? "UPDATING..." : "UPDATE PASSCODE"}</span>
          </Button>
        </form>
      </div>
    </div>
  );
}
