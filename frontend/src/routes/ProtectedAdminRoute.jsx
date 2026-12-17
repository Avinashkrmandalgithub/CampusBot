import { Navigate, Outlet, useLocation } from "react-router-dom";

import { LoaderCircle, ShieldCheck, RefreshCw, WifiOff } from "lucide-react";

import { useAdminAuthStore } from "../store/useAdminAuthStore";

const ProtectedAdminRoute = () => {
  const { admin, checked, sessionError, checkAuth } = useAdminAuthStore();

  const location = useLocation();

  if (!checked) {
    return (
      <div className="flex min-h-[60dvh] flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/10">
            <ShieldCheck size={30} className="text-blue-400" />
          </div>

          <div
            role="status"
            className="flex items-center gap-2 text-sm text-slate-400"
          >
            <LoaderCircle size={17} className="animate-spin text-blue-400" />
            Verifying admin session...
          </div>
        </div>
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 px-5 text-center">
        <div className="rounded-2xl bg-amber-500/10 p-4">
          <WifiOff size={28} className="text-amber-400" />
        </div>

        <h2 className="text-lg font-semibold text-white">Connection problem</h2>

        <p className="text-sm text-slate-400">{sessionError}</p>

        <button
          onClick={checkAuth}
          className="primary-button flex items-center gap-2 px-5 py-3 text-sm"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin-login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedAdminRoute;
