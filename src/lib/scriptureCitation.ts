import type { BibleBookData } from './bibleTypes';

export interface ScriptureRefSpec {
  bookId: string;
  chapter: number;
  ranges: Array<[number, number?]>;
  extraParts?: Array<{ chapter: number; ranges: Array<[number, number?]> }>;
}

const BOOK_ALIASES: Record<string, string> = {
  gen: 'genesis',
  genesis: 'genesis',
  gn: 'genesis',
  exod: 'exodus',
  exo: 'exodus',
  ex: 'exodus',
  exodus: 'exodus',
  lev: 'leviticus',
  lv: 'leviticus',
  leviticus: 'leviticus',
  num: 'numbers',
  nm: 'numbers',
  numbers: 'numbers',
  deut: 'deuteronomy',
  dt: 'deuteronomy',
  deu: 'deuteronomy',
  deuteronomy: 'deuteronomy',
  josh: 'joshua',
  jos: 'joshua',
  joshua: 'joshua',
  judg: 'judges',
  jdg: 'judges',
  jgs: 'judges',
  judges: 'judges',
  ruth: 'ruth',
  ru: 'ruth',
  '1sam': 'samuel1',
  '1sa': 'samuel1',
  '1sm': 'samuel1',
  '1samuel': 'samuel1',
  '2sam': 'samuel2',
  '2sa': 'samuel2',
  '2sm': 'samuel2',
  '2samuel': 'samuel2',
  '1kgs': 'kings1',
  '1ki': 'kings1',
  '1kings': 'kings1',
  '2kgs': 'kings2',
  '2ki': 'kings2',
  '2kings': 'kings2',
  '1chr': 'chronicles1',
  '1ch': 'chronicles1',
  '1chronicles': 'chronicles1',
  '2chr': 'chronicles2',
  '2ch': 'chronicles2',
  '2chronicles': 'chronicles2',
  ezra: 'ezra',
  ezr: 'ezra',
  neh: 'nehemiah',
  nehemiah: 'nehemiah',
  tob: 'tobit',
  tb: 'tobit',
  tobit: 'tobit',
  jdt: 'judith',
  jth: 'judith',
  judith: 'judith',
  esth: 'esther',
  est: 'esther',
  esther: 'esther',
  '1macc': 'maccabees1',
  '1mac': 'maccabees1',
  '1mc': 'maccabees1',
  '1maccabees': 'maccabees1',
  '2macc': 'maccabees2',
  '2mac': 'maccabees2',
  '2mc': 'maccabees2',
  '2maccabees': 'maccabees2',
  job: 'job',
  jb: 'job',
  ps: 'psalms',
  psa: 'psalms',
  psalm: 'psalms',
  psalms: 'psalms',
  prov: 'proverbs',
  prv: 'proverbs',
  pr: 'proverbs',
  proverbs: 'proverbs',
  eccl: 'ecclesiastes',
  ecc: 'ecclesiastes',
  qoh: 'ecclesiastes',
  ecclesiastes: 'ecclesiastes',
  song: 'song',
  sg: 'song',
  sos: 'song',
  songofsongs: 'song',
  songofsolomon: 'song',
  cant: 'song',
  wis: 'wisdom',
  ws: 'wisdom',
  wisdom: 'wisdom',
  sir: 'sirach',
  sirach: 'sirach',
  ecclus: 'sirach',
  isa: 'isaiah',
  is: 'isaiah',
  isaiah: 'isaiah',
  jer: 'jeremiah',
  jeremiah: 'jeremiah',
  lam: 'lamentations',
  lamentations: 'lamentations',
  bar: 'baruch',
  baruch: 'baruch',
  ezek: 'ezekiel',
  ez: 'ezekiel',
  ezk: 'ezekiel',
  ezekiel: 'ezekiel',
  dan: 'daniel',
  dn: 'daniel',
  daniel: 'daniel',
  hos: 'hosea',
  hosea: 'hosea',
  joel: 'joel',
  jl: 'joel',
  amos: 'amos',
  am: 'amos',
  obad: 'obadiah',
  ob: 'obadiah',
  obadiah: 'obadiah',
  jon: 'jonah',
  jonah: 'jonah',
  mic: 'micah',
  mi: 'micah',
  micah: 'micah',
  nah: 'nahum',
  na: 'nahum',
  nahum: 'nahum',
  hab: 'habakkuk',
  habakkuk: 'habakkuk',
  zeph: 'zephaniah',
  zep: 'zephaniah',
  zephaniah: 'zephaniah',
  hag: 'haggai',
  hg: 'haggai',
  haggai: 'haggai',
  zech: 'zechariah',
  zec: 'zechariah',
  zecheriah: 'zechariah',
  zechariah: 'zechariah',
  mal: 'malachi',
  malachi: 'malachi',
  matt: 'matthew',
  mt: 'matthew',
  matthew: 'matthew',
  mark: 'mark',
  mk: 'mark',
  mrk: 'mark',
  luke: 'luke',
  lk: 'luke',
  luk: 'luke',
  john: 'john',
  jn: 'john',
  jhn: 'john',
  acts: 'acts',
  act: 'acts',
  rom: 'romans',
  rm: 'romans',
  romans: 'romans',
  '1cor': 'corinthians1',
  '1co': 'corinthians1',
  '1corinthians': 'corinthians1',
  '2cor': 'corinthians2',
  '2co': 'corinthians2',
  '2corinthians': 'corinthians2',
  gal: 'galatians',
  galatians: 'galatians',
  eph: 'ephesians',
  ephesians: 'ephesians',
  phil: 'philippians',
  php: 'philippians',
  philippians: 'philippians',
  col: 'colossians',
  colossians: 'colossians',
  '1thess': 'thessalonians1',
  '1thes': 'thessalonians1',
  '1th': 'thessalonians1',
  '1thessalonians': 'thessalonians1',
  '2thess': 'thessalonians2',
  '2thes': 'thessalonians2',
  '2th': 'thessalonians2',
  '2thessalonians': 'thessalonians2',
  '1tim': 'timothy1',
  '1tm': 'timothy1',
  '1ti': 'timothy1',
  '1timothy': 'timothy1',
  '2tim': 'timothy2',
  '2tm': 'timothy2',
  '2ti': 'timothy2',
  '2timothy': 'timothy2',
  titus: 'titus',
  ti: 'titus',
  tit: 'titus',
  phlm: 'philemon',
  phm: 'philemon',
  philemon: 'philemon',
  heb: 'hebrews',
  hebrews: 'hebrews',
  jas: 'james',
  jm: 'james',
  james: 'james',
  '1pet': 'peter1',
  '1pt': 'peter1',
  '1pe': 'peter1',
  '1peter': 'peter1',
  '2pet': 'peter2',
  '2pt': 'peter2',
  '2pe': 'peter2',
  '2peter': 'peter2',
  '1john': 'john1',
  '1jn': 'john1',
  '2john': 'john2',
  '2jn': 'john2',
  '3john': 'john3',
  '3jn': 'john3',
  jude: 'jude',
  rev: 'revelation',
  rv: 'revelation',
  revelation: 'revelation',
};

const SINGLE_CHAPTER_BOOKS = new Set(['obadiah', 'philemon', 'john2', 'john3', 'jude']);

const INTRO_RUBRICS: Record<string, string> = {
  genesis: 'A reading from the Book of Genesis',
  exodus: 'A reading from the Book of Exodus',
  leviticus: 'A reading from the Book of Leviticus',
  numbers: 'A reading from the Book of Numbers',
  deuteronomy: 'A reading from the Book of Deuteronomy',
  joshua: 'A reading from the Book of Joshua',
  judges: 'A reading from the Book of Judges',
  ruth: 'A reading from the Book of Ruth',
  samuel1: 'A reading from the first Book of Samuel',
  samuel2: 'A reading from the second Book of Samuel',
  kings1: 'A reading from the first Book of Kings',
  kings2: 'A reading from the second Book of Kings',
  chronicles1: 'A reading from the first Book of Chronicles',
  chronicles2: 'A reading from the second Book of Chronicles',
  ezra: 'A reading from the Book of Ezra',
  nehemiah: 'A reading from the Book of Nehemiah',
  tobit: 'A reading from the Book of Tobit',
  judith: 'A reading from the Book of Judith',
  esther: 'A reading from the Book of Esther',
  maccabees1: 'A reading from the first Book of Maccabees',
  maccabees2: 'A reading from the second Book of Maccabees',
  job: 'A reading from the Book of Job',
  psalms: 'A reading from the Book of Psalms',
  proverbs: 'A reading from the Book of Proverbs',
  ecclesiastes: 'A reading from the Book of Ecclesiastes',
  song: 'A reading from the Song of Songs',
  wisdom: 'A reading from the Book of Wisdom',
  sirach: 'A reading from the Book of Sirach',
  isaiah: 'A reading from the Book of the Prophet Isaiah',
  jeremiah: 'A reading from the Book of the Prophet Jeremiah',
  lamentations: 'A reading from the Book of Lamentations',
  baruch: 'A reading from the Book of the Prophet Baruch',
  ezekiel: 'A reading from the Book of the Prophet Ezekiel',
  daniel: 'A reading from the Book of the Prophet Daniel',
  hosea: 'A reading from the Book of the Prophet Hosea',
  joel: 'A reading from the Book of the Prophet Joel',
  amos: 'A reading from the Book of the Prophet Amos',
  obadiah: 'A reading from the Book of the Prophet Obadiah',
  jonah: 'A reading from the Book of the Prophet Jonah',
  micah: 'A reading from the Book of the Prophet Micah',
  nahum: 'A reading from the Book of the Prophet Nahum',
  habakkuk: 'A reading from the Book of the Prophet Habakkuk',
  zephaniah: 'A reading from the Book of the Prophet Zephaniah',
  haggai: 'A reading from the Book of the Prophet Haggai',
  zechariah: 'A reading from the Book of the Prophet Zechariah',
  malachi: 'A reading from the Book of the Prophet Malachi',
  matthew: 'A reading from the holy Gospel according to Matthew',
  mark: 'A reading from the holy Gospel according to Mark',
  luke: 'A reading from the holy Gospel according to Luke',
  john: 'A reading from the holy Gospel according to John',
  acts: 'A reading from the Acts of the Apostles',
  romans: 'A reading from the Letter of Saint Paul to the Romans',
  corinthians1: 'A reading from the first Letter of Saint Paul to the Corinthians',
  corinthians2: 'A reading from the second Letter of Saint Paul to the Corinthians',
  galatians: 'A reading from the Letter of Saint Paul to the Galatians',
  ephesians: 'A reading from the Letter of Saint Paul to the Ephesians',
  philippians: 'A reading from the Letter of Saint Paul to the Philippians',
  colossians: 'A reading from the Letter of Saint Paul to the Colossians',
  thessalonians1: 'A reading from the first Letter of Saint Paul to the Thessalonians',
  thessalonians2: 'A reading from the second Letter of Saint Paul to the Thessalonians',
  timothy1: 'A reading from the first Letter of Saint Paul to Timothy',
  timothy2: 'A reading from the second Letter of Saint Paul to Timothy',
  titus: 'A reading from the Letter of Saint Paul to Titus',
  philemon: 'A reading from the Letter of Saint Paul to Philemon',
  hebrews: 'A reading from the Letter to the Hebrews',
  james: 'A reading from the Letter of Saint James',
  peter1: 'A reading from the first Letter of Saint Peter',
  peter2: 'A reading from the second Letter of Saint Peter',
  john1: 'A reading from the first Letter of Saint John',
  john2: 'A reading from the second Letter of Saint John',
  john3: 'A reading from the third Letter of Saint John',
  jude: 'A reading from the Letter of Saint Jude',
  revelation: 'A reading from the Book of Revelation',
};

export function extractBookAndRemainder(citation: string): {
  bookId: string;
  remainder: string;
} | null {
  const cleaned = citation
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s+or\s+.*$/i, '')
    .replace(/[—–−]/g, '-')
    .replace(/\s+and\s+/gi, ', ')
    .replace(/\s*\+\s*/g, ', ')
    .replace(/\.+$/, '')
    .replace(/\s+/g, ' ')
    .trim();

  const match = cleaned.match(/^([1-3]?\s*[A-Za-z][A-Za-z\s.]*?)\s+(\d+|[A-F]):?(.*)$/);
  if (!match) return null;

  const rawBook = match[1].toLowerCase().replace(/[^a-z0-9]/g, '');
  const bookId = BOOK_ALIASES[rawBook];
  if (!bookId) return null;

  return {
    bookId,
    remainder: cleaned.slice(match[1].length).trim(),
  };
}

export function getIntroRubricForCitation(citation: string): string {
  const parsed = extractBookAndRemainder(citation);
  if (parsed && INTRO_RUBRICS[parsed.bookId]) {
    return INTRO_RUBRICS[parsed.bookId];
  }
  return 'A reading from Sacred Scripture';
}

export function parseCitationToSpec(
  citation: string,
  bookData?: BibleBookData
): ScriptureRefSpec | null {
  const extracted = extractBookAndRemainder(citation);
  if (!extracted) return null;

  const { bookId, remainder } = extracted;
  const maxVerseByChapter = new Map<number, number>();
  if (bookData) {
    for (const ch of bookData.chapters) {
      const maxV = ch.verses.reduce((m, v) => (v.verse > m ? v.verse : m), 0);
      maxVerseByChapter.set(ch.chapter, maxV);
    }
  }

  const segments = remainder
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  const parts: Array<{ chapter: number; ranges: Array<[number, number?]> }> = [];
  let lastCh: number | null = null;

  for (const seg of segments) {
    let normSeg = seg;
    if (bookId === 'esther') {
      normSeg = normSeg
        .replace(/^A:/i, '1:')
        .replace(/^B:/i, '3:')
        .replace(/^C:/i, '4:')
        .replace(/^D:/i, '5:')
        .replace(/^E:/i, '8:')
        .replace(/^F:/i, '10:');
    }

    const tokens = normSeg
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    for (const tok of tokens) {
      let c1: number;
      let v1: number;
      let c2: number;
      let v2: number;

      let m = tok.match(/^(\d+):(\d+)[a-z]*\s*-\s*(\d+):(\d+)[a-z]*$/i);
      if (m) {
        c1 = Number(m[1]);
        v1 = Number(m[2]);
        c2 = Number(m[3]);
        v2 = Number(m[4]);
        lastCh = c2;
      } else if (
        (m = tok.match(/^(\d+)[a-z]*\s*-\s*(\d+):(\d+)[a-z]*$/i)) &&
        lastCh !== null
      ) {
        c1 = lastCh;
        v1 = Number(m[1]);
        c2 = Number(m[2]);
        v2 = Number(m[3]);
        lastCh = c2;
      } else if ((m = tok.match(/^(\d+):(\d+)[a-z]*(?:\s*-\s*(\d+)[a-z]*)?$/i))) {
        c1 = c2 = Number(m[1]);
        v1 = Number(m[2]);
        v2 = m[3] ? Number(m[3]) : v1;
        lastCh = c1;
      } else if ((m = tok.match(/^(\d+)[a-z]*(?:\s*-\s*(\d+)[a-z]*)?$/i))) {
        if (lastCh === null && SINGLE_CHAPTER_BOOKS.has(bookId)) {
          lastCh = 1;
        }
        if (lastCh === null) continue;
        c1 = c2 = lastCh;
        v1 = Number(m[1]);
        v2 = m[2] ? Number(m[2]) : v1;
      } else {
        continue;
      }

      for (let ch = c1; ch <= c2; ch++) {
        const s = ch === c1 ? v1 : 1;
        const e = ch === c2 ? v2 : maxVerseByChapter.get(ch) ?? 176;
        parts.push({ chapter: ch, ranges: [[s, e]] });
      }
    }
  }

  if (parts.length === 0) return null;

  const merged: Array<{ chapter: number; ranges: Array<[number, number?]> }> = [];
  for (const part of parts) {
    const prev = merged[merged.length - 1];
    if (prev && prev.chapter === part.chapter) {
      prev.ranges.push(...part.ranges);
    } else {
      merged.push({ chapter: part.chapter, ranges: [...part.ranges] });
    }
  }

  return {
    bookId,
    chapter: merged[0].chapter,
    ranges: merged[0].ranges,
    ...(merged.length > 1 ? { extraParts: merged.slice(1) } : {}),
  };
}
