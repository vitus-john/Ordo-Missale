import { MysteryCycleId, ROSARY_CYCLES } from '../data/rosary';
import { formatIsoDate } from '../data/liturgicalCalendar';
import { RosaryMaterialFinish } from '../components/Rosary3DScene';

// v2 ignores stale pre-fix cached cycles and tracks explicit manual cycle selections
export const ROSARY_STORAGE_KEY = 'ordo_missale_rosary_state_v2';

export interface PersistedRosarySession {
  cycleId: MysteryCycleId;
  activeStepIndex: number;
  finish: RosaryMaterialFinish;
  manualCycle: boolean;
  localDateIso: string;
  updatedAt: string;
}

const VALID_FINISHES: ReadonlyArray<RosaryMaterialFinish> = [
  'olivewood',
  'lapis',
  'pearl',
  'rosewood',
];

function isValidCycleId(value: unknown): value is MysteryCycleId {
  return typeof value === 'string' && value in ROSARY_CYCLES;
}

function isValidFinish(value: unknown): value is RosaryMaterialFinish {
  return (
    typeof value === 'string' &&
    VALID_FINISHES.includes(value as RosaryMaterialFinish)
  );
}

export function loadRosarySession(
  fallbackCycle: MysteryCycleId,
  todayLocalDate: Date = new Date()
): PersistedRosarySession & { isResumedSession: boolean } {
  const todayIso = formatIsoDate(todayLocalDate);
  const defaultSession: PersistedRosarySession & { isResumedSession: boolean } = {
    cycleId: fallbackCycle,
    activeStepIndex: 0,
    finish: 'olivewood',
    manualCycle: false,
    localDateIso: todayIso,
    updatedAt: '',
    isResumedSession: false,
  };

  if (typeof window === 'undefined') {
    return defaultSession;
  }

  try {
    const raw = window.localStorage.getItem(ROSARY_STORAGE_KEY);
    if (!raw) return defaultSession;

    const parsed = JSON.parse(raw) as Partial<PersistedRosarySession>;
    const finish = isValidFinish(parsed.finish) ? parsed.finish : 'olivewood';

    const savedLocalIso =
      typeof parsed.localDateIso === 'string' ? parsed.localDateIso : '';
    const isSameLocalDay = savedLocalIso === todayIso;

    const rawStep =
      typeof parsed.activeStepIndex === 'number' &&
      Number.isInteger(parsed.activeStepIndex) &&
      parsed.activeStepIndex >= 0 &&
      parsed.activeStepIndex <= 60
        ? parsed.activeStepIndex
        : 0;

    // On any new local calendar day, always follow the local weekday's recommended mystery
    if (!isSameLocalDay) {
      return {
        cycleId: fallbackCycle,
        activeStepIndex: 0,
        finish,
        manualCycle: false,
        localDateIso: todayIso,
        updatedAt: '',
        isResumedSession: false,
      };
    }

    const manualCycle = Boolean(parsed.manualCycle);
    // Only preserve a different cycle on reload if the user explicitly picked it or is mid-Rosary today
    const cycleId =
      (manualCycle || rawStep > 0) && isValidCycleId(parsed.cycleId)
        ? parsed.cycleId
        : fallbackCycle;

    return {
      cycleId,
      activeStepIndex: rawStep,
      finish,
      manualCycle,
      localDateIso: todayIso,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      isResumedSession: rawStep > 0,
    };
  } catch {
    return defaultSession;
  }
}

export function saveRosarySession(
  session: Omit<PersistedRosarySession, 'updatedAt' | 'localDateIso'>,
  localDate: Date = new Date()
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedRosarySession = {
      cycleId: session.cycleId,
      activeStepIndex: Math.max(0, Math.min(60, session.activeStepIndex)),
      finish: session.finish,
      manualCycle: session.manualCycle,
      localDateIso: formatIsoDate(localDate),
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(ROSARY_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

export function clearRosarySession(
  cycleId: MysteryCycleId,
  finish: RosaryMaterialFinish = 'olivewood',
  localDate: Date = new Date()
): PersistedRosarySession {
  const todayIso = formatIsoDate(localDate);
  const fresh: PersistedRosarySession = {
    cycleId,
    activeStepIndex: 0,
    finish,
    manualCycle: false,
    localDateIso: todayIso,
    updatedAt: new Date().toISOString(),
  };
  saveRosarySession(
    { cycleId, activeStepIndex: 0, finish, manualCycle: false },
    localDate
  );
  return fresh;
}
