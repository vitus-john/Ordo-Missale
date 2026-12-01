import { RosaryMystery, RosaryStep } from './rosary';

export interface RosaryAudioTrack {
  trackId: string;
  prayerId: string;
  title: string;
  /** Optional pre-recorded audio file URL (MP3/WAV/OGG) when bundled */
  audioUrl?: string;
  /** Complete narration script synchronized with the active bead & mystery */
  script: string;
  /** Estimated duration in seconds at 1.0x pace */
  estimatedSeconds: number;
}

/**
 * Optional pre-recorded audio manifest keyed by Rosary prayer ID.
 * When a pre-recorded file URL is supplied, RosaryAudioPlayer fetches and plays
 * that recording directly; otherwise it renders synchronized spoken narration
 * paired with gentle acoustic bead chimes.
 */
export const PRE_RECORDED_PRAYER_AUDIO: Record<string, string | undefined> = {
  // Example: 'our-father': '/audio/rosary/our-father.mp3',
};

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

/**
 * Generates a gentle, reverent acoustic chime via Web Audio API so each bead
 * and decade transition carries an unmistakable contemplative sound cue.
 */
export function playRosaryBeadSound(
  kind: 'ave' | 'pater' | 'decade' | 'complete'
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    peakGain: number
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + startOffset);

    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.025);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + startOffset + duration
    );

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.04);
  };

  if (kind === 'ave') {
    // Soft warm wooden-chime note (G4)
    playTone(392.0, 0, 0.32, 0.045);
  } else if (kind === 'pater') {
    // Clear sanctuary tone (D5 -> A4)
    playTone(587.33, 0, 0.42, 0.055);
    playTone(440.0, 0.14, 0.45, 0.04);
  } else if (kind === 'decade') {
    // Three-note decade transition chime (D5 -> F#5 -> A5)
    playTone(587.33, 0, 0.55, 0.06);
    playTone(739.99, 0.18, 0.6, 0.055);
    playTone(880.0, 0.36, 0.85, 0.05);
  } else {
    // Gentle Rosary completion chord
    playTone(523.25, 0, 0.9, 0.055);
    playTone(659.25, 0.18, 0.95, 0.05);
    playTone(783.99, 0.36, 1.1, 0.055);
  }
}

export function resolveRosaryAudioTrack(
  step: RosaryStep,
  mystery: RosaryMystery
): RosaryAudioTrack {
  const parts: string[] = [];

  if (step.secondaryPrayers && step.secondaryPrayers.length > 0) {
    for (const sec of step.secondaryPrayers) {
      parts.push(`${sec.title}. ${sec.english}`);
    }
  }

  if (step.beadKind === 'pater' && step.decadeIndex >= 1 && step.mystery) {
    const ordinal =
      mystery.decadeNumber === 1
        ? 'First'
        : mystery.decadeNumber === 2
        ? 'Second'
        : mystery.decadeNumber === 3
        ? 'Third'
        : mystery.decadeNumber === 4
        ? 'Fourth'
        : 'Fifth';
    parts.push(
      `The ${ordinal} Mystery: ${mystery.title}. Fruit of the mystery: ${mystery.fruit}. ${mystery.reflection}`
    );
  }

  parts.push(`${step.primaryPrayer.title}. ${step.primaryPrayer.english}`);

  const script = parts.join(' ');
  const wordCount = script.trim().split(/\s+/).length;
  const estimatedSeconds = Math.max(4, Math.round(wordCount / 2.35));

  // Pre-recorded audio applies cleanly when a direct single-prayer track exists
  const canUseDirectRecording =
    !step.secondaryPrayers?.length &&
    !(step.beadKind === 'pater' && step.decadeIndex >= 1);

  const audioUrl = canUseDirectRecording
    ? PRE_RECORDED_PRAYER_AUDIO[step.primaryPrayer.id]
    : undefined;

  return {
    trackId: `${mystery.cycle}-${step.stepIndex}-${step.primaryPrayer.id}`,
    prayerId: step.primaryPrayer.id,
    title: step.primaryPrayer.title,
    audioUrl,
    script,
    estimatedSeconds,
  };
}
