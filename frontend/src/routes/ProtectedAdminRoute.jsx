import { Navigate, Outlet, useLocation } from "react-router-dom";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { useAdminAuthStore } from "../store/useAdminAuthStore";

const ProtectedAdminRoute = () => {
  const admin = useAdminAuthStore((state) => state.admin);
  const checked = useAdminAuthStore((state) => state.checked);

  const location = useLocation();

  if (!checked) {
    return (
      <div className="flex flex-1 min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-500/10">
            <ShieldCheck size={30} className="text-blue-400" />
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-400">
            <LoaderCircle size={17} className="animate-spin text-blue-400" />
            Verifying admin session...
          </div>
        </div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin-login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedAdminRoute;
