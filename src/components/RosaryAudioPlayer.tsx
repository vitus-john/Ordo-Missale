import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  Loader2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { RosaryMystery, RosaryStep } from '../data/rosary';
import {
  playRosaryBeadSound,
  resolveRosaryAudioTrack,
} from '../data/rosaryAudioManifest';

export type HumanVoiceId = 'Kore' | 'Charon' | 'Zephyr' | 'Puck';

const VOICE_OPTIONS: Array<{ id: HumanVoiceId; label: string }> = [
  { id: 'Kore', label: 'Kore (Warm Contralto)' },
  { id: 'Charon', label: 'Charon (Calm Baritone)' },
  { id: 'Zephyr', label: 'Zephyr (Gentle Tenor)' },
  { id: 'Puck', label: 'Puck (Clear Narrator)' },
];

interface RosaryAudioPlayerProps {
  steps: RosaryStep[];
  currentStep: RosaryStep;
  currentMystery: RosaryMystery;
  totalSteps: number;
  automaticMode: boolean;
  variant?: 'standalone' | 'docked';
  onSetAutomaticMode: (enabled: boolean) => void;
  onStepDelta: (delta: number) => void;
  onResetRosary?: () => void;
}

type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused';

const DECADE_START_STEPS = new Set([5, 16, 27, 38, 49]);
const MAX_CLIENT_BUFFER_CACHE = 40;

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export const RosaryAudioPlayer: React.FC<RosaryAudioPlayerProps> = ({
  steps,
  currentStep,
  currentMystery,
  totalSteps,
  automaticMode,
  variant = 'standalone',
  onSetAutomaticMode,
  onStepDelta,
  onResetRosary,
}) => {
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [voiceName, setVoiceName] = useState<HumanVoiceId>('Kore');
  const [rate, setRate] = useState<number>(0.95);
  const [soundChimes, setSoundChimes] = useState<boolean>(true);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [durationSec, setDurationSec] = useState<number>(0);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [useBrowserVoiceFallback, setUseBrowserVoiceFallback] =
    useState<boolean>(false);

  const track = useMemo(
    () => resolveRosaryAudioTrack(currentStep, currentMystery),
    [currentStep, currentMystery]
  );

  // Web Audio API refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const activeBufferRef = useRef<AudioBuffer | null>(null);
  const bufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const inFlightFetchRef = useRef<Map<string, Promise<AudioBuffer>>>(new Map());

  const startTimeRef = useRef<number>(0);
  const pausedOffsetRef = useRef<number>(0);
  const playbackTokenRef = useRef<number>(0);
  const advanceTimerRef = useRef<number | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const statusRef = useRef<PlayerStatus>(status);
  const automaticRef = useRef<boolean>(automaticMode);
  const soundChimesRef = useRef<boolean>(soundChimes);
  const rateRef = useRef<number>(rate);
  const stepIndexRef = useRef<number>(currentStep.stepIndex);
  const onStepDeltaRef = useRef(onStepDelta);
  const onSetAutomaticRef = useRef(onSetAutomaticMode);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);
  useEffect(() => {
    automaticRef.current = automaticMode;
  }, [automaticMode]);
  useEffect(() => {
    soundChimesRef.current = soundChimes;
  }, [soundChimes]);
  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);
  useEffect(() => {
    stepIndexRef.current = currentStep.stepIndex;
  }, [currentStep.stepIndex]);
  useEffect(() => {
    onStepDeltaRef.current = onStepDelta;
  }, [onStepDelta]);
  useEffect(() => {
    onSetAutomaticRef.current = onSetAutomaticMode;
  }, [onSetAutomaticMode]);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const ensureAudioContext = useCallback((): AudioContext => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
      gainNodeRef.current = audioCtxRef.current.createGain();
      gainNodeRef.current.gain.value = 1.0;
      gainNodeRef.current.connect(audioCtxRef.current.destination);
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => undefined);
    }
    return audioCtxRef.current;
  }, []);

  const fetchAndDecodeTrack = useCallback(
    async (script: string, voice: HumanVoiceId): Promise<AudioBuffer> => {
      const cacheKey = `${voice}::${script}`;
      const existing = bufferCacheRef.current.get(cacheKey);
      if (existing) {
        bufferCacheRef.current.delete(cacheKey);
        bufferCacheRef.current.set(cacheKey, existing);
        return existing;
      }

      const pending = inFlightFetchRef.current.get(cacheKey);
      if (pending) {
        return pending;
      }

      const promise = (async () => {
        const res = await fetch('/api/rosary/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: script, voiceName: voice }),
        });

        if (!res.ok) {
          let message = `Unable to generate human narration (HTTP ${res.status}).`;
          try {
            const payload = (await res.json()) as { error?: string };
            if (payload?.error) message = payload.error;
          } catch {
            // ignore non-JSON error
          }
          throw new Error(message);
        }

        const arrayBuf = await res.arrayBuffer();
        const ctx = ensureAudioContext();
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));

        if (bufferCacheRef.current.size >= MAX_CLIENT_BUFFER_CACHE) {
          const oldest = bufferCacheRef.current.keys().next().value;
          if (oldest) bufferCacheRef.current.delete(oldest);
        }
        bufferCacheRef.current.set(cacheKey, decoded);
        return decoded;
      })();

      inFlightFetchRef.current.set(cacheKey, promise);
      try {
        return await promise;
      } finally {
        inFlightFetchRef.current.delete(cacheKey);
      }
    },
    [ensureAudioContext]
  );

  const stopWebAudioSource = useCallback(() => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.onended = null;
      try {
        sourceNodeRef.current.stop();
      } catch {
        // already stopped
      }
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current = null;
    }
  }, []);

  const stopAllPlayback = useCallback(() => {
    playbackTokenRef.current += 1;
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    stopWebAudioSource();
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
  }, [speechSupported, stopWebAudioSource]);

  const handleSegmentCompleted = useCallback(
    (finishedStepIdx: number, token: number) => {
      if (token !== playbackTokenRef.current) return;
      if (statusRef.current !== 'playing') return;

      pausedOffsetRef.current = 0;

      if (
        automaticRef.current &&
        stepIndexRef.current === finishedStepIdx &&
        finishedStepIdx < totalSteps - 1
      ) {
        const nextIdx = finishedStepIdx + 1;
        const isDecadeTransition = DECADE_START_STEPS.has(nextIdx);
        const isClosingTransition = nextIdx === totalSteps - 1;

        if (soundChimesRef.current) {
          if (isDecadeTransition || isClosingTransition) {
            playRosaryBeadSound('decade');
          } else {
            playRosaryBeadSound('ave');
          }
        }

        const pauseMs = isDecadeTransition ? 950 : 500;
        advanceTimerRef.current = window.setTimeout(() => {
          if (
            token === playbackTokenRef.current &&
            statusRef.current === 'playing'
          ) {
            onStepDeltaRef.current(1);
          }
        }, pauseMs);
      } else {
        if (finishedStepIdx >= totalSteps - 1 && soundChimesRef.current) {
          playRosaryBeadSound('complete');
        }
        setStatus('idle');
        if (finishedStepIdx >= totalSteps - 1) {
          onSetAutomaticRef.current(false);
        }
      }
    },
    [totalSteps]
  );

  const startBufferPlayback = useCallback(
    (
      buffer: AudioBuffer,
      offsetSec: number,
      stepIdx: number,
      token: number
    ) => {
      if (token !== playbackTokenRef.current) return;
      const ctx = ensureAudioContext();
      const gain = gainNodeRef.current;
      if (!gain) return;

      stopWebAudioSource();

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rateRef.current;
      source.connect(gain);

      const clampedOffset = Math.max(0, Math.min(offsetSec, buffer.duration - 0.05));
      startTimeRef.current = ctx.currentTime - clampedOffset / rateRef.current;
      pausedOffsetRef.current = clampedOffset;
      activeBufferRef.current = buffer;
      setDurationSec(buffer.duration / rateRef.current);

      source.onended = () => {
        if (token !== playbackTokenRef.current) return;
        if (statusRef.current !== 'playing') return;
        handleSegmentCompleted(stepIdx, token);
      };

      sourceNodeRef.current = source;
      setStatus('playing');
      source.start(0, clampedOffset);
    },
    [ensureAudioContext, handleSegmentCompleted, stopWebAudioSource]
  );

  // Sync external automaticMode toggle ON while idle
  useEffect(() => {
    if (automaticMode && statusRef.current === 'idle') {
      pausedOffsetRef.current = 0;
      setStatus('loading');
    }
  }, [automaticMode]);

  // Pre-fetch next bead's human narration while playing so bead/decade jumps feel instant
  useEffect(() => {
    if (useBrowserVoiceFallback) return;
    if (status !== 'playing') return;
    const nextStep = steps[currentStep.stepIndex + 1];
    if (!nextStep) return;
    const nextMystery = nextStep.mystery ?? currentMystery;
    const nextTrack = resolveRosaryAudioTrack(nextStep, nextMystery);
    void fetchAndDecodeTrack(nextTrack.script, voiceName).catch(() => undefined);
  }, [
    status,
    steps,
    currentStep.stepIndex,
    currentMystery,
    voiceName,
    useBrowserVoiceFallback,
    fetchAndDecodeTrack,
  ]);

  // Trigger human Web Audio synthesis / playback when entering 'loading' or stepping to a new bead while playing
  useEffect(() => {
    if (status !== 'loading' && status !== 'playing') {
      return;
    }

    // If already actively playing this exact step & token, don't restart on minor state transitions
    if (status === 'playing' && sourceNodeRef.current) {
      return;
    }

    stopAllPlayback();
    const token = playbackTokenRef.current;
    const stepIdx = currentStep.stepIndex;

    setAudioError(null);

    if (useBrowserVoiceFallback && speechSupported) {
      const est = Math.max(3, Math.round(track.estimatedSeconds / rateRef.current));
      setDurationSec(est);
      setElapsedSec(0);
      const utterance = new SpeechSynthesisUtterance(track.script);
      utterance.rate = rateRef.current;
      utteranceRef.current = utterance;
      utterance.onend = () => handleSegmentCompleted(stepIdx, token);
      utterance.onerror = (ev) => {
        if (ev.error === 'canceled' || ev.error === 'interrupted') return;
        setStatus('idle');
      };
      setStatus('playing');
      window.speechSynthesis.speak(utterance);
      return;
    }

    let cancelled = false;
    setStatus('loading');

    void fetchAndDecodeTrack(track.script, voiceName)
      .then((buffer) => {
        if (cancelled || token !== playbackTokenRef.current) return;
        if (soundChimesRef.current && currentStep.beadKind === 'pater') {
          playRosaryBeadSound('pater');
        }
        startBufferPlayback(buffer, pausedOffsetRef.current, stepIdx, token);
      })
      .catch((err: unknown) => {
        if (cancelled || token !== playbackTokenRef.current) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Unable to play human Rosary narration.';
        setAudioError(msg);
        setStatus('idle');
        onSetAutomaticRef.current(false);
      });

    return () => {
      cancelled = true;
    };
    // Trigger on bead change, voice change, or manual play/resume into 'loading'
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep.stepIndex, voiceName, useBrowserVoiceFallback, status === 'loading']);

  // Advance automatically into next bead when stepIndex changes while playing
  const prevStepRef = useRef<number>(currentStep.stepIndex);
  useEffect(() => {
    if (prevStepRef.current !== currentStep.stepIndex) {
      prevStepRef.current = currentStep.stepIndex;
      pausedOffsetRef.current = 0;
      setElapsedSec(0);
      if (statusRef.current === 'playing') {
        stopWebAudioSource();
        setStatus('loading');
      }
    }
  }, [currentStep.stepIndex, stopWebAudioSource]);

  // Adjust live playback rate without restarting buffer
  useEffect(() => {
    if (sourceNodeRef.current && audioCtxRef.current && activeBufferRef.current) {
      const ctx = audioCtxRef.current;
      const prevRate = sourceNodeRef.current.playbackRate.value;
      const playedSoFar = (ctx.currentTime - startTimeRef.current) * prevRate;
      sourceNodeRef.current.playbackRate.value = rate;
      startTimeRef.current = ctx.currentTime - playedSoFar / rate;
      setDurationSec(activeBufferRef.current.duration / rate);
    }
  }, [rate]);

  // Real-time progress ticker using AudioContext.currentTime
  useEffect(() => {
    if (status !== 'playing') return;
    const id = window.setInterval(() => {
      if (useBrowserVoiceFallback) {
        setElapsedSec((prev) => Math.min(durationSec, prev + 0.25));
      } else if (audioCtxRef.current && activeBufferRef.current) {
        const currentPos =
          (audioCtxRef.current.currentTime - startTimeRef.current) * rateRef.current;
        setElapsedSec(
          Math.max(0, Math.min(activeBufferRef.current.duration, currentPos))
        );
        setDurationSec(activeBufferRef.current.duration);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [status, useBrowserVoiceFallback, durationSec]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllPlayback();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => undefined);
        audioCtxRef.current = null;
      }
    };
  }, [stopAllPlayback]);

  const handlePlayPause = () => {
    if (status === 'playing' || status === 'loading') {
      if (
        !useBrowserVoiceFallback &&
        audioCtxRef.current &&
        activeBufferRef.current &&
        status === 'playing'
      ) {
        const played =
          (audioCtxRef.current.currentTime - startTimeRef.current) * rateRef.current;
        pausedOffsetRef.current = Math.max(
          0,
          Math.min(activeBufferRef.current.duration - 0.1, played)
        );
      }
      stopAllPlayback();
      if (useBrowserVoiceFallback && speechSupported) {
        window.speechSynthesis.cancel();
      }
      setStatus('paused');
      return;
    }

    if (status === 'paused') {
      if (
        !useBrowserVoiceFallback &&
        activeBufferRef.current &&
        pausedOffsetRef.current > 0
      ) {
        playbackTokenRef.current += 1;
        const token = playbackTokenRef.current;
        startBufferPlayback(
          activeBufferRef.current,
          pausedOffsetRef.current,
          currentStep.stepIndex,
          token
        );
        return;
      }
      setStatus('loading');
      return;
    }

    pausedOffsetRef.current = 0;
    setElapsedSec(0);
    setStatus('loading');
  };

  const handleStop = () => {
    stopAllPlayback();
    onSetAutomaticMode(false);
    pausedOffsetRef.current = 0;
    setElapsedSec(0);
    setStatus('idle');
  };

  const handleSkip = (delta: number) => {
    const wasPlaying = status === 'playing' || status === 'loading';
    stopAllPlayback();
    pausedOffsetRef.current = 0;
    setElapsedSec(0);
    onStepDelta(delta);
    if (wasPlaying) {
      setStatus('loading');
    } else {
      setStatus('idle');
    }
  };

  const handleToggleAutomatic = () => {
    const next = !automaticMode;
    onSetAutomaticMode(next);
    if (next && status === 'idle') {
      pausedOffsetRef.current = 0;
      setStatus('loading');
    }
  };

  const totalDisplayDuration = useBrowserVoiceFallback
    ? durationSec || track.estimatedSeconds
    : durationSec / rate || track.estimatedSeconds;
  const displayElapsed = useBrowserVoiceFallback
    ? elapsedSec
    : elapsedSec / rate;
  const progressPct =
    totalDisplayDuration > 0
      ? Math.min(100, Math.round((displayElapsed / totalDisplayDuration) * 100))
      : 0;

  const isDocked = variant === 'docked';

  return (
    <section
      aria-label="Rosary Human-Voice Audio Player"
      className={
        isDocked
          ? 'bg-[#F4EFE6] border-b border-[#E3DBCE] px-3.5 py-3.5 sm:px-6 sm:py-4 space-y-3'
          : 'border border-[#E3DBCE] rounded-xl bg-[#F4EFE6] p-3.5 sm:p-4 space-y-3'
      }
    >
      {/* Tier 1: Active Bead Status + Voice Engine Toggle with Bell strictly at the end */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
              status === 'playing' || status === 'loading'
                ? 'bg-[#991B1B] text-[#FBF9F5]'
                : 'bg-[#1C1917] text-[#FBF9F5]'
            }`}
          >
            {status === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.11em] sm:tracking-[0.12em] text-[#57534E] font-medium tabular-nums truncate">
              {useBrowserVoiceFallback
                ? 'Device Voice'
                : `Human Voice · ${voiceName}`}{' '}
              · {currentStep.shortCountLabel}
            </p>
            <p className="text-sm font-semibold text-[#1C1917] truncate">
              {status === 'loading'
                ? `Preparing voice for ${currentStep.primaryPrayer.title}…`
                : status === 'playing'
                ? `Praying: ${currentStep.primaryPrayer.title} (${currentMystery.title})`
                : status === 'paused'
                ? `Paused: ${currentStep.primaryPrayer.title}`
                : `${currentStep.primaryPrayer.title} · ${currentMystery.title}`}
            </p>
          </div>
        </div>

        {/* Right Header Controls: Voice toggle (+ Device pace when active) with Chime Bell pinned at the end */}
        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {speechSupported && (
              <button
                type="button"
                onClick={() => {
                  const nextFallback = !useBrowserVoiceFallback;
                  stopAllPlayback();
                  pausedOffsetRef.current = 0;
                  setUseBrowserVoiceFallback(nextFallback);
                  if (status === 'playing') {
                    setStatus('loading');
                  } else {
                    setStatus('idle');
                  }
                }}
                aria-pressed={!useBrowserVoiceFallback}
                title={
                  useBrowserVoiceFallback
                    ? 'Switch to natural Human Voice narration'
                    : 'Using natural Human Voice narration (click for Device Voice)'
                }
                className={`min-h-[44px] sm:min-h-0 sm:h-10 inline-flex items-center gap-1.5 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  !useBrowserVoiceFallback
                    ? 'bg-[#1C1917] text-[#FBF9F5] border-[#1C1917]'
                    : 'bg-[#FBF9F5] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{!useBrowserVoiceFallback ? 'Human Voice' : 'Device Voice'}</span>
              </button>
            )}

            {useBrowserVoiceFallback && (
              <select
                aria-label="Narration pace"
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="min-h-[44px] sm:min-h-0 sm:h-10 px-2.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] tabular-nums"
              >
                <option value={0.85}>0.85×</option>
                <option value={0.95}>0.95×</option>
                <option value={1.1}>1.10×</option>
              </select>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSoundChimes((prev) => !prev)}
            aria-pressed={soundChimes}
            aria-label={soundChimes ? 'Mute bead chimes' : 'Enable bead chimes'}
            title={soundChimes ? 'Bead chimes enabled' : 'Bead chimes muted'}
            className={`ml-auto sm:ml-0 min-h-[44px] min-w-[44px] sm:min-h-0 sm:h-10 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              soundChimes
                ? 'bg-[#FBF9F5] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
                : 'bg-[#E3DBCE]/50 text-[#78716C] border-[#E3DBCE]'
            }`}
          >
            {soundChimes ? (
              <Bell className="w-4 h-4 shrink-0" />
            ) : (
              <BellOff className="w-4 h-4 shrink-0" />
            )}
            {!useBrowserVoiceFallback && <span>Chime</span>}
          </button>
        </div>
      </div>

      {/* Tier 2: Human Voice Options + Speed aligned straight with Timer Scrubber */}
      {!useBrowserVoiceFallback ? (
        <div className="grid grid-cols-6 gap-2 items-center">
          <select
            aria-label="Human prayer voice"
            value={voiceName}
            onChange={(e) => {
              const nextVoice = e.target.value as HumanVoiceId;
              setUseBrowserVoiceFallback(false);
              setVoiceName(nextVoice);
              pausedOffsetRef.current = 0;
              if (status === 'playing') {
                stopWebAudioSource();
                setStatus('loading');
              }
            }}
            className="col-span-4 sm:col-span-2 min-h-[44px] sm:min-h-0 sm:h-10 w-full min-w-0 px-2.5 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] truncate"
          >
            {VOICE_OPTIONS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Narration pace"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="col-span-2 sm:col-span-1 min-h-[44px] sm:min-h-0 sm:h-10 w-full min-w-0 px-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] tabular-nums"
          >
            <option value={0.85}>0.85×</option>
            <option value={0.95}>0.95×</option>
            <option value={1.1}>1.10×</option>
          </select>

          <div className="col-span-6 sm:col-span-3 min-h-[44px] sm:min-h-0 sm:h-10 px-3 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] flex items-center gap-2.5 text-xs text-[#57534E] tabular-nums min-w-0">
            <span className="w-8 text-right shrink-0">
              {formatSeconds(status === 'idle' ? 0 : displayElapsed)}
            </span>
            <div className="flex-1 h-2 rounded-full bg-[#E3DBCE] overflow-hidden min-w-0">
              <div
                className="h-full bg-[#991B1B] transition-all duration-200"
                style={{ width: `${status === 'idle' ? 0 : progressPct}%` }}
              />
            </div>
            <span className="w-8 shrink-0">{formatSeconds(totalDisplayDuration)}</span>
          </div>
        </div>
      ) : (
        <div className="min-h-[44px] sm:min-h-0 sm:h-10 px-3 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] flex items-center gap-3 text-xs text-[#57534E] tabular-nums">
          <span className="w-8 text-right shrink-0">
            {formatSeconds(status === 'idle' ? 0 : displayElapsed)}
          </span>
          <div className="flex-1 h-2 rounded-full bg-[#E3DBCE] overflow-hidden">
            <div
              className="h-full bg-[#991B1B] transition-all duration-200"
              style={{ width: `${status === 'idle' ? 0 : progressPct}%` }}
            />
          </div>
          <span className="w-8 shrink-0">{formatSeconds(totalDisplayDuration)}</span>
        </div>
      )}

      {/* Tier 3: Straight 6-Column Transport Deck (Prev | Play | Next | Auto | Stop | Restart) */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        <button
          type="button"
          onClick={() => handleSkip(-1)}
          disabled={currentStep.stepIndex <= 0}
          aria-label="Skip to previous bead"
          className="min-h-[44px] sm:h-11 w-full inline-flex items-center justify-center gap-1.5 px-1.5 sm:px-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap"
        >
          <SkipBack className="w-4 h-4 shrink-0" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={handlePlayPause}
          className={`min-h-[44px] sm:h-11 w-full inline-flex items-center justify-center gap-1.5 px-1.5 sm:px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
            status === 'playing' || status === 'loading'
              ? 'bg-[#991B1B] text-[#FBF9F5]'
              : 'bg-[#1C1917] text-[#FBF9F5] hover:bg-[#292524]'
          }`}
        >
          {status === 'playing' || status === 'loading' ? (
            <>
              <Pause className="w-4 h-4 shrink-0" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 shrink-0" />
              <span>{status === 'paused' ? 'Resume' : 'Play'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSkip(1)}
          disabled={currentStep.stepIndex >= totalSteps - 1}
          aria-label="Skip to next bead"
          className="min-h-[44px] sm:h-11 w-full inline-flex items-center justify-center gap-1.5 px-1.5 sm:px-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap"
        >
          <span>Next</span>
          <SkipForward className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={handleToggleAutomatic}
          aria-pressed={automaticMode}
          title="Automatically read and sound bead by bead across every decade"
          className={`min-h-[44px] sm:h-11 w-full inline-flex items-center justify-center gap-1.5 px-1.5 sm:px-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
            automaticMode
              ? 'bg-[#991B1B] text-[#FBF9F5] border-[#991B1B]'
              : 'bg-[#FBF9F5] text-[#1C1917] border-[#E3DBCE] hover:bg-white'
          }`}
        >
          <Repeat className="w-4 h-4 shrink-0" />
          <span>{automaticMode ? 'Auto On' : 'Auto'}</span>
        </button>

        <button
          type="button"
          onClick={handleStop}
          disabled={status === 'idle' && !automaticMode}
          aria-label="Stop narration"
          className="min-h-[44px] sm:h-11 w-full inline-flex items-center justify-center gap-1.5 px-1.5 sm:px-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap"
        >
          <Square className="w-3.5 h-3.5 shrink-0" />
          <span>Stop</span>
        </button>

        <button
          type="button"
          onClick={() => {
            handleStop();
            onResetRosary?.();
          }}
          disabled={!onResetRosary || currentStep.stepIndex === 0}
          aria-label="Restart Rosary from Crucifix"
          title="Restart Rosary from Crucifix"
          className="min-h-[44px] sm:h-11 w-full inline-flex items-center justify-center gap-1.5 px-1.5 sm:px-2 rounded-lg border border-[#E3DBCE] bg-[#FBF9F5] text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-white disabled:opacity-40 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Restart</span>
        </button>
      </div>

      {audioError && (
        <div className="rounded-lg border border-[#991B1B]/30 bg-[#FBF9F5] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#991B1B]">
          <span>{audioError}</span>
          {speechSupported && !useBrowserVoiceFallback && (
            <button
              type="button"
              onClick={() => {
                setAudioError(null);
                setUseBrowserVoiceFallback(true);
                setStatus('loading');
              }}
              className="min-h-[36px] px-3 py-1 rounded-md bg-[#1C1917] text-[#FBF9F5] text-xs font-medium hover:bg-[#292524]"
            >
              Use Device Voice Instead
            </button>
          )}
        </div>
      )}
    </section>
  );
};
