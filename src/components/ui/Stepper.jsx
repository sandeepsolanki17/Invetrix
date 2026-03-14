import { Check } from 'lucide-react';

export default function Stepper({ steps = [], currentStep = 0 }) {
  return (
    <div className="flex items-center w-full">
      {steps.map((step, i) => {
        const isCompleted = i < currentStep;
        const isCurrent = i === currentStep;
        const isFuture = i > currentStep;
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            {/* Step circle */}
            <div className="flex flex-col items-center">
              <div className="relative">
                {isCurrent && (
                  <span className="absolute inset-0 rounded-full bg-accent/30 animate-pulse-ring" />
                )}
                <div
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10 relative
                    ${isCompleted ? 'bg-success text-white' : ''}
                    ${isCurrent ? 'bg-accent text-gray-900' : ''}
                    ${isFuture ? 'bg-brand-surface2 text-text-subtle border border-brand-border' : ''}
                  `}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : i + 1}
                </div>
              </div>
              <span className={`
                mt-2 text-xs font-medium whitespace-nowrap
                ${isCompleted ? 'text-success' : ''}
                ${isCurrent ? 'text-accent' : ''}
                ${isFuture ? 'text-text-subtle' : ''}
              `}>
                {step}
              </span>
            </div>
            {/* Connecting line */}
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mt-[-20px] ${i < currentStep ? 'bg-success' : 'bg-brand-border'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
