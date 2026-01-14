'use client';

import clsx from 'clsx';
import { useEffect, useRef } from 'react';

export type StepKey =
  | 'registration'
  | 'candidate'
  | 'address'
  | 'parents'
  | 'document'
  | 'emergency'
  | 'other'
  | 'registfee';

type StepIndicatorProps = {
  activeKey: StepKey;
  onStepChange?: (key: StepKey) => void;
};

const STEPS: { key: StepKey; label: string }[] = [
  { key: 'registration', label: 'Registration' },
  { key: 'candidate', label: 'Candidate' },
  { key: 'address', label: 'Address' },
  { key: 'parents', label: 'Parents' },
  { key: 'document', label: 'Document' },
  { key: 'emergency', label: 'Emergency' },
  { key: 'other', label: 'Other' },
  { key: 'registfee', label: 'Regist Fee'},
];

export default function StepIndicator({
  activeKey,
  onStepChange,
}: StepIndicatorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<Record<StepKey, HTMLButtonElement | null>>(
    {} as Record<StepKey, HTMLButtonElement | null>
  );

  useEffect(() => {
    const activeEl = stepRefs.current[activeKey];
    if (!activeEl) return;

    activeEl.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [activeKey]);

  return (
    <div
      ref={containerRef}
      className="w-full hover-scrollbar scroll-smooth"
    >
      <div className="flex items-center gap-3 min-w-max px-1">
        {STEPS.map((step, index) => {
          const isActive = step.key === activeKey;

          return (
            <div key={step.key} className="flex items-center gap-3">
              <button
                ref={(el) => {
                  stepRefs.current[step.key] = el;
                }}
                type="button"
                onClick={() => onStepChange?.(step.key)}
                className={clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium whitespace-nowrap transition',
                  isActive
                    ? 'bg-blue-50 border-blue-500 text-blue-600'
                    : 'bg-gray-100 border-gray-300 text-gray-500',
                  !onStepChange && 'cursor-default'
                )}
              >
                <span
                  className={clsx(
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                    isActive
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-300 text-gray-600'
                  )}
                >
                  {index + 1}
                </span>
                {step.label}
              </button>

              {index < STEPS.length - 1 && (
                <div className="h-px w-6 bg-gray-300" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
