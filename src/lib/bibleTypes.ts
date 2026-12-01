export type BibleSection =
  | 'Pentateuch'
  | 'Historical'
  | 'Deuterocanonical'
  | 'Wisdom'
  | 'Prophets'
  | 'Gospels'
  | 'Acts & Letters'
  | 'Catholic Letters'
  | 'Revelation';

export type BibleTestament = 'Old Testament' | 'New Testament';

export type BibleTranslationId = 'webc' | 'dra' | 'bsb';

export interface BibleTranslationMeta {
  id: BibleTranslationId;
  remoteId: string;
  name: string;
  shortLabel: string;
  canonNote: string;
  totalBooks: number;
  description: string;
}

export interface BibleVerse {
  verse: number;
  text: string;
}

export interface BibleChapter {
  chapter: number;
  heading: string;
  subtitle?: string;
  verses: BibleVerse[];
}

export interface BibleBookMeta {
  id: string;
  code: string;
  name: string;
  section: BibleSection;
  testament: BibleTestament;
  chapters: number;
}

export interface BibleBookData {
  id: string;
  code: string;
  name: string;
  section: BibleSection;
  testament: BibleTestament;
  chapters: BibleChapter[];
}

export interface BibleSearchHit {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
  verseKey: string;
}

export interface HelloAoContentPart {
  text?: string;
  noteId?: number;
  lineBreak?: boolean;
}

export function extractCleanVerseText(parts: Array<string | HelloAoContentPart>): string {
  let out = '';
  for (const part of parts) {
    let chunk = '';
    if (typeof part === 'string') {
      chunk = part;
    } else if (part && typeof part === 'object') {
      if (typeof part.text === 'string') {
        chunk = part.text;
      } else if (part.noteId !== undefined || part.lineBreak) {
        if (out.length > 0 && !/\s$/.test(out)) {
          out += ' ';
        }
        continue;
      }
    }
    if (!chunk) continue;
    if (out.length > 0 && !/\s$/.test(out) && !/^[,.;:!?’”)\]]/.test(chunk)) {
      out += ' ';
    }
    out += chunk;
  }
  return out
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/([“‘(\[])\s+/g, '$1')
    .replace(/\s+([’”)\]])/g, '$1')
    .trim();
}
