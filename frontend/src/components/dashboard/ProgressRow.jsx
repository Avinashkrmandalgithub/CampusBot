const ProgressRow = ({ label, value, max = 1 }) => {
  const percent = max > 0 ? Math.min((value / max) * 100, 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4">
        <p title={label} className="truncate text-sm text-slate-300">
          {label}
        </p>

        <span className="shrink-0 text-xs font-semibold text-white">
          {value}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/6">
        <div
          className="h-full rounded-full bg-linear-to-r from-blue-600 to-cyan-400 transition-all duration-700"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressRow;
