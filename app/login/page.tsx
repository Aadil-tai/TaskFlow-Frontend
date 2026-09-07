"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  LogoIcon,
  EyeIcon,
  EyeOffIcon,
  SparklesIcon,
  CheckCircleIcon,
  ShieldIcon,
  LayersIcon,
  AlertCircleIcon,
} from "@/components/icons";
import { useAppDispatch, useAppSelector } from "@/store";
import { loginUser } from "@/store/slices/authSlice";

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const { user, initializing } = useAppSelector((state) => state.auth);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!initializing && user) {
      router.replace("/projects");
    }
  }, [user, initializing, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      await dispatch(loginUser({ email: email.trim(), password })).unwrap();
      router.replace("/projects");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid email or password. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen w-full bg-slate-50 bg-mesh-glow overflow-hidden">
      {/* Decorative ambient background blur orbs */}
      <div
        className="pointer-events-none absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-indigo-500/10 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-violet-500/10 blur-[140px]"
        aria-hidden="true"
      />

      {/* Left Feature Showcase (Desktop only) */}
      <div className="relative hidden w-1/2 flex-col justify-between p-12 lg:flex xl:p-16 border-r border-slate-200 bg-white/70 backdrop-blur-md">
        {/* Brand header */}
        <div className="flex items-center gap-3">
          <LogoIcon size={36} />
          <span className="font-heading text-2xl font-bold tracking-tight text-slate-900">
            TaskFlow
          </span>
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-200">
            Enterprise
          </span>
        </div>

        {/* Center Hero statement & Feature Showcase */}
        <div className="my-auto max-w-lg space-y-8 py-10">
          <div className="space-y-4">
            <h1 className="font-heading text-4xl font-extrabold tracking-tight text-slate-900 xl:text-5xl leading-[1.15]">
              Streamline work. <br />
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-600 bg-clip-text text-transparent">
                Deliver faster.
              </span>
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Real-time Kanban workflows, deadline change tracking, granular role permissions, and seamless team collaboration in one unified platform.
            </p>
          </div>

          {/* Value props cards */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="glass-card p-4 rounded-xl border-slate-200 bg-white shadow-xs">
              <div className="flex items-center gap-2.5 text-indigo-600">
                <LayersIcon size={18} />
                <span className="text-xs font-bold text-slate-900">Interactive Kanban</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Smooth 1-click status transitions and live boards.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl border-slate-200 bg-white shadow-xs">
              <div className="flex items-center gap-2.5 text-emerald-600">
                <CheckCircleIcon size={18} />
                <span className="text-xs font-bold text-slate-900">Deadline Auditing</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Complete history timeline of all schedule revisions.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl border-slate-200 bg-white shadow-xs">
              <div className="flex items-center gap-2.5 text-cyan-600">
                <ShieldIcon size={18} />
                <span className="text-xs font-bold text-slate-900">Role-Based Access</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Secure member & administrator permission control.
              </p>
            </div>

            <div className="glass-card p-4 rounded-xl border-slate-200 bg-white shadow-xs">
              <div className="flex items-center gap-2.5 text-violet-600">
                <SparklesIcon size={18} />
                <span className="text-xs font-bold text-slate-900">Live Team Feed</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Instant task comments and discussion streams.
              </p>
            </div>
          </div>
        </div>


      </div>

      {/* Right Login Form */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          {/* Mobile brand header */}
          <div className="flex items-center justify-center gap-3 lg:hidden">
            <LogoIcon size={36} />
            <span className="font-heading text-2xl font-bold tracking-tight text-slate-900">
              TaskFlow
            </span>
          </div>

          <div className="glass-card p-8 sm:p-10 bg-white border-slate-200 shadow-xl rounded-2xl">
            {/* Header */}
            <div className="space-y-2 text-center sm:text-left">
              <h2 className="font-heading text-2xl font-bold tracking-tight text-slate-900">
                Sign in to your account
              </h2>
              <p className="text-sm text-slate-500">
                Enter your credentials to access your workspace.
              </p>
            </div>

            {/* Error Alert */}
            {error && (
              <div className="mt-6 flex items-center gap-3 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-700 animate-fade-in">
                <AlertCircleIcon size={18} className="shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label className="form-label">Email address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@taskflow.dev"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  autoFocus
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="form-label mb-0">Password</label>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-input pr-10"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="btn btn-primary w-full py-3 text-sm font-semibold shadow-md"
              >
                {busy ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  "Sign in to Workspace"
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
              <p className="text-xs font-semibold text-slate-500 text-center">Quick fill test accounts</p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => { setEmail("aadiltaitest@gmail.com"); setPassword("aadiltaitest@gmail.com"); }}
                  className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 transition-colors text-left group"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-700 group-hover:text-indigo-700">aadiltaitest@gmail.com</span>
                    <span className="block text-[10px] text-slate-400">Password: aadiltaitest@gmail.com</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold">MEMBER</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setEmail("admin@taskflow.dev"); setPassword("Admin@12345"); }}
                  className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 transition-colors text-left group"
                >
                  <div>
                    <span className="text-xs font-semibold text-slate-700 group-hover:text-indigo-700">admin@taskflow.dev</span>
                    <span className="block text-[10px] text-slate-400">Password: Admin@12345</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 font-semibold">ADMIN</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
