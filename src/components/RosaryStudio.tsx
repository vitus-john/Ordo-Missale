import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Eye,
  Languages,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  buildRosarySequence,
  getRecommendedMysterySet,
  MysteryCycleId,
  ROSARY_CYCLE_ORDER,
  ROSARY_CYCLES,
  ROSARY_LEARN_STAGES,
  RosaryMystery,
} from '../data/rosary';
import {
  ROSARY_FINISH_OPTIONS,
  Rosary3DScene,
  RosaryCameraPreset,
  RosaryMaterialFinish,
} from './Rosary3DScene';
import { RosaryAnatomyDiagram, RosaryMysteryPicture } from './RosaryArtwork';
import { RosaryAudioPlayer } from './RosaryAudioPlayer';
import { RosaryProgressBar } from './RosaryProgressBar';

type RosarySubView = 'pray' | 'mysteries' | 'learn';

interface RosaryStudioProps {
  selectedDate: Date;
  proseClass: string;
  cycleId: MysteryCycleId;
  activeStepIndex: number;
  finish: RosaryMaterialFinish;
  autoPray: boolean;
  isResumedSession?: boolean;
  onSetAutoPray: (enabled: boolean) => void;
  onChangeCycle: (cycle: MysteryCycleId) => void;
  onChangeStep: (stepIndex: number) => void;
  onChangeFinish: (finish: RosaryMaterialFinish) => void;
  onResetRosary: () => void;
}

const GUIDE_IMAGE_URL = '/src/assets/images/rosary_how_to_pray_guide_1795959636645.jpg';

const DECADE_START_STEPS: Record<number, number> = {
  1: 5,
  2: 16,
  3: 27,
  4: 38,
  5: 49,
};

const CAMERA_PRESETS: Array<{ id: RosaryCameraPreset; label: string }> = [
  { id: 'full', label: 'Full Rosary' },
  { id: 'active', label: 'Focus Bead' },
  { id: 'crucifix', label: 'Crucifix' },
];

export const RosaryStudio: React.FC<RosaryStudioProps> = ({
  selectedDate,
  proseClass,
  cycleId,
  activeStepIndex,
  finish,
  autoPray,
  isResumedSession = false,
  onSetAutoPray,
  onChangeCycle,
  onChangeStep,
  onChangeFinish,
  onResetRosary,
}) => {
  const recommendedCycle = useMemo(
    () => getRecommendedMysterySet(selectedDate),
    [selectedDate]
  );

  const [subView, setSubView] = useState<RosarySubView>('pray');
  const [cameraPreset, setCameraPreset] = useState<RosaryCameraPreset>('full');
  const [simpleTextMode, setSimpleTextMode] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [showLatin, setShowLatin] = useState<boolean>(false);

  const [mysteryFilter, setMysteryFilter] = useState<'all' | MysteryCycleId>('all');
  const [learnStage, setLearnStage] = useState<number>(1);
  const [learnAutoAnimate, setLearnAutoAnimate] = useState<boolean>(false);
  const [guideImgFailed, setGuideImgFailed] = useState<boolean>(false);

  const touchStartXRef = useRef<number | null>(null);

  const activeCycle = ROSARY_CYCLES[cycleId];
  const steps = useMemo(() => buildRosarySequence(cycleId), [cycleId]);
  const currentStep = steps[activeStepIndex] ?? steps[0];
  const currentMystery: RosaryMystery =
    currentStep.mystery ?? activeCycle.mysteries[0];

  // Animated beginner guide walkthrough
  useEffect(() => {
    if (!learnAutoAnimate || reducedMotion || subView !== 'learn') return;
    const timer = window.setInterval(() => {
      setLearnStage((prev) => (prev >= 8 ? 1 : prev + 1));
    }, 3400);
    return () => window.clearInterval(timer);
  }, [learnAutoAnimate, reducedMotion, subView]);

  const handleStepDelta = (delta: number) => {
    onChangeStep(Math.max(0, Math.min(steps.length - 1, activeStepIndex + delta)));
  };

  const handleJumpToMystery = (targetCycle: MysteryCycleId, decadeNumber: number) => {
    onSetAutoPray(false);
    onChangeCycle(targetCycle);
    onChangeStep(DECADE_START_STEPS[decadeNumber] ?? 5);
    setSubView('pray');
  };

  const filteredMysteries = useMemo(() => {
    if (mysteryFilter === 'all') {
      return ROSARY_CYCLE_ORDER.flatMap((id) => ROSARY_CYCLES[id].mysteries);
    }
    return ROSARY_CYCLES[mysteryFilter].mysteries;
  }, [mysteryFilter]);

  const [localNow, setLocalNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setLocalNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const activeLearnData =
    ROSARY_LEARN_STAGES.find((s) => s.stage === learnStage) ?? ROSARY_LEARN_STAGES[0];

  const isViewingLocalToday =
    selectedDate.getFullYear() === localNow.getFullYear() &&
    selectedDate.getMonth() === localNow.getMonth() &&
    selectedDate.getDate() === localNow.getDate();

  const localDaySummary = useMemo(() => {
    const datePart = selectedDate.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
    if (!isViewingLocalToday) {
      return `${datePart} · ${ROSARY_CYCLES[recommendedCycle].name}`;
    }
    const timePart = localNow.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    });
    return `${datePart} · ${timePart} · ${ROSARY_CYCLES[recommendedCycle].name}`;
  }, [selectedDate, isViewingLocalToday, localNow, recommendedCycle]);

  return (
    <div className="max-w-[1320px] mx-auto space-y-6">
      {/* Centralized Mature Header */}
      <header className="text-center pb-5 border-b border-[#E3DBCE] space-y-4">
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
            {localDaySummary}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight [text-wrap:balance]">
            The Holy Rosary
          </h1>
          {subView === 'pray' && cycleId !== recommendedCycle && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  onSetAutoPray(false);
                  onChangeCycle(recommendedCycle);
                  onChangeStep(0);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#991B1B] hover:bg-white transition-colors"
              >
                <span>
                  Sync to {selectedDate.toLocaleDateString(undefined, { weekday: 'long' })}’s{' '}
                  {ROSARY_CYCLES[recommendedCycle].name}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Centered Section Switcher */}
        <div className="flex flex-col items-center gap-3">
          <div
            role="tablist"
            aria-label="Rosary sections"
            className="w-full max-w-md sm:w-auto grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'pray'}
              onClick={() => setSubView('pray')}
              className={`min-h-[44px] sm:min-h-[40px] px-2 sm:px-4 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                subView === 'pray'
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#44403C] hover:text-[#1C1917]'
              }`}
            >
              Pray &amp; Listen
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'mysteries'}
              onClick={() => setSubView('mysteries')}
              className={`min-h-[44px] sm:min-h-[40px] px-2 sm:px-4 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                subView === 'mysteries'
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#44403C] hover:text-[#1C1917]'
              }`}
            >
              20 Mysteries
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subView === 'learn'}
              onClick={() => setSubView('learn')}
              className={`min-h-[44px] sm:min-h-[40px] px-2 sm:px-4 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                subView === 'learn'
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#44403C] hover:text-[#1C1917]'
              }`}
            >
              How to Pray
            </button>
          </div>

          {/* Mystery Cycle Selector (Centered directly beneath tabs in Pray view) */}
          {subView === 'pray' && (
            <div
              role="group"
              aria-label="Select Rosary mystery cycle"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-2xl"
            >
              {ROSARY_CYCLE_ORDER.map((id) => {
                const c = ROSARY_CYCLES[id];
                const isSelected = cycleId === id;
                const isToday = recommendedCycle === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      onSetAutoPray(false);
                      onChangeCycle(id);
                      onChangeStep(0);
                    }}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-center transition-colors ${
                      isSelected
                        ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                        : 'bg-[#FBF9F5] text-[#1C1917] border-[#E3DBCE] hover:bg-[#F4EFE6]'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="text-xs font-semibold whitespace-nowrap">
                        {c.name.replace(' Mysteries', '')}
                      </span>
                      {isToday && (
                        <span
                          className={`text-[10px] uppercase tracking-wider font-semibold ${
                            isSelected ? 'text-[#FDE68A]' : 'text-[#991B1B]'
                          }`}
                        >
                          Today
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        isSelected ? 'text-[#D6CEBE]' : 'text-[#57534E]'
                      }`}
                    >
                      {c.shortDays}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* SUB-VIEW 1: BALANCED 2-COLUMN MATURE CONSOLE (LEFT) + PRAYER & MYSTERY COMPANION (RIGHT) */}
      {subView === 'pray' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (7/12): Cohesive 3D Rosary + Human Voice Console + Scene Controls + Progress */}
          <section
            aria-label="Interactive Rosary and Audio Dashboard"
            className="lg:col-span-7 rounded-2xl border border-[#E3DBCE] bg-[#FBF9F5] overflow-hidden shadow-xs"
          >
            {/* 1. Uncluttered 3D Rosary Canvas OR Simple Text Bead Track */}
            {!simpleTextMode ? (
              <Rosary3DScene
                steps={steps}
                activeStepIndex={activeStepIndex}
                finish={finish}
                autoPray={autoPray}
                reducedMotion={reducedMotion}
                variant="docked"
                cameraPreset={cameraPreset}
                hideCanvasControls
                onChangeFinish={onChangeFinish}
                onSelectStep={(idx) => {
                  onSetAutoPray(false);
                  onChangeStep(idx);
                }}
                onStepDelta={(delta) => {
                  onSetAutoPray(false);
                  handleStepDelta(delta);
                }}
                onToggleAutoPray={() => onSetAutoPray(!autoPray)}
                onResetRosary={() => {
                  onSetAutoPray(false);
                  onResetRosary();
                }}
              />
            ) : (
              <div className="border-b border-[#E3DBCE] bg-[#1B1917] text-[#FBF9F5] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#FDE68A] font-medium tabular-nums">
                      Simple Text Mode · Step {activeStepIndex + 1} of {steps.length}
                    </p>
                    <h2 className="font-display text-2xl font-semibold">
                      {currentStep.shortCountLabel}
                    </h2>
                  </div>
                </div>

                {/* Linear Clickable Bead Track */}
                <div className="flex flex-wrap items-center gap-2">
                  {steps.map((st) => {
                    const isActive = st.stepIndex === activeStepIndex;
                    const isDone = st.stepIndex < activeStepIndex;
                    const isLarge = st.beadKind !== 'ave';
                    return (
                      <button
                        key={st.stepIndex}
                        type="button"
                        onClick={() => {
                          onSetAutoPray(false);
                          onChangeStep(st.stepIndex);
                        }}
                        title={st.shortCountLabel}
                        aria-label={`Jump to ${st.shortCountLabel}`}
                        className={`rounded-full border transition-all ${
                          isLarge ? 'w-6 h-6' : 'w-4 h-4'
                        } ${
                          isActive
                            ? 'bg-[#991B1B] border-[#FDE68A] scale-125'
                            : isDone
                            ? 'bg-[#B45309] border-[#FDE68A]/50'
                            : 'bg-[#292524] border-white/30 hover:border-white'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. Audio Playback & Human Voice Toggle Group */}
            <RosaryAudioPlayer
              steps={steps}
              currentStep={currentStep}
              currentMystery={currentMystery}
              totalSteps={steps.length}
              automaticMode={autoPray}
              variant="docked"
              onSetAutomaticMode={onSetAutoPray}
              onStepDelta={handleStepDelta}
              onResetRosary={() => {
                onSetAutoPray(false);
                onResetRosary();
              }}
            />

            {/* 3. Aligned 3D View, Bead Finish & Display Accessibility Console Strip */}
            <div
              role="region"
              aria-label="3D Scene and Reading Controls"
              className="border-b border-[#E3DBCE] bg-[#FBF9F5] px-3.5 py-3.5 sm:px-6 space-y-2.5"
            >
              {/* Row 1: 3D View & Bead Colors stretched evenly to match Row 2 */}
              <div className="grid grid-cols-1 md:grid-cols-[152px_1fr] lg:grid-cols-1 xl:grid-cols-[156px_1fr] gap-2 md:gap-4 lg:gap-2 xl:gap-4 items-center">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-semibold">
                  3D View &amp; Colors
                </span>

                <div
                  className={`grid grid-cols-1 sm:grid-cols-12 gap-2 transition-opacity ${
                    simpleTextMode ? 'opacity-45 pointer-events-none' : ''
                  }`}
                >
                  <div
                    role="group"
                    aria-label="3D Camera View"
                    className="sm:col-span-7 grid grid-cols-3 gap-1 p-1 min-h-[44px] sm:h-10 rounded-lg bg-[#F4EFE6] border border-[#E3DBCE]"
                  >
                    {CAMERA_PRESETS.map((preset) => {
                      const isSelected = cameraPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          disabled={simpleTextMode}
                          onClick={() => setCameraPreset(preset.id)}
                          aria-pressed={isSelected}
                          className={`h-full w-full inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap min-w-0 ${
                            isSelected
                              ? 'bg-[#1C1917] text-[#FBF9F5]'
                              : 'text-[#44403C] hover:text-[#1C1917]'
                          }`}
                        >
                          {preset.id === 'full' && (
                            <Camera className="w-3.5 h-3.5 shrink-0 hidden sm:inline" aria-hidden="true" />
                          )}
                          <span className="truncate">{preset.label.replace(' Rosary', '')}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    role="group"
                    aria-label="Rosary Bead Material"
                    className="sm:col-span-5 grid grid-cols-4 gap-1 p-1 min-h-[44px] sm:h-10 rounded-lg bg-[#F4EFE6] border border-[#E3DBCE]"
                  >
                    {ROSARY_FINISH_OPTIONS.map((opt) => {
                      const isSelected = finish === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={simpleTextMode}
                          onClick={() => onChangeFinish(opt.id)}
                          title={opt.label}
                          aria-label={opt.label}
                          aria-pressed={isSelected}
                          className={`h-full w-full flex items-center justify-center rounded-md transition-colors ${
                            isSelected
                              ? 'bg-[#1C1917]/10 ring-1 ring-[#1C1917]'
                              : 'hover:bg-white/70'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full border ${
                              isSelected
                                ? 'border-[#1C1917] scale-110'
                                : 'border-[#57534E]/50'
                            }`}
                            style={{ backgroundColor: opt.swatchHex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 2: Display & Accessibility aligned directly with Row 1 */}
              <div className="pt-2.5 border-t border-[#E3DBCE]/70 grid grid-cols-1 md:grid-cols-[152px_1fr] lg:grid-cols-1 xl:grid-cols-[156px_1fr] gap-2 md:gap-4 lg:gap-2 xl:gap-4 items-center">
                <span className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-semibold">
                  Display &amp; Accessibility
                </span>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSimpleTextMode((prev) => !prev)}
                    aria-pressed={simpleTextMode}
                    className={`min-h-[44px] sm:h-10 inline-flex items-center justify-center gap-1.5 px-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap min-w-0 ${
                      simpleTextMode
                        ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                        : 'bg-[#F4EFE6] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{simpleTextMode ? '3D View' : 'Simple'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReducedMotion((prev) => !prev)}
                    aria-pressed={reducedMotion}
                    className={`min-h-[44px] sm:h-10 inline-flex items-center justify-center gap-1.5 px-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap min-w-0 ${
                      reducedMotion
                        ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                        : 'bg-[#F4EFE6] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{reducedMotion ? 'Calm' : 'Motion'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLatin((prev) => !prev)}
                    aria-pressed={showLatin}
                    className={`min-h-[44px] sm:h-10 inline-flex items-center justify-center gap-1.5 px-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap min-w-0 ${
                      showLatin
                        ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                        : 'bg-[#F4EFE6] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                    }`}
                  >
                    <Languages className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">Latin</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Decade & Remaining Beads Progress Strip */}
            <RosaryProgressBar
              steps={steps}
              cycleId={cycleId}
              activeStepIndex={activeStepIndex}
              isResumedSession={isResumedSession}
              variant="docked"
              onSelectStep={(idx) => {
                onSetAutoPray(false);
                onChangeStep(idx);
              }}
              onResetRosary={() => {
                onSetAutoPray(false);
                onResetRosary();
              }}
            />
          </section>

          {/* Right Column (5/12): Companion Active Prayer + Current Mystery Meditation */}
          <div
            className="lg:col-span-5 space-y-5"
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
              const diff = endX - touchStartXRef.current;
              touchStartXRef.current = null;
              if (Math.abs(diff) > 48) {
                handleStepDelta(diff < 0 ? 1 : -1);
              }
            }}
          >
            {/* Active Prayer Card */}
            <section
              aria-label="Active Rosary Prayer"
              className="border border-[#E3DBCE] rounded-2xl bg-[#FBF9F5] p-4 sm:p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E3DBCE]">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
                      {currentStep.sectionLabel}
                    </p>
                    <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                      {currentStep.primaryPrayer.title}
                    </h2>
                  </div>
                  {currentStep.aveNumberInDecade && (
                    <span className="text-sm font-semibold text-[#991B1B] tabular-nums">
                      Bead {currentStep.aveNumberInDecade} / 10
                    </span>
                  )}
                </div>

                <p className="font-missal italic text-sm text-[#991B1B]">
                  {currentStep.instruction}
                </p>

                {currentStep.secondaryPrayers &&
                  currentStep.secondaryPrayers.map((sec) => (
                    <div
                      key={sec.id}
                      className="rounded-lg bg-[#F4EFE6] border border-[#E3DBCE] px-4 py-3 space-y-1"
                    >
                      <p className="text-xs uppercase tracking-[0.12em] font-semibold text-[#57534E]">
                        {sec.title}
                      </p>
                      <p className="font-missal text-sm text-[#1C1917] leading-relaxed">
                        {sec.english}
                      </p>
                      {showLatin && sec.latin && (
                        <p className="font-missal italic text-xs text-[#57534E]">
                          {sec.latin}
                        </p>
                      )}
                    </div>
                  ))}

                <div className="space-y-3">
                  <p className={`font-missal text-[#1C1917] ${proseClass}`}>
                    {currentStep.primaryPrayer.english}
                  </p>
                  {showLatin && currentStep.primaryPrayer.latin && (
                    <p className="font-missal italic text-sm text-[#57534E] leading-relaxed pt-2 border-t border-[#E3DBCE]/70">
                      {currentStep.primaryPrayer.latin}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E3DBCE] flex items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => handleStepDelta(-1)}
                  disabled={activeStepIndex <= 0}
                  className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#E3DBCE] bg-[#F4EFE6] text-xs font-medium text-[#1C1917] hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>Previous</span>
                </button>

                <span className="text-xs text-[#57534E] hidden sm:inline text-center">
                  Click any bead or swipe to move
                </span>

                <button
                  type="button"
                  onClick={() => handleStepDelta(1)}
                  disabled={activeStepIndex >= steps.length - 1}
                  className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1C1917] text-xs font-medium text-[#FBF9F5] hover:bg-[#292524] disabled:opacity-40 transition-colors whitespace-nowrap"
                >
                  <span>
                    {activeStepIndex === steps.length - 1
                      ? 'Rosary Complete'
                      : 'Next Bead'}
                  </span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </section>

            {/* Current Mystery Artwork & Reflection */}
            <aside
              aria-label="Current Mystery Meditation"
              className="border border-[#E3DBCE] rounded-2xl bg-[#F4EFE6] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-4">
                <RosaryMysteryPicture
                  mystery={currentMystery}
                  reducedMotion={reducedMotion}
                />

                <div className="space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
                      Fruit · {currentMystery.fruit}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubView('mysteries')}
                      className="text-xs font-semibold text-[#991B1B] hover:underline whitespace-nowrap"
                    >
                      All 20 Mysteries →
                    </button>
                  </div>
                  <p className="font-missal italic text-sm text-[#1C1917]">
                    {currentMystery.scriptureQuote}
                  </p>
                  <p className="text-xs text-[#44403C] leading-relaxed">
                    {currentMystery.reflection}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E3DBCE] text-xs text-[#57534E]">
                <strong className="text-[#1C1917]">Intention focus:</strong>{' '}
                {currentMystery.prayerGuidance}
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: ALL 20 MYSTERIES & ANIMATED BIBLICAL EVENTS */}
      {subView === 'mysteries' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter mysteries by cycle"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F4EFE6] border border-[#E3DBCE] rounded-lg"
            >
              <button
                type="button"
                onClick={() => setMysteryFilter('all')}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  mysteryFilter === 'all'
                    ? 'bg-[#1C1917] text-[#FBF9F5]'
                    : 'text-[#44403C] hover:text-[#1C1917]'
                }`}
              >
                All 20 Events
              </button>
              {ROSARY_CYCLE_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMysteryFilter(id)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    mysteryFilter === id
                      ? 'bg-[#1C1917] text-[#FBF9F5]'
                      : 'text-[#44403C] hover:text-[#1C1917]'
                  }`}
                >
                  {ROSARY_CYCLES[id].name.replace(' Mysteries', '')} (5)
                </button>
              ))}
            </div>
            <p className="text-xs text-[#57534E]">
              Every decade includes sacred artwork, Scripture passage, reflection, and animated event visuals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredMysteries.map((m) => {
              const cycle = ROSARY_CYCLES[m.cycle];
              return (
                <article
                  key={m.id}
                  className="border border-[#E3DBCE] rounded-2xl bg-[#F4EFE6]/60 overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-5 space-y-4">
                    <RosaryMysteryPicture
                      mystery={m}
                      reducedMotion={reducedMotion}
                    />

                    <div>
                      <p className="text-[11px] uppercase tracking-[0.12em] text-[#57534E] font-medium">
                        {cycle.name} · Decade {m.decadeNumber} · {m.scriptureRef}
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1917]">
                        {m.title}
                      </h2>
                      <p className="font-missal italic text-xs text-[#57534E]">
                        {m.latinTitle}
                      </p>
                    </div>

                    <blockquote className="font-missal italic text-sm text-[#1C1917] py-2 border-y border-[#E3DBCE]">
                      {m.scriptureQuote}
                    </blockquote>

                    <div className="space-y-2 text-sm text-[#292524] leading-relaxed">
                      <p>{m.explanation}</p>
                      <p className="text-xs text-[#57534E]">
                        <strong className="text-[#1C1917]">Spiritual Fruit:</strong>{' '}
                        {m.fruit} — {m.reflection}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 py-3.5 border-t border-[#E3DBCE] bg-[#FBF9F5] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                    <span className="text-xs text-[#57534E] line-clamp-2 sm:truncate">
                      {m.prayerGuidance}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleJumpToMystery(m.cycle, m.decadeNumber)}
                      className="min-h-[44px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
                      <span>Pray Decade {m.decadeNumber}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: HOW TO READ & LEARN THE ROSARY */}
      {subView === 'learn' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E3DBCE] bg-[#F4EFE6] min-h-[240px]">
              {!guideImgFailed ? (
                <img
                  src={GUIDE_IMAGE_URL}
                  alt="Handcrafted olivewood Rosary coiled beside an open prayer book"
                  referrerPolicy="no-referrer"
                  onError={() => setGuideImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-center text-sm text-[#57534E]">
                  Traditional Five-Decade Rosary &amp; Prayer Companion
                </div>
              )}
            </div>

            <div className="lg:col-span-6 border border-[#E3DBCE] rounded-2xl bg-[#F4EFE6] p-6 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
                  Beginner’s Visual Primer
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[#1C1917]">
                  How to Hold, Read &amp; Pray the Rosary
                </h2>
                <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                  The Rosary combines vocal prayer on your fingers with quiet meditation on twenty events in the life of Jesus and Mary. Large beads always mark an <strong>Our Father</strong>; clusters of small beads mark <strong>Hail Marys</strong>.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E3DBCE] text-xs">
                <div>
                  <p className="font-semibold text-[#1C1917]">Mon · Sat</p>
                  <p className="text-[#57534E]">Joyful Mysteries</p>
                </div>
                <div>
                  <p className="font-semibold text-[#1C1917]">Tue · Fri</p>
                  <p className="text-[#57534E]">Sorrowful Mysteries</p>
                </div>
                <div>
                  <p className="font-semibold text-[#1C1917]">Thu</p>
                  <p className="text-[#57534E]">Luminous Mysteries</p>
                </div>
                <div>
                  <p className="font-semibold text-[#1C1917]">Wed · Sun</p>
                  <p className="text-[#57534E]">Glorious Mysteries</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <RosaryAnatomyDiagram
                activeStage={learnStage}
                onSelectStage={(stage) => {
                  setLearnAutoAnimate(false);
                  setLearnStage(stage);
                }}
                reducedMotion={reducedMotion}
              />
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#57534E] font-medium">
                    Interactive Map · Tap any bead or stage
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
                    {activeLearnData.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setLearnAutoAnimate((prev) => !prev)}
                  disabled={reducedMotion}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524] disabled:opacity-40 transition-colors"
                >
                  {learnAutoAnimate ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause Walkthrough</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Animate Walkthrough</span>
                    </>
                  )}
                </button>
              </div>

              <div className="border border-[#E3DBCE] rounded-2xl bg-[#FBF9F5] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#991B1B] font-medium">
                  <span>{activeLearnData.partName}</span>
                  <span>{activeLearnData.prayersUsed}</span>
                </div>
                <p className={`font-missal text-[#1C1917] ${proseClass}`}>
                  {activeLearnData.summary}
                </p>
                <p className="text-xs text-[#57534E] pt-2 border-t border-[#E3DBCE]">
                  <strong className="text-[#1C1917]">Finger placement:</strong>{' '}
                  {activeLearnData.howToHold}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROSARY_LEARN_STAGES.map((st) => {
                  const isActive = st.stage === learnStage;
                  return (
                    <button
                      key={st.stage}
                      type="button"
                      onClick={() => {
                        setLearnAutoAnimate(false);
                        setLearnStage(st.stage);
                      }}
                      className={`min-h-[52px] text-left p-3 rounded-xl border transition-colors ${
                        isActive
                          ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                          : 'bg-[#F4EFE6] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                      }`}
                    >
                      <p className="text-xs font-semibold">{st.title}</p>
                      <p
                        className={`mt-0.5 text-[11px] truncate ${
                          isActive ? 'text-[#D6CEBE]' : 'text-[#57534E]'
                        }`}
                      >
                        {st.prayersUsed}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
