"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { loginAction } from "@/app/admin/actions";
import GravityLogo from "@/components/logo/GravityLogo";
import ScrambleText from "@/components/ui/ScrambleText";
import Button from "@/components/ui/Button";
import CopyrightBar from "@/components/ui/CopyrightBar";
import { useAdminTheme } from "@/components/admin/AdminThemeContext";
import {
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Database,
  Sparkles,
  ArrowLeft,
  User,
  Mail,
  KeyRound,
  CheckCircle2,
} from "lucide-react";

export default function AdminLoginPage() {
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Forgot Password OTP States
  const [forgotIdentifier, setForgotIdentifier] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  const { isLight } = useAdminTheme();
  const isDark = !isLight;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const formData = new FormData();
    formData.append("username", username.trim());
    formData.append("password", password);
    formData.append("returnUrl", "/admin");

    startTransition(async () => {
      const res = await loginAction(null, formData);
      if (res && !res.success && res.error) {
        setError(res.error);
      }
    });
  };

  const handleSendOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setOtpLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: forgotIdentifier.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to send OTP.");
      } else {
        setOtpSent(true);
        setSuccessMsg(data.message || "OTP sent to your registered email.");
      }
    } catch {
      setError("Network error while sending OTP.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: forgotIdentifier.trim(),
          otp: otp.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Failed to reset password.");
      } else {
        setMode("login");
        setOtpSent(false);
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setPassword("");
        setSuccessMsg(data.message || "Password reset successfully. You can now sign in.");
      }
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen w-full flex flex-col relative overflow-x-clip select-none font-sans transition-colors duration-300 ease-in-out ${
        isDark ? "bg-[#000000] text-[#F4F4F0]" : "bg-[#F4F4F0] text-neutral-900"
      }`}
    >
      {/* Top Header matching Website Navbar exact padding & logo position (px-6 sm:px-12 py-6) */}
      <header className="w-full px-6 sm:px-12 py-6 relative z-10">
        <div className="max-w-8xl mx-auto w-full flex items-center justify-between">
          <GravityLogo showLink={true} isDark={!isDark} textSize="text-xl sm:text-2xl" />

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 text-xs font-mono transition-colors ${
                isDark
                  ? "text-neutral-400 hover:text-white"
                  : "text-neutral-600 hover:text-black"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>SITE</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content aligned to Website Container (max-w-8xl mx-auto w-full px-6 sm:px-12) */}
      <main className="flex-1 flex items-center w-full px-6 sm:px-12 py-6 relative z-10">
        <div className="max-w-8xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* LEFT 7 COLS: Editorial Studio Manifesto */}
          <div className="lg:col-span-7 space-y-6 order-last lg:order-first">
            <h1
              className={`font-mg12-regular text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-normal tracking-tight leading-[1.25] max-w-2xl ${
                isDark ? "text-white" : "text-neutral-950"
              }`}
            >
              <ScrambleText
                text="The Benchmark of Digital Innovation"
                autoPlay={true}
                interactive={false}
                speed={1.5}
              />
            </h1>

            <p
              className={`text-xs sm:text-sm font-mono leading-relaxed max-w-xl ${
                isDark ? "text-neutral-400" : "text-neutral-600"
              }`}
            >
              Centralized Command Portal for real-time WebGL telemetry, dynamic case study deployment, Generative Engine Optimization (GEO), and direct MongoDB synchronization.
            </p>

            {/* Engine Status Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 font-mono text-xs max-w-xl">
              <div
                className={`p-3.5 border space-y-1 ${
                  isDark ? "bg-[#070709] border-neutral-900" : "bg-white border-neutral-300"
                }`}
              >
                <div className="flex items-center gap-1.5 text-emerald-500 text-[11px]">
                  <Database className="w-3.5 h-3.5" />
                  <span>DATABASE</span>
                </div>
                <div className={`font-bold ${isDark ? "text-white" : "text-neutral-900"}`}>
                  MongoDB Atlas
                </div>
              </div>

              <div
                className={`p-3.5 border space-y-1 ${
                  isDark ? "bg-[#070709] border-neutral-900" : "bg-white border-neutral-300"
                }`}
              >
                <div className="flex items-center gap-1.5 text-blue-500 text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>SECURITY</span>
                </div>
                <div className={`font-bold ${isDark ? "text-white" : "text-neutral-900"}`}>
                  HMAC-SHA256
                </div>
              </div>

              <div
                className={`p-3.5 border space-y-1 ${
                  isDark ? "bg-[#070709] border-neutral-900" : "bg-white border-neutral-300"
                }`}
              >
                <div className="flex items-center gap-1.5 text-amber-500 text-[11px]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI GEO</span>
                </div>
                <div className={`font-bold ${isDark ? "text-white" : "text-neutral-900"}`}>
                  llms.txt Active
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: Studio Lead Access Terminal (Mobile-First Order) */}
          <div className="lg:col-span-5 order-first lg:order-last">
            <div
              className={`p-6 sm:p-8 lg:p-10 border space-y-7 shadow-2xl ${
                isDark
                  ? "bg-[#060608] border-neutral-800"
                  : "bg-white border-neutral-300"
              }`}
            >
              <div
                className={`space-y-2 pb-4 border-b ${
                  isDark ? "border-neutral-900" : "border-neutral-200"
                }`}
              >
                <span className="font-mono text-[11px] tracking-widest text-[#ED3327] uppercase block">
                  {mode === "login" ? "ACCESS VERIFICATION" : "PASSWORD RECOVERY"}
                </span>
                <h2
                  className={`font-mg12-regular font-normal text-2xl sm:text-3xl tracking-tight ${
                    isDark ? "text-white" : "text-neutral-950"
                  }`}
                >
                  {mode === "login" ? "Studio Lead Terminal" : "Reset Access Passcode"}
                </h2>
                <p
                  className={`text-xs font-mono leading-relaxed ${
                    isDark ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  {mode === "login"
                    ? "Sign in with your assigned username and security passcode."
                    : otpSent
                    ? "Enter the 6-digit OTP sent to your email and set a new passcode."
                    : "Enter your username or registered email to receive a 6-digit recovery OTP."}
                </p>
              </div>

              {mode === "login" ? (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <div
                      className={`flex items-center justify-between text-[11px] font-mono ${
                        isDark ? "text-neutral-400" : "text-neutral-600"
                      }`}
                    >
                      <label htmlFor="admin-username" className="uppercase tracking-wider">
                        Username
                      </label>
                      <span className="text-neutral-500">ROLE ACCOUNT</span>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        id="admin-username"
                        type="text"
                        name="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. admin"
                        required
                        autoFocus
                        autoComplete="username"
                        className={`w-full pl-11 pr-4 py-3.5 rounded-none border text-sm font-mono focus:outline-none focus:border-[#ED3327] transition-colors ${
                          isDark
                            ? "bg-black border-neutral-800 text-white placeholder-neutral-600"
                            : "bg-neutral-50 border-neutral-300 text-neutral-900 placeholder-neutral-400"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div
                      className={`flex items-center justify-between text-[11px] font-mono ${
                        isDark ? "text-neutral-400" : "text-neutral-600"
                      }`}
                    >
                      <label htmlFor="admin-password" className="uppercase tracking-wider">
                        Security Passcode
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setError(null);
                          setSuccessMsg(null);
                          setOtpSent(false);
                          setForgotIdentifier(username.trim());
                        }}
                        className="text-[#ED3327] hover:underline cursor-pointer uppercase tracking-wider"
                      >
                        Forgot Password?
                      </button>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="admin-password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter passcode..."
                        required
                        autoComplete="current-password"
                        className={`w-full pl-11 pr-12 py-3.5 rounded-none border text-sm font-mono focus:outline-none focus:border-[#ED3327] transition-colors ${
                          isDark
                            ? "bg-black border-neutral-800 text-white placeholder-neutral-600"
                            : "bg-neutral-50 border-neutral-300 text-neutral-900 placeholder-neutral-400"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className={`absolute inset-y-0 right-0 pr-4 flex items-center transition-colors cursor-pointer ${
                          isDark
                            ? "text-neutral-500 hover:text-white"
                            : "text-neutral-400 hover:text-black"
                        }`}
                        aria-label="Toggle Password Visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {successMsg && (
                    <div className="p-3.5 bg-emerald-950/30 border border-emerald-800/60 text-emerald-400 text-xs font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  {error && (
                    <div className="p-3.5 bg-rose-950/40 border border-rose-800/60 text-rose-400 text-xs font-mono flex items-center gap-2">
                      <span className="font-bold">!</span>
                      <span>{error}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant={isDark ? "white-green" : "brand"}
                    shape="square"
                    disabled={isPending}
                    className="w-full !py-4 text-xs font-mono tracking-widest uppercase font-bold"
                  >
                    {isPending ? "VERIFYING ACCESS..." : "AUTHENTICATE ACCESS →"}
                  </Button>
                </form>
              ) : !otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-5">
                  <div className="space-y-2">
                    <div
                      className={`flex items-center justify-between text-[11px] font-mono ${
                        isDark ? "text-neutral-400" : "text-neutral-600"
                      }`}
                    >
                      <label htmlFor="forgot-identifier" className="uppercase tracking-wider">
                        Username or Email
                      </label>
                      <span className="text-neutral-500">SMTP OTP</span>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        id="forgot-identifier"
                        type="text"
                        value={forgotIdentifier}
                        onChange={(e) => setForgotIdentifier(e.target.value)}
                        placeholder="Enter username or registered email..."
                        required
                        autoFocus
                        className={`w-full pl-11 pr-4 py-3.5 rounded-none border text-sm font-mono focus:outline-none focus:border-[#ED3327] transition-colors ${
                          isDark
                            ? "bg-black border-neutral-800 text-white placeholder-neutral-600"
                            : "bg-neutral-50 border-neutral-300 text-neutral-900 placeholder-neutral-400"
                        }`}
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3.5 bg-rose-950/40 border border-rose-800/60 text-rose-400 text-xs font-mono flex items-center gap-2">
                      <span className="font-bold">!</span>
                      <span>{error}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant={isDark ? "white-green" : "brand"}
                    shape="square"
                    disabled={otpLoading}
                    className="w-full !py-4 text-xs font-mono tracking-widest uppercase font-bold"
                  >
                    {otpLoading ? "DISPATCHING OTP..." : "SEND OTP TO EMAIL →"}
                  </Button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError(null);
                      setSuccessMsg(null);
                    }}
                    className={`w-full py-2 text-[11px] font-mono uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer ${
                      isDark ? "text-neutral-400 hover:text-white" : "text-neutral-500 hover:text-black"
                    }`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Login
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="space-y-2">
                    <label
                      htmlFor="reset-otp"
                      className={`block text-[11px] font-mono uppercase tracking-wider ${
                        isDark ? "text-neutral-400" : "text-neutral-600"
                      }`}
                    >
                      6-Digit Verification OTP
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <input
                        id="reset-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="6-digit OTP"
                        required
                        autoFocus
                        className={`w-full pl-11 pr-4 py-3 rounded-none border text-sm font-mono tracking-widest focus:outline-none focus:border-[#ED3327] transition-colors ${
                          isDark
                            ? "bg-black border-neutral-800 text-white placeholder-neutral-600"
                            : "bg-neutral-50 border-neutral-300 text-neutral-900 placeholder-neutral-400"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="reset-new-password"
                      className={`block text-[11px] font-mono uppercase tracking-wider ${
                        isDark ? "text-neutral-400" : "text-neutral-600"
                      }`}
                    >
                      New Passcode
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="reset-new-password"
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 4 characters..."
                        required
                        className={`w-full pl-11 pr-12 py-3 rounded-none border text-sm font-mono focus:outline-none focus:border-[#ED3327] transition-colors ${
                          isDark
                            ? "bg-black border-neutral-800 text-white placeholder-neutral-600"
                            : "bg-neutral-50 border-neutral-300 text-neutral-900 placeholder-neutral-400"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className={`absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer ${
                          isDark ? "text-neutral-500 hover:text-white" : "text-neutral-400 hover:text-black"
                        }`}
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="reset-confirm-password"
                      className={`block text-[11px] font-mono uppercase tracking-wider ${
                        isDark ? "text-neutral-400" : "text-neutral-600"
                      }`}
                    >
                      Confirm New Passcode
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-neutral-500">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="reset-confirm-password"
                        type={showNewPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter passcode..."
                        required
                        className={`w-full pl-11 pr-4 py-3 rounded-none border text-sm font-mono focus:outline-none focus:border-[#ED3327] transition-colors ${
                          isDark
                            ? "bg-black border-neutral-800 text-white placeholder-neutral-600"
                            : "bg-neutral-50 border-neutral-300 text-neutral-900 placeholder-neutral-400"
                        }`}
                      />
                    </div>
                  </div>

                  {successMsg && (
                    <div className="p-3 bg-emerald-950/30 border border-emerald-800/60 text-emerald-400 text-xs font-mono flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  {error && (
                    <div className="p-3 bg-rose-950/40 border border-rose-800/60 text-rose-400 text-xs font-mono flex items-center gap-2">
                      <span className="font-bold">!</span>
                      <span>{error}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    variant={isDark ? "white-green" : "brand"}
                    shape="square"
                    disabled={otpLoading}
                    className="w-full !py-4 text-xs font-mono tracking-widest uppercase font-bold"
                  >
                    {otpLoading ? "RESETTING..." : "VERIFY & RESET PASSWORD →"}
                  </Button>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setError(null);
                      }}
                      className={`text-[11px] font-mono uppercase tracking-wider cursor-pointer ${
                        isDark ? "text-neutral-400 hover:text-white" : "text-neutral-500 hover:text-black"
                      }`}
                    >
                      Change Email / Resend
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setOtpSent(false);
                        setError(null);
                        setSuccessMsg(null);
                      }}
                      className={`text-[11px] font-mono uppercase tracking-wider cursor-pointer ${
                        isDark ? "text-neutral-400 hover:text-white" : "text-neutral-500 hover:text-black"
                      }`}
                    >
                      Back to Login
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Copyright Bar matching Website Hero exact CopyrightBar */}
      <footer className="w-full px-6 sm:px-12 pb-6 pt-2 relative z-10">
        <div className="max-w-8xl mx-auto w-full">
          <CopyrightBar variant={isDark ? "hero" : "menu"} />
        </div>
      </footer>
    </div>
  );
}
