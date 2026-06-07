type Props = {
  steps: string[];
  activeStep: number;
};

export const Stepper = ({ steps, activeStep }: Props) => (
  <div className="flex flex-wrap gap-2 text-xs text-slate-500">
    {steps.map((step, index) => (
      <span
        key={step}
        className={`rounded-full px-3 py-1 ${
          index === activeStep ? "bg-primary text-white" : "bg-slate-100"
        }`}
      >
        {step}
      </span>
    ))}
  </div>
);
