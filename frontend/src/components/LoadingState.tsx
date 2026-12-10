import React, { useState, useEffect } from 'react';
import { Check, Loader2 } from 'lucide-react';

interface LoadingStateProps {
  isApiDone?: boolean;
  onComplete?: () => void;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  isApiDone = false,
  onComplete,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [isAllDone, setIsAllDone] = useState(false);

  const steps = [
    'Extracting text and structure from your resume…',
    'Calibrating experience level and work history…',
    'Scoring ATS readiness and role matches…',
    'Identifying skill gaps and writing action items…',
  ];

  useEffect(() => {
    if (isApiDone) return;

    const timer = setInterval(() => {
      setActiveStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 2200);

    return () => clearInterval(timer);
  }, [isApiDone, steps.length]);

  useEffect(() => {
    if (!isApiDone) return;

    const stepTimer = setInterval(() => {
      setActiveStep((prev) => {
        if (prev < steps.length) {
          return prev + 1;
        }
        clearInterval(stepTimer);
        setIsAllDone(true);
        return prev;
      });
    }, 350);

    return () => clearInterval(stepTimer);
  }, [isApiDone, steps.length]);

  useEffect(() => {
    if (!isAllDone) return;

    const finishTimer = setTimeout(() => {
      onComplete?.();
    }, 700);

    return () => clearTimeout(finishTimer);
  }, [isAllDone, onComplete]);

  const progressFraction = isAllDone ? 1 : Math.min((activeStep + 0.35) / steps.length, 0.92);

  return (
    <div className="max-w-lg xl:max-w-xl mx-auto w-full px-4 sm:px-0 py-12">
      <div className="enter-panel bg-surface border border-rule rounded-xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(17,19,24,0.04),0_12px_28px_rgba(17,19,24,0.04)]">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0 transition-colors duration-200">
            {isAllDone ? (
              <Check size={18} strokeWidth={2.5} />
            ) : (
              <Loader2 size={18} className="animate-spin" />
            )}
          </div>
          <div>
            <h2 className="font-display text-2xl font-medium tracking-[-0.015em] leading-[1.2] text-ink">
              {isAllDone ? 'Dossier ready' : 'Analyzing your resume…'}
            </h2>
            <p className="text-xs text-ink-muted">
              {isAllDone
                ? 'All four evaluation checks complete.'
                : 'Running ATS and career evaluation…'}
            </p>
          </div>
        </div>

        <div className="h-1 w-full bg-canvas rounded-full overflow-hidden mb-5">
          <div
            className="h-full w-full bg-accent origin-left transition-transform duration-280 ease-[var(--ease-out)]"
            style={{ transform: `scaleX(${progressFraction})` }}
          />
        </div>

        <ol className="border-t border-rule divide-y divide-rule">
          {steps.map((step, idx) => {
            const isDone = idx < activeStep;
            const isActive = idx === activeStep && !isAllDone;

            return (
              <li
                key={idx}
                className="py-3.5 flex items-center gap-3 text-sm leading-[1.4]"
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 transition-[background-color,border-color,color,transform] duration-200 ease-[var(--ease-out)] ${
                    isDone
                      ? 'bg-accent text-white scale-100'
                      : isActive
                      ? 'border-2 border-accent text-accent scale-105'
                      : 'border border-rule-strong text-ink-subtle scale-100'
                  }`}
                >
                  {isDone ? <Check size={12} strokeWidth={2.5} /> : idx + 1}
                </span>
                <span
                  className={`transition-colors duration-200 ${
                    isDone
                      ? 'text-ink font-medium'
                      : isActive
                      ? 'text-ink font-medium'
                      : 'text-ink-subtle'
                  }`}
                >
                  {step}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};
