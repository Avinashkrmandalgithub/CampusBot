import { useState } from "react";
import { motion } from "framer-motion";

import {
  Bot,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  LoaderCircle,
  ChartNoAxesCombined,
  BookOpen,
  MessagesSquare,
  AlertCircle,
} from "lucide-react";

import { Link, Navigate, useLocation } from "react-router-dom";

import { useAdminAuthStore } from "../store/useAdminAuthStore";

const features = [
  {
    icon: ChartNoAxesCombined,
    title: "Conversation analytics",
    description: "Monitor queries and response performance.",
  },
  {
    icon: BookOpen,
    title: "Knowledge management",
    description: "Keep campus information up to date.",
  },
  {
    icon: MessagesSquare,
    title: "Query resolution",
    description: "Turn unanswered questions into FAQs.",
  },
];

const AdminLoginPage = () => {
  const { loginAdmin, loading, error, admin, clearError } = useAdminAuthStore();

  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  if (admin) {
    const destination = location.state?.from?.pathname || "/dashboard";

    return <Navigate to={destination} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!email.trim() || !password || loading) return;

    await loginAdmin({
      email: email.trim(),
      password,
    });
  };

  const inputClass =
    "h-12 w-full min-w-0 rounded-xl border border-white/10 bg-[#080f1e] text-base text-white outline-none transition-all placeholder:text-slate-600 focus:border-blue-400/60 focus:ring-2 focus:ring-blue-500/10 lg:h-13 lg:text-sm";

  return (
    <main
      className="campus-background relative flex min-h-dvh w-full flex-col px-3 sm:px-6 lg:px-8"
      style={{
        paddingTop: "max(16px, env(safe-area-inset-top))",
        paddingBottom: "max(16px, env(safe-area-inset-bottom))",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative m-auto grid w-full max-w-115 shrink-0 overflow-hidden rounded-3xl border border-white/10 bg-[#0d1525]/90 shadow-2xl backdrop-blur-xl lg:max-w-250 lg:grid-cols-2"
      >
        <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/8 bg-linear-to-br from-[#102447] via-[#0e1b34] to-[#0b1425] p-8 lg:flex xl:p-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(#60a5fa 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-blue-500 to-cyan-500">
                <Bot size={25} className="text-white" />
              </div>

              <h2 className="text-xl font-bold text-white">
                Campus<span className="text-blue-400">Bot</span>
              </h2>
            </div>

            <div className="mt-10">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                Administration
              </p>

              <h2 className="text-[34px] leading-tight font-semibold tracking-tight text-white">
                Better answers for
                <br />
                <span className="gradient-text">every student.</span>
              </h2>

              <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
                Manage campus information and monitor student questions from one
                workspace.
              </p>
            </div>

            <div className="mt-9 space-y-5">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div key={feature.title} className="flex items-start gap-3">
                    <div className="shrink-0 rounded-xl border border-blue-400/15 bg-blue-500/10 p-3 text-blue-300">
                      <Icon size={19} />
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-white">
                        {feature.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="relative mt-10 text-xs text-slate-500">
            Brainware University · CampusBot
          </p>
        </section>

        <section className="flex min-w-0 flex-col justify-center p-5 sm:p-8 lg:p-10 xl:p-12">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link
              to="/chat"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-slate-400 transition hover:text-blue-400"
            >
              <ArrowLeft size={16} />
              Back to chat
            </Link>

            <div className="flex items-center gap-1.5 lg:hidden">
              <Bot size={20} className="text-blue-400" />

              <span className="text-sm font-bold text-white">
                Campus<span className="text-blue-400">Bot</span>
              </span>
            </div>
          </div>

          <div className="mb-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10">
              <ShieldCheck size={25} className="text-blue-400" />
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Welcome back
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Sign in to your administrator account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="min-w-0 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="admin-email"
                  type="email"
                  inputMode="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  required
                  onChange={(event) => {
                    setEmail(event.target.value);
                    clearError();
                  }}
                  placeholder="University email"
                  className={`${inputClass} pr-3 pl-11`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearError();
                  }}
                  placeholder="Enter password"
                  className={`${inputClass} pr-12 pl-11`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-500/15 bg-red-500/5 p-3 text-sm text-red-400"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />

                <span className="min-w-0 wrap-anywhere">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="primary-button flex h-12 w-full items-center justify-center gap-2 text-sm font-semibold disabled:opacity-40 lg:h-13"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to dashboard
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/8 pt-5 text-center text-xs text-slate-500">
            <LockKeyhole size={14} className="shrink-0" />
            Authorized administrators only
          </div>
        </section>
      </motion.div>
    </main>
  );
};

export default AdminLoginPage;
