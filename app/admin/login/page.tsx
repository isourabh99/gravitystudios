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
} from "lucide-react";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { isLight } = useAdminTheme();
  const isDark = !isLight;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.append("password", password);
    formData.append("returnUrl", "/admin");

    startTransition(async () => {
      const res = await loginAction(null, formData);
      if (res && !res.success && res.error) {
        setError(res.error);
      }
    });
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
                  ACCESS VERIFICATION
                </span>
                <h2
                  className={`font-mg12-regular font-normal text-2xl sm:text-3xl tracking-tight ${
                    isDark ? "text-white" : "text-neutral-950"
                  }`}
                >
                  Studio Lead Terminal
                </h2>
                <p
                  className={`text-xs font-mono leading-relaxed ${
                    isDark ? "text-neutral-400" : "text-neutral-500"
                  }`}
                >
                  Enter your studio master passcode to unlock CMS controls.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <div
                    className={`flex items-center justify-between text-[11px] font-mono ${
                      isDark ? "text-neutral-400" : "text-neutral-600"
                    }`}
                  >
                    <label htmlFor="admin-password" className="uppercase tracking-wider">
                      Master Security Passcode
                    </label>
                    <span className="text-neutral-500">ENCRYPTED</span>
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
                      placeholder="Enter master passcode..."
                      required
                      autoFocus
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
                  {isPending ? "DECRYPTING KEY..." : "AUTHENTICATE ACCESS →"}
                </Button>
              </form>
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
