type Props = {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
};

export const FormField = ({ label, htmlFor, hint, error, children }: Props) => (
  <div className="space-y-1.5">
    <label htmlFor={htmlFor} className="label">{label}</label>
    {children}
    {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
    {error && <p className="text-xs text-danger font-medium">{error}</p>}
  </div>
);
