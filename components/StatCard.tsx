type Props = {
  label: string;
  value: string | number;
  helper?: string;
  icon?: string;
  color?: "blue" | "amber" | "green" | "purple" | "slate";
};

const COLOR_MAP = {
  blue:   "bg-blue-50 text-blue-600",
  amber:  "bg-amber-50 text-amber-600",
  green:  "bg-green-50 text-green-600",
  purple: "bg-purple-50 text-purple-600",
  slate:  "bg-slate-100 text-slate-600",
};

export const StatCard = ({ label, value, helper, icon, color = "blue" }: Props) => (
  <div className="card p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-text mt-1">{value}</p>
        {helper && <p className="text-xs text-slate-400 mt-0.5">{helper}</p>}
      </div>
      {icon && (
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${COLOR_MAP[color]}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
          </svg>
        </div>
      )}
    </div>
  </div>
);
