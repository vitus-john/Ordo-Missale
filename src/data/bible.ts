import {
  BibleBookMeta,
  BibleSection,
  BibleTranslationId,
  BibleTranslationMeta,
} from '../lib/bibleTypes';

export type {
  BibleBookData,
  BibleBookMeta,
  BibleChapter,
  BibleSearchHit,
  BibleSection,
  BibleTestament,
  BibleTranslationId,
  BibleTranslationMeta,
  BibleVerse,
} from '../lib/bibleTypes';

export const BIBLE_TRANSLATIONS: BibleTranslationMeta[] = [
  {
    id: 'webc',
    remoteId: 'eng_webc',
    name: 'World English Bible (Catholic Edition)',
    shortLabel: 'WEB Catholic (73 Books)',
    canonNote: 'Complete 73-book Catholic Canon · Modern Clear English · Offline Ready',
    totalBooks: 73,
    description:
      'Complete, public-domain modern English Catholic Bible including all 46 Old Testament & Deuterocanonical books and all 27 New Testament books.',
  },
  {
    id: 'dra',
    remoteId: 'eng_dra',
    name: 'Douay-Rheims 1899 (Catholic)',
    shortLabel: 'Douay-Rheims (73 Books)',
    canonNote: 'Complete 73-book Traditional Catholic Canon from the Latin Vulgate',
    totalBooks: 73,
    description:
      'Classic English Catholic translation faithfully rendered from the Latin Vulgate with all 73 canonical books.',
  },
  {
    id: 'bsb',
    remoteId: 'BSB',
    name: 'Berean Standard Bible (66 Books)',
    shortLabel: 'BSB (66 Books)',
    canonNote: '66-book Protestant Canon · Clear Contemporary English',
    totalBooks: 66,
    description:
      'Modern plain-English public-domain translation covering the 39 Hebrew Old Testament books and 27 New Testament books.',
  },
];

export const BIBLE_SECTIONS_ORDER: BibleSection[] = [
  'Pentateuch',
  'Historical',
  'Deuterocanonical',
  'Wisdom',
  'Prophets',
  'Gospels',
  'Acts & Letters',
  'Catholic Letters',
  'Revelation',
];

export const DEUTEROCANONICAL_IDS = new Set([
  'tobit',
  'judith',
  'maccabees1',
  'maccabees2',
  'wisdom',
  'sirach',
  'baruch',
]);

// Complete 73-Book Catholic Canon in exact Catholic canonical order
export const BIBLE_CATALOG: BibleBookMeta[] = [
  // Pentateuch (5)
  { id: 'genesis', code: 'GEN', name: 'Genesis', section: 'Pentateuch', testament: 'Old Testament', chapters: 50 },
  { id: 'exodus', code: 'EXO', name: 'Exodus', section: 'Pentateuch', testament: 'Old Testament', chapters: 40 },
  { id: 'leviticus', code: 'LEV', name: 'Leviticus', section: 'Pentateuch', testament: 'Old Testament', chapters: 27 },
  { id: 'numbers', code: 'NUM', name: 'Numbers', section: 'Pentateuch', testament: 'Old Testament', chapters: 36 },
  { id: 'deuteronomy', code: 'DEU', name: 'Deuteronomy', section: 'Pentateuch', testament: 'Old Testament', chapters: 34 },

  // Historical Books (16 — including Tobit, Judith, Catholic Esther, 1 & 2 Maccabees)
  { id: 'joshua', code: 'JOS', name: 'Joshua', section: 'Historical', testament: 'Old Testament', chapters: 24 },
  { id: 'judges', code: 'JDG', name: 'Judges', section: 'Historical', testament: 'Old Testament', chapters: 21 },
  { id: 'ruth', code: 'RUT', name: 'Ruth', section: 'Historical', testament: 'Old Testament', chapters: 4 },
  { id: 'samuel1', code: '1SA', name: '1 Samuel', section: 'Historical', testament: 'Old Testament', chapters: 31 },
  { id: 'samuel2', code: '2SA', name: '2 Samuel', section: 'Historical', testament: 'Old Testament', chapters: 24 },
  { id: 'kings1', code: '1KI', name: '1 Kings', section: 'Historical', testament: 'Old Testament', chapters: 22 },
  { id: 'kings2', code: '2KI', name: '2 Kings', section: 'Historical', testament: 'Old Testament', chapters: 25 },
  { id: 'chronicles1', code: '1CH', name: '1 Chronicles', section: 'Historical', testament: 'Old Testament', chapters: 29 },
  { id: 'chronicles2', code: '2CH', name: '2 Chronicles', section: 'Historical', testament: 'Old Testament', chapters: 36 },
  { id: 'ezra', code: 'EZR', name: 'Ezra', section: 'Historical', testament: 'Old Testament', chapters: 10 },
  { id: 'nehemiah', code: 'NEH', name: 'Nehemiah', section: 'Historical', testament: 'Old Testament', chapters: 13 },
  { id: 'tobit', code: 'TOB', name: 'Tobit', section: 'Deuterocanonical', testament: 'Old Testament', chapters: 14 },
  { id: 'judith', code: 'JDT', name: 'Judith', section: 'Deuterocanonical', testament: 'Old Testament', chapters: 16 },
  { id: 'esther', code: 'ESG', name: 'Esther (Catholic)', section: 'Historical', testament: 'Old Testament', chapters: 10 },
  { id: 'maccabees1', code: '1MA', name: '1 Maccabees', section: 'Deuterocanonical', testament: 'Old Testament', chapters: 16 },
  { id: 'maccabees2', code: '2MA', name: '2 Maccabees', section: 'Deuterocanonical', testament: 'Old Testament', chapters: 15 },

  // Wisdom Books (7 — including Wisdom & Sirach)
  { id: 'job', code: 'JOB', name: 'Job', section: 'Wisdom', testament: 'Old Testament', chapters: 42 },
  { id: 'psalms', code: 'PSA', name: 'Psalms', section: 'Wisdom', testament: 'Old Testament', chapters: 150 },
  { id: 'proverbs', code: 'PRO', name: 'Proverbs', section: 'Wisdom', testament: 'Old Testament', chapters: 31 },
  { id: 'ecclesiastes', code: 'ECC', name: 'Ecclesiastes', section: 'Wisdom', testament: 'Old Testament', chapters: 12 },
  { id: 'song', code: 'SNG', name: 'Song of Solomon', section: 'Wisdom', testament: 'Old Testament', chapters: 8 },
  { id: 'wisdom', code: 'WIS', name: 'Wisdom', section: 'Deuterocanonical', testament: 'Old Testament', chapters: 19 },
  { id: 'sirach', code: 'SIR', name: 'Sirach', section: 'Deuterocanonical', testament: 'Old Testament', chapters: 51 },

  // Prophetic Books (18 — including Baruch & Catholic Daniel)
  { id: 'isaiah', code: 'ISA', name: 'Isaiah', section: 'Prophets', testament: 'Old Testament', chapters: 66 },
  { id: 'jeremiah', code: 'JER', name: 'Jeremiah', section: 'Prophets', testament: 'Old Testament', chapters: 52 },
  { id: 'lamentations', code: 'LAM', name: 'Lamentations', section: 'Prophets', testament: 'Old Testament', chapters: 5 },
  { id: 'baruch', code: 'BAR', name: 'Baruch', section: 'Deuterocanonical', testament: 'Old Testament', chapters: 6 },
  { id: 'ezekiel', code: 'EZK', name: 'Ezekiel', section: 'Prophets', testament: 'Old Testament', chapters: 48 },
  { id: 'daniel', code: 'DAG', name: 'Daniel (Catholic)', section: 'Prophets', testament: 'Old Testament', chapters: 14 },
  { id: 'hosea', code: 'HOS', name: 'Hosea', section: 'Prophets', testament: 'Old Testament', chapters: 14 },
  { id: 'joel', code: 'JOL', name: 'Joel', section: 'Prophets', testament: 'Old Testament', chapters: 3 },
  { id: 'amos', code: 'AMO', name: 'Amos', section: 'Prophets', testament: 'Old Testament', chapters: 9 },
  { id: 'obadiah', code: 'OBA', name: 'Obadiah', section: 'Prophets', testament: 'Old Testament', chapters: 1 },
  { id: 'jonah', code: 'JON', name: 'Jonah', section: 'Prophets', testament: 'Old Testament', chapters: 4 },
  { id: 'micah', code: 'MIC', name: 'Micah', section: 'Prophets', testament: 'Old Testament', chapters: 7 },
  { id: 'nahum', code: 'NAM', name: 'Nahum', section: 'Prophets', testament: 'Old Testament', chapters: 3 },
  { id: 'habakkuk', code: 'HAB', name: 'Habakkuk', section: 'Prophets', testament: 'Old Testament', chapters: 3 },
  { id: 'zephaniah', code: 'ZEP', name: 'Zephaniah', section: 'Prophets', testament: 'Old Testament', chapters: 3 },
  { id: 'haggai', code: 'HAG', name: 'Haggai', section: 'Prophets', testament: 'Old Testament', chapters: 2 },
  { id: 'zechariah', code: 'ZEC', name: 'Zechariah', section: 'Prophets', testament: 'Old Testament', chapters: 14 },
  { id: 'malachi', code: 'MAL', name: 'Malachi', section: 'Prophets', testament: 'Old Testament', chapters: 4 },

  // Gospels (4)
  { id: 'matthew', code: 'MAT', name: 'Matthew', section: 'Gospels', testament: 'New Testament', chapters: 28 },
  { id: 'mark', code: 'MRK', name: 'Mark', section: 'Gospels', testament: 'New Testament', chapters: 16 },
  { id: 'luke', code: 'LUK', name: 'Luke', section: 'Gospels', testament: 'New Testament', chapters: 24 },
  { id: 'john', code: 'JHN', name: 'John', section: 'Gospels', testament: 'New Testament', chapters: 21 },

  // Acts & Pauline Letters (15)
  { id: 'acts', code: 'ACT', name: 'Acts', section: 'Acts & Letters', testament: 'New Testament', chapters: 28 },
  { id: 'romans', code: 'ROM', name: 'Romans', section: 'Acts & Letters', testament: 'New Testament', chapters: 16 },
  { id: 'corinthians1', code: '1CO', name: '1 Corinthians', section: 'Acts & Letters', testament: 'New Testament', chapters: 16 },
  { id: 'corinthians2', code: '2CO', name: '2 Corinthians', section: 'Acts & Letters', testament: 'New Testament', chapters: 13 },
  { id: 'galatians', code: 'GAL', name: 'Galatians', section: 'Acts & Letters', testament: 'New Testament', chapters: 6 },
  { id: 'ephesians', code: 'EPH', name: 'Ephesians', section: 'Acts & Letters', testament: 'New Testament', chapters: 6 },
  { id: 'philippians', code: 'PHP', name: 'Philippians', section: 'Acts & Letters', testament: 'New Testament', chapters: 4 },
  { id: 'colossians', code: 'COL', name: 'Colossians', section: 'Acts & Letters', testament: 'New Testament', chapters: 4 },
  { id: 'thessalonians1', code: '1TH', name: '1 Thessalonians', section: 'Acts & Letters', testament: 'New Testament', chapters: 5 },
  { id: 'thessalonians2', code: '2TH', name: '2 Thessalonians', section: 'Acts & Letters', testament: 'New Testament', chapters: 3 },
  { id: 'timothy1', code: '1TI', name: '1 Timothy', section: 'Acts & Letters', testament: 'New Testament', chapters: 6 },
  { id: 'timothy2', code: '2TI', name: '2 Timothy', section: 'Acts & Letters', testament: 'New Testament', chapters: 4 },
  { id: 'titus', code: 'TIT', name: 'Titus', section: 'Acts & Letters', testament: 'New Testament', chapters: 3 },
  { id: 'philemon', code: 'PHM', name: 'Philemon', section: 'Acts & Letters', testament: 'New Testament', chapters: 1 },
  { id: 'hebrews', code: 'HEB', name: 'Hebrews', section: 'Acts & Letters', testament: 'New Testament', chapters: 13 },

  // Catholic Letters (7)
  { id: 'james', code: 'JAS', name: 'James', section: 'Catholic Letters', testament: 'New Testament', chapters: 5 },
  { id: 'peter1', code: '1PE', name: '1 Peter', section: 'Catholic Letters', testament: 'New Testament', chapters: 5 },
  { id: 'peter2', code: '2PE', name: '2 Peter', section: 'Catholic Letters', testament: 'New Testament', chapters: 3 },
  { id: 'john1', code: '1JN', name: '1 John', section: 'Catholic Letters', testament: 'New Testament', chapters: 5 },
  { id: 'john2', code: '2JN', name: '2 John', section: 'Catholic Letters', testament: 'New Testament', chapters: 1 },
  { id: 'john3', code: '3JN', name: '3 John', section: 'Catholic Letters', testament: 'New Testament', chapters: 1 },
  { id: 'jude', code: 'JUD', name: 'Jude', section: 'Catholic Letters', testament: 'New Testament', chapters: 1 },

  // Revelation (1)
  { id: 'revelation', code: 'REV', name: 'Revelation', section: 'Revelation', testament: 'New Testament', chapters: 22 },
];

const ALIAS_MAP: Record<string, string> = {
  gen: 'genesis',
  ge: 'genesis',
  ex: 'exodus',
  exo: 'exodus',
  lev: 'leviticus',
  num: 'numbers',
  deut: 'deuteronomy',
  dt: 'deuteronomy',
  josh: 'joshua',
  judg: 'judges',
  '1sam': 'samuel1',
  '1sa': 'samuel1',
  '2sam': 'samuel2',
  '2sa': 'samuel2',
  '1kgs': 'kings1',
  '1ki': 'kings1',
  '2kgs': 'kings2',
  '2ki': 'kings2',
  '1chr': 'chronicles1',
  '2chr': 'chronicles2',
  neh: 'nehemiah',
  tob: 'tobit',
  jdt: 'judith',
  est: 'esther',
  esther: 'esther',
  '1macc': 'maccabees1',
  '1mac': 'maccabees1',
  '2macc': 'maccabees2',
  '2mac': 'maccabees2',
  ps: 'psalms',
  psa: 'psalms',
  psalm: 'psalms',
  prov: 'proverbs',
  pr: 'proverbs',
  eccl: 'ecclesiastes',
  ecc: 'ecclesiastes',
  song: 'song',
  sos: 'song',
  wis: 'wisdom',
  sir: 'sirach',
  ecclus: 'sirach',
  ecclesiasticus: 'sirach',
  is: 'isaiah',
  isa: 'isaiah',
  jer: 'jeremiah',
  lam: 'lamentations',
  bar: 'baruch',
  ezek: 'ezekiel',
  ez: 'ezekiel',
  dan: 'daniel',
  daniel: 'daniel',
  hos: 'hosea',
  obad: 'obadiah',
  jon: 'jonah',
  mic: 'micah',
  nah: 'nahum',
  hab: 'habakkuk',
  zeph: 'zephaniah',
  hag: 'haggai',
  zech: 'zechariah',
  mal: 'malachi',
  mt: 'matthew',
  matt: 'matthew',
  mk: 'mark',
  mrk: 'mark',
  lk: 'luke',
  luk: 'luke',
  jn: 'john',
  jhn: 'john',
  act: 'acts',
  rom: 'romans',
  '1cor': 'corinthians1',
  '1co': 'corinthians1',
  '2cor': 'corinthians2',
  '2co': 'corinthians2',
  gal: 'galatians',
  eph: 'ephesians',
  phil: 'philippians',
  php: 'philippians',
  col: 'colossians',
  '1thess': 'thessalonians1',
  '1th': 'thessalonians1',
  '2thess': 'thessalonians2',
  '2th': 'thessalonians2',
  '1tim': 'timothy1',
  '1ti': 'timothy1',
  '2tim': 'timothy2',
  '2ti': 'timothy2',
  tit: 'titus',
  phlm: 'philemon',
  phm: 'philemon',
  heb: 'hebrews',
  jas: 'james',
  jam: 'james',
  '1pet': 'peter1',
  '1pe': 'peter1',
  '2pet': 'peter2',
  '2pe': 'peter2',
  '1jn': 'john1',
  '1john': 'john1',
  '2jn': 'john2',
  '2john': 'john2',
  '3jn': 'john3',
  '3john': 'john3',
  rev: 'revelation',
  apoc: 'revelation',
};

export function isBookAvailableInTranslation(
  bookId: string,
  translation: BibleTranslationId
): boolean {
  if (translation === 'bsb' && DEUTEROCANONICAL_IDS.has(bookId)) {
    return false;
  }
  return true;
}

export function getBooksForTranslation(translation: BibleTranslationId): BibleBookMeta[] {
  return BIBLE_CATALOG.filter((b) => isBookAvailableInTranslation(b.id, translation));
}

export function parseScriptureReference(
  input: string
): { book: BibleBookMeta; chapter: number; verse?: number } | null {
  const trimmed = input.trim();
  const match = trimmed.match(/^([1-3]?\s*[a-zA-Z][a-zA-Z\s()]*?)\s+(\d+)(?::(\d+))?$/);
  if (!match) return null;

  const rawBook = match[1].toLowerCase().replace(/[^a-z0-9]/g, '');
  const chapterNum = Number(match[2]);
  const verseNum = match[3] ? Number(match[3]) : undefined;
  if (!Number.isFinite(chapterNum) || chapterNum < 1) return null;

  let book = BIBLE_CATALOG.find(
    (b) =>
      b.id === rawBook ||
      b.name.toLowerCase().replace(/[^a-z0-9]/g, '') === rawBook ||
      b.code.toLowerCase() === rawBook
  );

  if (!book && ALIAS_MAP[rawBook]) {
    book = BIBLE_CATALOG.find((b) => b.id === ALIAS_MAP[rawBook]);
  }

  if (!book && rawBook.length >= 2) {
    book = BIBLE_CATALOG.find((b) =>
      b.name.toLowerCase().replace(/[^a-z0-9]/g, '').startsWith(rawBook)
    );
  }

  if (!book) return null;

  return {
    book,
    chapter: Math.min(chapterNum, book.chapters),
    verse: verseNum && verseNum >= 1 ? verseNum : undefined,
  };
}
