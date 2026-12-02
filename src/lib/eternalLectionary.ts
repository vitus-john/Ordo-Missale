import eternalDataRaw from '../data/eternalLectionary.json';
import type {
  LiturgicalSeason,
  MassReading,
  ResponsorialPsalm,
} from '../data/liturgicalCalendar';
import {
  extractBookAndRemainder,
  getIntroRubricForCitation,
  parseCitationToSpec,
} from './scriptureCitation';

interface RawReadingEntry {
  f: string;
  p: string;
  s?: string;
  g: string;
}

interface EternalLectionaryDataset {
  version: number;
  sundays: Record<string, RawReadingEntry>;
  ordinaryWeekdays: Record<
    string,
    {
      c1: { f: string; p: string };
      c2: { f: string; p: string };
      g: string;
    }
  >;
  seasonalWeekdays: Record<string, RawReadingEntry>;
  movable: Record<string, RawReadingEntry>;
  fixed: Record<string, RawReadingEntry>;
  properMemorials: Record<string, RawReadingEntry>;
  psalmRefrains: Record<string, string>;
}

const DATA = eternalDataRaw as unknown as EternalLectionaryDataset;

const O_ANTIPHONS: Record<string, string> = {
  '12-17':
    'O Wisdom of our God Most High, guiding creation with power and love: come to teach us the path of knowledge!',
  '12-18':
    'O Leader of the House of Israel, giver of the Law to Moses on Sinai: come to rescue us with your mighty power!',
  '12-19':
    'O Root of Jesse’s stem, sign of God’s love for all his people: come to save us without delay!',
  '12-20':
    'O Key of David, opening the gates of God’s eternal Kingdom: free the prisoners of darkness!',
  '12-21':
    'O Radiant Dawn, splendor of eternal light, sun of justice: come and shine on those who dwell in darkness!',
  '12-22':
    'O King of all nations and keystone of the Church: come and save humanity, whom you formed from the dust!',
  '12-23':
    'O Emmanuel, our King and Giver of Law: come to save us, Lord our God!',
  '12-24':
    'O Radiant Dawn, splendor of eternal light, sun of justice: come and shine on those who dwell in darkness!',
};

function getPsalmRefrainForCitation(citation: string, season: LiturgicalSeason): string {
  const parsed = extractBookAndRemainder(citation);
  if (parsed) {
    if (parsed.bookId === 'psalms') {
      const chMatch = parsed.remainder.match(/^(\d+)/);
      if (chMatch && DATA.psalmRefrains[chMatch[1]]) {
        return DATA.psalmRefrains[chMatch[1]];
      }
    } else {
      const chMatch = parsed.remainder.match(/^(\d+)/);
      const canticleKey = chMatch ? `${parsed.bookId}_${chMatch[1]}` : parsed.bookId;
      if (DATA.psalmRefrains[canticleKey]) {
        return DATA.psalmRefrains[canticleKey];
      }
    }
  }
  if (season === 'Lent' || season === 'Holy Week') {
    return 'Be merciful, O Lord, for we have sinned.';
  }
  if (season === 'Easter') {
    return 'Alleluia, alleluia, alleluia!';
  }
  if (season === 'Advent') {
    return 'Come, O Lord, and set us free.';
  }
  if (season === 'Christmas') {
    return 'All the ends of the earth have seen the saving power of God.';
  }
  return 'The Lord is kind and merciful.';
}

function getGospelAcclamation(
  season: LiturgicalSeason,
  mmdd: string,
  sundaySlot?: string,
  movableKey?: string
): string {
  if (season === 'Advent' && O_ANTIPHONS[mmdd]) {
    return O_ANTIPHONS[mmdd];
  }
  if (season === 'Lent' || season === 'Holy Week') {
    if (movableKey === 'ash_wednesday') {
      return 'Praise to you, Lord Jesus Christ, King of endless glory! If today you hear his voice, harden not your hearts.';
    }
    if (sundaySlot === 'palm_sunday' || movableKey === 'good_friday') {
      return 'Christ became obedient to the point of death, even death on a cross. Because of this, God greatly exalted him and bestowed on him the name which is above every other name. (Phil 2:8–9)';
    }
    return 'Praise to you, Lord Jesus Christ, King of endless glory!';
  }
  if (season === 'Easter') {
    if (sundaySlot === 'pentecost') {
      return 'Alleluia, alleluia! Come, Holy Spirit, fill the hearts of your faithful and kindle in them the fire of your love.';
    }
    if (sundaySlot === 'ascension') {
      return 'Alleluia, alleluia! Go and teach all nations, says the Lord; I am with you always, until the end of the world.';
    }
    return 'Alleluia, alleluia! Christ, our paschal lamb, has been sacrificed; let us then feast with joy in the Lord.';
  }
  if (season === 'Christmas') {
    return 'Alleluia, alleluia! A holy day has dawned upon us. Come, you nations, and adore the Lord.';
  }
  if (season === 'Advent') {
    return 'Alleluia, alleluia! Prepare the way of the Lord, make straight his paths: all flesh shall see the salvation of God.';
  }
  return 'Alleluia, alleluia! Your word, O Lord, is truth; consecrate us in the truth. (Jn 17:17)';
}

function makeDynamicReading(
  label: string,
  citation: string,
  isGospel = false
): MassReading {
  const spec = parseCitationToSpec(citation) ?? undefined;
  return {
    label,
    citation,
    introRubric: getIntroRubricForCitation(citation),
    paragraphs: [`Loading ${citation} from Sacred Scripture…`],
    closingDialogue: isGospel
      ? 'The Gospel of the Lord. — Praise to you, Lord Jesus Christ.'
      : 'The word of the Lord. — Thanks be to God.',
    dynamicCitation: true,
    ...(spec ? { scriptureRef: spec } : {}),
  };
}

function makeDynamicPsalm(
  citation: string,
  season: LiturgicalSeason
): ResponsorialPsalm {
  const spec = parseCitationToSpec(citation) ?? undefined;
  return {
    citation,
    response: getPsalmRefrainForCitation(citation, season),
    stanzas: [`Loading ${citation}…`],
    dynamicCitation: true,
    ...(spec ? { scriptureRef: spec } : {}),
  };
}

export interface EternalLookupInput {
  mmdd: string;
  season: LiturgicalSeason;
  sundayYear: 'A' | 'B' | 'C';
  weekdayCycle: '1' | '2';
  weekNumber: number;
  dow: number;
  isSunday: boolean;
  sundaySlot?: string;
  movableKey?: string;
  fixedOverrideMmdd?: string;
}

export interface EternalResolvedPropers {
  firstReading: MassReading;
  psalm: ResponsorialPsalm;
  secondReading?: MassReading;
  gospelAcclamation: string;
  gospel: MassReading;
}

export function resolveEternalPropers(
  input: EternalLookupInput
): EternalResolvedPropers | null {
  const {
    mmdd,
    season,
    sundayYear,
    weekdayCycle,
    weekNumber,
    dow,
    sundaySlot,
    movableKey,
    fixedOverrideMmdd,
  } = input;

  let entry: RawReadingEntry | null = null;

  // 1. Sunday or Movable Solemnity/Feast with A/B/C cycle readings
  if (sundaySlot) {
    entry =
      DATA.sundays[`${sundaySlot}_${sundayYear}`] ??
      DATA.sundays[`${sundaySlot}_A`] ??
      null;
  }

  // 2. Movable weekday/Triduum propers (Ash Wed..Sat, Holy Mon..Wed, Triduum, Easter Octave, Mary Mother of Church, Immaculate Heart)
  if (!entry && movableKey && DATA.movable[movableKey]) {
    entry = DATA.movable[movableKey];
  }

  // 3. Fixed Solemnity / Feast (including transferred Solemnities like Dec 8 -> Dec 9)
  const effectiveFixedMmdd = fixedOverrideMmdd ?? mmdd;
  if (!entry && DATA.fixed[effectiveFixedMmdd]) {
    if (effectiveFixedMmdd === '08-06') {
      entry =
        DATA.sundays[`transfiguration_${sundayYear}`] ??
        DATA.fixed[effectiveFixedMmdd];
    } else {
      entry = DATA.fixed[effectiveFixedMmdd];
    }
  }

  // 4. Seasonal weekdays (Advent 1-3, Lent 1-5, Easter 2-7)
  if (!entry && season === 'Advent' && dow >= 1 && dow <= 6) {
    const w = Math.min(3, Math.max(1, weekNumber));
    entry =
      DATA.seasonalWeekdays[`advent_${w}_${dow}_${sundayYear}`] ??
      DATA.seasonalWeekdays[`advent_${w}_${dow}`] ??
      null;
  }

  if (!entry && season === 'Lent' && dow >= 1 && dow <= 6) {
    const w = Math.min(5, Math.max(1, weekNumber));
    entry =
      DATA.seasonalWeekdays[`lent_${w}_${dow}_${sundayYear}`] ??
      DATA.seasonalWeekdays[`lent_${w}_${dow}`] ??
      null;
  }

  if (!entry && season === 'Easter' && dow >= 1 && dow <= 6) {
    const w = Math.min(7, Math.max(2, weekNumber));
    entry =
      DATA.seasonalWeekdays[`easter_${w}_${dow}_${sundayYear}`] ??
      DATA.seasonalWeekdays[`easter_${w}_${dow}`] ??
      null;
  }

  // 5. Ordinary Time weekdays (Weeks 1–34, Mon–Sat, Cycle I & II)
  if (!entry && season === 'Ordinary Time' && dow >= 1 && dow <= 6) {
    const w = Math.min(34, Math.max(1, weekNumber));
    const ot = DATA.ordinaryWeekdays[`${w}-${dow}`];
    if (ot) {
      const cyc = weekdayCycle === '1' ? ot.c1 : ot.c2;
      entry = {
        f: cyc.f,
        p: cyc.p,
        g: ot.g,
      };
    }
  }

  // 6. Proper Memorials (apply only if not superseded by Sunday/Holy Week/Lent/Solemnity; fills any partial Gospel/First Reading atop base weekday entry)
  if (
    entry &&
    !sundaySlot &&
    !movableKey &&
    !fixedOverrideMmdd &&
    !DATA.fixed[effectiveFixedMmdd] &&
    season !== 'Holy Week' &&
    season !== 'Lent' &&
    dow !== 0 &&
    DATA.properMemorials[mmdd]
  ) {
    const mem = DATA.properMemorials[mmdd];
    entry = {
      f: mem.f || entry.f,
      p: mem.p || entry.p,
      g: mem.g || entry.g,
    };
  }

  if (!entry || !entry.f || !entry.p || !entry.g) {
    return null;
  }

  return {
    firstReading: makeDynamicReading('First Reading', entry.f, false),
    psalm: makeDynamicPsalm(entry.p, season),
    ...(entry.s
      ? { secondReading: makeDynamicReading('Second Reading', entry.s, false) }
      : {}),
    gospelAcclamation: getGospelAcclamation(season, mmdd, sundaySlot, movableKey),
    gospel: makeDynamicReading('Holy Gospel', entry.g, true),
  };
}

/**
 * Helper used during verification to confirm every key resolves cleanly.
 */
export function getEternalDatasetStats(): {
  sundays: number;
  ordinaryWeekdays: number;
  seasonalWeekdays: number;
  movable: number;
  fixed: number;
  properMemorials: number;
} {
  return {
    sundays: Object.keys(DATA.sundays).length,
    ordinaryWeekdays: Object.keys(DATA.ordinaryWeekdays).length,
    seasonalWeekdays: Object.keys(DATA.seasonalWeekdays).length,
    movable: Object.keys(DATA.movable).length,
    fixed: Object.keys(DATA.fixed).length,
    properMemorials: Object.keys(DATA.properMemorials).length,
  };
}
