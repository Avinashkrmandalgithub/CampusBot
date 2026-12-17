import { motion } from "framer-motion";

import {
  GraduationCap,
  CalendarDays,
  Wallet,
  BriefcaseBusiness,
  BookOpen,
  Building2,
  ArrowUpRight,
  Bot,
} from "lucide-react";

import { useChatStore } from "../../store/useChatStore";

const suggestions = [
  {
    title: "Academics",
    description: "Exams, syllabus and results",
    prompt: "Exams",
    icon: GraduationCap,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Fees & payments",
    description: "Fee structure and scholarships",
    prompt: "Fees",
    icon: Wallet,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    title: "Placements",
    description: "Recruiters and opportunities",
    prompt: "Placement information",
    icon: BriefcaseBusiness,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    title: "Campus events",
    description: "Workshops and upcoming events",
    prompt: "Upcoming events",
    icon: CalendarDays,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    title: "Library",
    description: "Opening hours and resources",
    prompt: "Library timings",
    icon: BookOpen,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
  {
    title: "Admissions",
    description: "Courses and eligibility",
    prompt: "Admissions",
    icon: Building2,
    color: "text-rose-400",
    bg: "bg-rose-500/10",
  },
];

const quickQuestions = ["BCA fees", "Hostel fees", "Scholarship eligibility"];

const WelcomeScreen = () => {
  const sendMessage = useChatStore((state) => state.sendMessage);
  const loading = useChatStore((state) => state.loading);

  return (
    <div className="mobile-welcome relative flex min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-5 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute top-[10%] left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-blue-600/10 blur-[100px]" />

      <div className="mobile-welcome-content relative m-auto w-full max-w-205 shrink-0">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center text-center"
        >
          <div className="relative mb-4 hidden sm:block">
            <div className="absolute inset-0 rounded-3xl bg-blue-500/20 blur-2xl" />

            <div className="relative flex h-16 w-16 items-center justify-center rounded-[21px] border border-blue-400/20 bg-linear-to-br from-blue-500/20 to-cyan-500/5">
              <Bot size={34} strokeWidth={1.7} className="text-blue-300" />
            </div>
          </div>

          <h1 className="text-[25px] leading-tight font-semibold tracking-tight text-white sm:text-[32px] lg:text-[36px] 2xl:text-[40px]">
            How can I<span className="gradient-text"> help you</span>
            <span className="hidden sm:inline"> today</span>?
          </h1>

          <p className="mt-2 max-w-md text-[13px] leading-5 text-slate-400 sm:mt-3 sm:text-sm sm:leading-6">
            <span className="sm:hidden">Your AI campus assistant</span>

            <span className="hidden sm:inline">
              Ask about academics, admissions, placements and campus life.
            </span>
          </p>
        </motion.div>

        <div className="mobile-welcome-grid mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-7 lg:gap-4">
          {suggestions.map((item, index) => {
            const Icon = item.icon;

            return (
              <motion.button
                key={item.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: index * 0.04,
                  duration: 0.25,
                }}
                whileTap={{ scale: 0.96 }}
                onClick={() => sendMessage(item.prompt)}
                disabled={loading}
                className="mobile-welcome-card glass-card group relative flex min-w-0 flex-col items-start p-4 text-left disabled:opacity-50"
              >
                <div
                  className={`mobile-welcome-icon mb-2.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.bg}`}
                >
                  <Icon size={18} strokeWidth={1.8} className={item.color} />
                </div>

                <ArrowUpRight
                  size={15}
                  className="absolute top-3 right-3 text-slate-600 transition group-hover:text-blue-400"
                />

                <h3 className="text-sm font-semibold text-slate-100">
                  {item.title}
                </h3>

                <p className="mt-1 hidden text-xs leading-4 text-slate-400 sm:block">
                  {item.description}
                </p>
              </motion.button>
            );
          })}
        </div>

        <div className="mobile-quick-questions mt-5 flex flex-wrap items-center justify-center gap-2">
          {quickQuestions.map((question) => (
            <button
              key={question}
              onClick={() => sendMessage(question)}
              disabled={loading}
              className="rounded-full border border-white/8 bg-white/3 px-3 py-2.5 text-xs text-slate-400 transition hover:border-blue-400/25 hover:bg-blue-500/10 hover:text-blue-300"
            >
              {question}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
