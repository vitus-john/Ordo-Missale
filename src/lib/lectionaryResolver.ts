import type { BibleBookData } from './bibleTypes';
import type { LiturgicalDay, MassReading, ResponsorialPsalm } from '../data/liturgicalCalendar';
import {
  extractBookAndRemainder,
  parseCitationToSpec,
  type ScriptureRefSpec,
} from './scriptureCitation';

const bookJsonCache = new Map<string, Promise<BibleBookData>>();

async function loadWebcBook(bookId: string): Promise<BibleBookData> {
  const existing = bookJsonCache.get(bookId);
  if (existing) return existing;

  const req = fetch(`/bible/webc/${bookId}.json`).then(async (res) => {
    if (!res.ok) {
      throw new Error(`Unable to load ${bookId} (${res.status})`);
    }
    return (await res.json()) as BibleBookData;
  });

  bookJsonCache.set(bookId, req);
  return req;
}

function extractParagraphsFromBook(
  book: BibleBookData,
  spec: ScriptureRefSpec
): string[] {
  const parts = [{ chapter: spec.chapter, ranges: spec.ranges }, ...(spec.extraParts ?? [])];
  const versesText: string[] = [];

  for (const part of parts) {
    const chapter = book.chapters.find((c) => c.chapter === part.chapter);
    if (!chapter) continue;
    for (const [start, end] of part.ranges) {
      const hi = end ?? start;
      const matching = chapter.verses
        .filter((v) => v.verse >= start && v.verse <= hi)
        .map((v) => v.text.trim())
        .filter(Boolean);
      if (matching.length > 0) {
        versesText.push(matching.join(' '));
      }
    }
  }

  const combined = versesText.join(' ').trim();
  if (!combined) return [];

  // Group into balanced 2-3 sentence paragraphs for comfortable Missal reading
  const sentences = combined.match(/[^.!?]+[.!?]+(?:\s+["’”)]*|$)|[^.!?]+$/g) ?? [combined];
  const paragraphs: string[] = [];
  let current = '';
  for (const raw of sentences) {
    const piece = raw.trim();
    if (!piece) continue;
    if (current && current.length + piece.length > 420) {
      paragraphs.push(current);
      current = piece;
    } else {
      current = current ? `${current} ${piece}` : piece;
    }
  }
  if (current) paragraphs.push(current);

  return paragraphs.length > 0 ? paragraphs : [combined];
}

function needsReadingResolution(reading: MassReading): boolean {
  return Boolean(
    reading.scriptureRef ||
      reading.dynamicCitation ||
      reading.paragraphs[0]?.startsWith('Loading ')
  );
}

function needsPsalmResolution(psalm: ResponsorialPsalm): boolean {
  return Boolean(
    psalm.scriptureRef ||
      psalm.dynamicCitation ||
      psalm.stanzas[0]?.startsWith('Loading ')
  );
}

async function resolveReading(reading: MassReading): Promise<MassReading> {
  if (!needsReadingResolution(reading)) return reading;
  try {
    const targetBookId =
      reading.scriptureRef?.bookId ?? extractBookAndRemainder(reading.citation)?.bookId;
    if (!targetBookId) return reading;

    const book = await loadWebcBook(targetBookId);
    const spec = reading.scriptureRef ?? parseCitationToSpec(reading.citation, book);
    if (!spec) return reading;

    const paragraphs = extractParagraphsFromBook(book, spec);
    if (paragraphs.length === 0) return reading;
    return { ...reading, paragraphs };
  } catch {
    return reading;
  }
}

async function resolvePsalm(psalm: ResponsorialPsalm): Promise<ResponsorialPsalm> {
  if (!needsPsalmResolution(psalm)) return psalm;
  try {
    const targetBookId =
      psalm.scriptureRef?.bookId ?? extractBookAndRemainder(psalm.citation)?.bookId;
    if (!targetBookId) return psalm;

    const book = await loadWebcBook(targetBookId);
    const spec = psalm.scriptureRef ?? parseCitationToSpec(psalm.citation, book);
    if (!spec) return psalm;

    const stanzas = extractParagraphsFromBook(book, spec);
    if (stanzas.length === 0) return psalm;
    return { ...psalm, stanzas };
  } catch {
    return psalm;
  }
}

export async function resolveLiturgicalDayReadings(
  day: LiturgicalDay
): Promise<LiturgicalDay> {
  const needsResolution =
    needsReadingResolution(day.firstReading) ||
    needsPsalmResolution(day.psalm) ||
    (day.secondReading ? needsReadingResolution(day.secondReading) : false) ||
    needsReadingResolution(day.gospel);

  if (!needsResolution) return day;

  const [firstReading, psalm, secondReading, gospel] = await Promise.all([
    resolveReading(day.firstReading),
    resolvePsalm(day.psalm),
    day.secondReading ? resolveReading(day.secondReading) : Promise.resolve(undefined),
    resolveReading(day.gospel),
  ]);

  return {
    ...day,
    firstReading,
    psalm,
    ...(secondReading ? { secondReading } : {}),
    gospel,
  };
}
