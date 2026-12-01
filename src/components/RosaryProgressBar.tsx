import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  MysteryCycleId,
  ROSARY_CYCLES,
  RosaryStep,
} from '../data/rosary';

interface RosaryProgressBarProps {
  steps: RosaryStep[];
  cycleId: MysteryCycleId;
  activeStepIndex: number;
  isResumedSession?: boolean;
  variant?: 'standalone' | 'docked';
  onSelectStep: (stepIndex: number) => void;
  onResetRosary: () => void;
}

const DECADE_START_STEPS: Record<number, number> = {
  1: 5,
  2: 16,
  3: 27,
  4: 38,
  5: 49,
};

interface SegmentSpec {
  id: string;
  label: string;
  shortLabel: string;
  startStep: number;
  endStep: number; // inclusive
  jumpStep: number;
  decadeNumber: number; // 0 = opening, 1..5 = decades, 6 = closing
}

const SEGMENTS: SegmentSpec[] = [
  {
    id: 'opening',
    label: 'Opening',
    shortLabel: 'Intro',
    startStep: 0,
    endStep: 4,
    jumpStep: 0,
    decadeNumber: 0,
  },
  {
    id: 'decade-1',
    label: 'Decade 1',
    shortLabel: 'I',
    startStep: 5,
    endStep: 15,
    jumpStep: 5,
    decadeNumber: 1,
  },
  {
    id: 'decade-2',
    label: 'Decade 2',
    shortLabel: 'II',
    startStep: 16,
    endStep: 26,
    jumpStep: 16,
    decadeNumber: 2,
  },
  {
    id: 'decade-3',
    label: 'Decade 3',
    shortLabel: 'III',
    startStep: 27,
    endStep: 37,
    jumpStep: 27,
    decadeNumber: 3,
  },
  {
    id: 'decade-4',
    label: 'Decade 4',
    shortLabel: 'IV',
    startStep: 38,
    endStep: 48,
    jumpStep: 38,
    decadeNumber: 4,
  },
  {
    id: 'decade-5',
    label: 'Decade 5',
    shortLabel: 'V',
    startStep: 49,
    endStep: 59,
    jumpStep: 49,
    decadeNumber: 5,
  },
  {
    id: 'closing',
    label: 'Closing',
    shortLabel: 'Close',
    startStep: 60,
    endStep: 60,
    jumpStep: 60,
    decadeNumber: 6,
  },
];

export const RosaryProgressBar: React.FC<RosaryProgressBarProps> = ({
  steps,
  cycleId,
  activeStepIndex,
  isResumedSession = false,
  variant = 'standalone',
  onSelectStep,
  onResetRosary,
}) => {
  const cycle = ROSARY_CYCLES[cycleId];
  const currentStep = steps[activeStepIndex] ?? steps[0];
  const totalSteps = steps.length;
  const totalBeadsRemaining = Math.max(0, totalSteps - 1 - activeStepIndex);
  const completionPct = Math.round((activeStepIndex / (totalSteps - 1)) * 100);

  const inOpening = activeStepIndex <= 4;
  const inClosing = activeStepIndex >= 60;
  const inDecade = !inOpening && !inClosing;
  const activeDecadeNum = inDecade ? currentStep.decadeIndex : 0;

  let beadsRemainingInSection = 0;
  let decadeProgressPct = 0;
  let sectionProgressLabel = '';
  let remainingSummary = '';

  if (inOpening) {
    beadsRemainingInSection = 4 - activeStepIndex;
    decadeProgressPct = Math.round(((activeStepIndex + 1) / 5) * 100);
    sectionProgressLabel = `Opening Progress: ${decadeProgressPct}% (${
      activeStepIndex + 1
    }/5)`;
    remainingSummary =
      beadsRemainingInSection === 0
        ? 'Final opening bead before Decade 1'
        : `${beadsRemainingInSection} opening ${
            beadsRemainingInSection === 1 ? 'bead' : 'beads'
          } remaining before Decade 1`;
  } else if (inClosing) {
    beadsRemainingInSection = 0;
    decadeProgressPct = 100;
    sectionProgressLabel = 'Closing Prayers: 100%';
    remainingSummary = 'Closing prayers · Rosary complete';
  } else {
    const decadeStartStep = DECADE_START_STEPS[activeDecadeNum];
    const decadeEndStep = decadeStartStep + 10;
    const stepInDecade = activeStepIndex - decadeStartStep + 1; // 1..11
    decadeProgressPct = Math.round((stepInDecade / 11) * 100);
    sectionProgressLabel = `Decade ${activeDecadeNum} Progress: ${decadeProgressPct}% (${stepInDecade}/11 beads)`;
    beadsRemainingInSection = Math.max(0, decadeEndStep - activeStepIndex);

    if (currentStep.beadKind === 'pater') {
      remainingSummary = `10 Hail Mary beads remaining in Decade ${activeDecadeNum}`;
    } else if (beadsRemainingInSection === 0) {
      remainingSummary =
        activeDecadeNum < 5
          ? `Final bead of Decade ${activeDecadeNum} · Decade ${
              activeDecadeNum + 1
            } next`
          : 'Final bead of Decade 5 · Closing prayers next';
    } else {
      remainingSummary = `${beadsRemainingInSection} Hail Mary ${
        beadsRemainingInSection === 1 ? 'bead' : 'beads'
      } remaining in Decade ${activeDecadeNum}`;
    }
  }

  const activeDecadeSteps = inDecade
    ? steps.slice(
        DECADE_START_STEPS[activeDecadeNum],
        DECADE_START_STEPS[activeDecadeNum] + 11
      )
    : [];

  const isDocked = variant === 'docked';

  return (
    <section
      aria-label="Rosary Decade and Bead Progress"
      className={
        isDocked
          ? 'bg-[#FBF9F5] px-3.5 py-3.5 sm:px-6 space-y-3'
          : 'border border-[#E3DBCE] rounded-xl bg-[#F4EFE6]/85 p-4 sm:p-5 space-y-4'
      }
    >
      {/* Top Row: Decade & Remaining Beads Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] uppercase tracking-[0.13em] text-[#57534E] font-medium">
            <span className="text-[#991B1B] font-semibold">
              {inOpening
                ? 'Opening Prayers'
                : inClosing
                ? 'Closing Prayers'
                : `Decade ${activeDecadeNum} of 5`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{remainingSummary}</span>
            {isResumedSession && activeStepIndex > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#14532D] font-semibold normal-case tracking-normal">
                  Resumed
                </span>
              </>
            )}
          </div>
          {!isDocked && (
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1C1917] leading-snug">
              {inDecade && currentStep.mystery
                ? `${currentStep.mystery.title} — ${currentStep.shortCountLabel}`
                : currentStep.shortCountLabel}
            </h3>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-[#1C1917] tabular-nums">
            {totalBeadsRemaining} {totalBeadsRemaining === 1 ? 'bead' : 'beads'} left ·{' '}
            {completionPct}%
          </span>
          {!isDocked && activeStepIndex > 0 && (
            <button
              type="button"
              onClick={onResetRosary}
              title="Reset Rosary to the Crucifix"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-white transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restart</span>
            </button>
          )}
        </div>
      </div>

      {/* 7-Segment Visual Rosary Progress Bar (Opening + 5 Decades + Closing) */}
      <div className="space-y-2">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={totalSteps - 1}
          aria-valuenow={activeStepIndex}
          aria-label={`${cycle.name} progress: ${completionPct}%`}
          className="grid grid-cols-7 gap-1 sm:gap-1.5"
        >
          {SEGMENTS.map((seg) => {
            const segLength = seg.endStep - seg.startStep + 1;
            let fillPct = 0;
            if (activeStepIndex > seg.endStep) {
              fillPct = 100;
            } else if (activeStepIndex >= seg.startStep) {
              fillPct = Math.round(
                ((activeStepIndex - seg.startStep + 1) / segLength) * 100
              );
            }
            const isCurrent =
              activeStepIndex >= seg.startStep && activeStepIndex <= seg.endStep;

            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => onSelectStep(seg.jumpStep)}
                title={`Jump to ${seg.label}`}
                className="group text-left space-y-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
              >
                <div className="h-2.5 w-full rounded-full bg-[#E3DBCE] overflow-hidden border border-[#D6CEBE]">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isCurrent
                        ? 'bg-[#991B1B]'
                        : fillPct === 100
                        ? 'bg-[#1C1917]'
                        : 'bg-transparent'
                    }`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
                <span
                  className={`block text-center text-[10px] sm:text-[11px] font-medium transition-colors tabular-nums ${
                    isCurrent
                      ? 'text-[#991B1B] font-semibold'
                      : fillPct === 100
                      ? 'text-[#1C1917]'
                      : 'text-[#57534E] group-hover:text-[#1C1917]'
                  }`}
                >
                  <span className="hidden sm:inline">{seg.label}</span>
                  <span className="sm:hidden">{seg.shortLabel}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Decade Progress Meter & Individual Bead Pips */}
      <div className="pt-2 border-t border-[#E3DBCE] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <span className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium tabular-nums">
          {sectionProgressLabel}
        </span>

        {inDecade && activeDecadeSteps.length > 0 && (
          <div
            className="flex items-center gap-2 sm:gap-1.5 flex-wrap"
            role="group"
            aria-label={`Decade ${activeDecadeNum} individual beads`}
          >
            {activeDecadeSteps.map((st) => {
              const isCurrent = st.stepIndex === activeStepIndex;
              const isCompleted = st.stepIndex < activeStepIndex;
              const isPater = st.beadKind === 'pater';
              return (
                <button
                  key={st.stepIndex}
                  type="button"
                  onClick={() => onSelectStep(st.stepIndex)}
                  title={st.shortCountLabel}
                  aria-label={st.shortCountLabel}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`rounded-full border transition-all ${
                    isPater ? 'w-5 h-5' : 'w-4 h-4 sm:w-3.5 sm:h-3.5'
                  } ${
                    isCurrent
                      ? 'bg-[#991B1B] border-[#1C1917] scale-125 ring-2 ring-[#991B1B]/25'
                      : isCompleted
                      ? 'bg-[#B45309] border-[#78350F]'
                      : 'bg-[#FBF9F5] border-[#A8A29E] hover:border-[#1C1917]'
                  }`}
                />
              );
            })}
          </div>
        )}

        <span className="text-xs font-medium text-[#1C1917] tabular-nums">
          {inDecade
            ? currentStep.aveNumberInDecade
              ? `${currentStep.aveNumberInDecade} / 10 Hail Marys`
              : 'Our Father'
            : inOpening
            ? `Opening ${activeStepIndex + 1} / 5`
            : 'Closing Medal'}
        </span>
      </div>
    </section>
  );
};
