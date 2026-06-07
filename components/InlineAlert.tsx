type Tone = "danger" | "success" | "warning" | "info";

const TONE_STYLES: Record<Tone, { cls: string; icon: string }> = {
  danger:  { cls: "bg-red-50 border-red-200 text-red-700",    icon: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  success: { cls: "bg-green-50 border-green-200 text-green-700", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  warning: { cls: "bg-amber-50 border-amber-200 text-amber-700",  icon: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" },
  info:    { cls: "bg-blue-50 border-blue-200 text-blue-700",  icon: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
};

type Props = {
  tone: Tone;
  message: string;
};

export const InlineAlert = ({ tone, message }: Props) => {
  const { cls, icon } = TONE_STYLES[tone];
  return (
    <div className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${cls}`}>
      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
      </svg>
      {message}
    </div>
  );
};
