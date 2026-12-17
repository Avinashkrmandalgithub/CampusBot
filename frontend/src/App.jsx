import { useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Loader2 } from "lucide-react";

import { useAdminAuthStore } from "./store/useAdminAuthStore";
import { useSettingsStore } from "./store/useSettingsStore";

import CampusBotLayout from "./layouts/CampusBotLayout";
import ProtectedAdminRoute from "./routes/ProtectedAdminRoute";

const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const FaqPage = lazy(() => import("./pages/FaqPage"));
const NewsPage = lazy(() => import("./pages/NewsPage"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

const UniversityInfoPage = lazy(() => import("./pages/UniversityInfoPage"));

const PageLoader = () => (
  <div
    role="status"
    className="flex min-h-[60dvh] w-full flex-1 flex-col items-center justify-center gap-4"
  >
    <div className="rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4">
      <Loader2 size={28} className="animate-spin text-blue-400" />
    </div>

    <p className="text-sm text-slate-400">Loading CampusBot...</p>
  </div>
);

const loadPage = (page) => (
  <Suspense fallback={<PageLoader />}>{page}</Suspense>
);

function App() {
  const checkAuth = useAdminAuthStore((state) => state.checkAuth);

  const animations = useSettingsStore((state) => state.animations);

  useEffect(() => {
    document.documentElement.dataset.animations = animations ? "on" : "off";
  }, [animations]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <MotionConfig reducedMotion={animations ? "user" : "always"}>
      <Routes>
        <Route path="/admin-login" element={loadPage(<AdminLoginPage />)} />

        <Route path="/" element={<CampusBotLayout />}>
          <Route index element={<Navigate to="/chat" replace />} />

          <Route path="chat" element={loadPage(<ChatPage />)} />

          <Route path="settings" element={loadPage(<SettingsPage />)} />

          <Route element={<ProtectedAdminRoute />}>
            <Route path="dashboard" element={loadPage(<DashboardPage />)} />

            <Route path="faqs" element={loadPage(<FaqPage />)} />

            <Route path="news" element={loadPage(<NewsPage />)} />

            <Route path="events" element={loadPage(<EventsPage />)} />

            <Route
              path="university"
              element={loadPage(<UniversityInfoPage />)}
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/chat" replace />} />
      </Routes>
    </MotionConfig>
  );
}

export default App;
