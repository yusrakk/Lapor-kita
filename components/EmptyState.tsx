type Props = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export const EmptyState = ({ title, description, action }: Props) => (
  <div className="card flex flex-col items-center justify-center p-12 text-center gap-4">
    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
      <svg className="w-7 h-7 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    </div>
    <div>
      <p className="text-base font-bold text-text">{title}</p>
      <p className="text-sm text-slate-500 mt-1 max-w-xs">{description}</p>
    </div>
    {action}
  </div>
);
