import express from 'express';
import fs from 'fs';
import { createServer as createHttpServer } from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { AuthRequest, requireAuth } from './src/middleware/auth.ts';
import { BIBLE_CATALOG } from './src/data/bible.ts';
import {
  BibleBookData,
  BibleChapter,
  BibleSearchHit,
  BibleTranslationId,
  extractCleanVerseText,
  HelloAoContentPart,
} from './src/lib/bibleTypes.ts';
import {
  deleteBibleHighlight,
  deleteDailyIntention,
  enableAllInventoryColors,
  getUserSacristyState,
  upsertBibleHighlight,
  upsertDailyIntention,
  upsertInventoryColor,
  upsertSacristyMemo,
  upsertVestmentOverride,
} from './src/db/sacristyRepo.ts';
import { LiturgicalColor, VESTMENT_ORDER } from './src/data/vestments.ts';
import { synthesizeRosarySpeechWav } from './src/lib/geminiTts.ts';
import { HighlightColor, IntentionCategory } from './src/types/sacristy.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidColor(value: unknown): value is LiturgicalColor {
  return typeof value === 'string' && (VESTMENT_ORDER as string[]).includes(value);
}

function isValidHighlightColor(value: unknown): value is HighlightColor {
  return (
    value === 'gold' ||
    value === 'crimson' ||
    value === 'sage' ||
    value === 'violet'
  );
}

function isValidIntentionCategory(value: unknown): value is IntentionCategory {
  return (
    value === 'Living' ||
    value === 'Deceased' ||
    value === 'Thanksgiving' ||
    value === 'Parish'
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/sacristy', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      const displayName = req.user!.name;
      const state = await getUserSacristyState(uid, email, displayName);
      res.json(state);
    } catch (error: unknown) {
      console.error('Failed to fetch sacristy state:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to fetch sacristy data.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/sacristy/inventory', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { color, available } = req.body ?? {};
      if (!isValidColor(color) || typeof available !== 'boolean') {
        res.status(400).json({ error: 'Invalid vestment inventory payload.' });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      await upsertInventoryColor(uid, email, color, available);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to update inventory:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to update vestment inventory.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/sacristy/inventory/enable-all', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      await enableAllInventoryColors(uid, email);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to enable all inventory colors:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to restore vestment inventory.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/sacristy/override', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { isoDate, color } = req.body ?? {};
      if (typeof isoDate !== 'string' || !ISO_DATE_RE.test(isoDate)) {
        res.status(400).json({ error: 'Invalid ISO date.' });
        return;
      }
      if (color !== null && !isValidColor(color)) {
        res.status(400).json({ error: 'Invalid vestment color.' });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      await upsertVestmentOverride(uid, email, isoDate, color);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to save vestment override:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to save vestment selection.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/sacristy/memo', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { isoDate, content } = req.body ?? {};
      if (typeof isoDate !== 'string' || !ISO_DATE_RE.test(isoDate)) {
        res.status(400).json({ error: 'Invalid ISO date.' });
        return;
      }
      if (typeof content !== 'string' || content.length > 8000) {
        res.status(400).json({ error: 'Invalid celebrant note content.' });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      await upsertSacristyMemo(uid, email, isoDate, content);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to save celebrant note:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to save celebrant note.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/sacristy/intention', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { id, isoDate, title, category, massTime, completed } = req.body ?? {};
      if (
        typeof id !== 'string' ||
        id.length < 1 ||
        id.length > 80 ||
        typeof isoDate !== 'string' ||
        !ISO_DATE_RE.test(isoDate) ||
        typeof title !== 'string' ||
        title.trim().length === 0 ||
        title.length > 300 ||
        !isValidIntentionCategory(category) ||
        typeof massTime !== 'string' ||
        massTime.length > 40 ||
        typeof completed !== 'boolean'
      ) {
        res.status(400).json({ error: 'Invalid Mass intention payload.' });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      await upsertDailyIntention(uid, email, {
        id,
        isoDate,
        title: title.trim(),
        category,
        massTime: massTime.trim(),
        completed,
      });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to save Mass intention:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to save Mass intention.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/sacristy/intention/:clientId', requireAuth, async (req: AuthRequest, res) => {
    try {
      const clientId = String(req.params.clientId ?? '');
      if (!clientId || clientId.length > 80) {
        res.status(400).json({ error: 'Invalid Mass intention identifier.' });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      await deleteDailyIntention(uid, email, clientId);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to delete Mass intention:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to delete Mass intention.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/sacristy/highlight', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { verseKey, reference, excerpt, color, note, bookmarked, updatedAt } =
        req.body ?? {};
      if (
        typeof verseKey !== 'string' ||
        verseKey.length < 1 ||
        verseKey.length > 160 ||
        typeof reference !== 'string' ||
        reference.length < 1 ||
        reference.length > 120 ||
        typeof excerpt !== 'string' ||
        excerpt.length > 1500 ||
        !isValidHighlightColor(color) ||
        typeof note !== 'string' ||
        note.length > 2000 ||
        typeof bookmarked !== 'boolean'
      ) {
        res.status(400).json({ error: 'Invalid Scripture highlight payload.' });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      await upsertBibleHighlight(uid, email, {
        verseKey,
        reference,
        excerpt,
        color,
        note,
        bookmarked,
        updatedAt: typeof updatedAt === 'string' ? updatedAt : new Date().toISOString(),
      });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to save Scripture highlight:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to save Scripture highlight.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/sacristy/highlight', requireAuth, async (req: AuthRequest, res) => {
    try {
      const verseKey = String(req.query.verseKey ?? '');
      if (!verseKey || verseKey.length > 160) {
        res.status(400).json({ error: 'Invalid highlight key.' });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email || 'priest@parish.local';
      await deleteBibleHighlight(uid, email, verseKey);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('Failed to remove Scripture highlight:', error);
      const message =
        error instanceof Error ? error.message : 'Unable to remove Scripture highlight.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/rosary/tts', async (req, res) => {
    try {
      const { text, voiceName } = req.body ?? {};
      if (typeof text !== 'string' || text.trim().length === 0) {
        res.status(400).json({ error: 'Narration text is required.' });
        return;
      }

      const result = await synthesizeRosarySpeechWav(text, voiceName);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(result.wavBuffer.length));
      res.setHeader('X-Rosary-TTS-Cache', result.cacheHit ? 'hit' : 'miss');
      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.send(result.wavBuffer);
    } catch (error: unknown) {
      console.error('Rosary TTS synthesis error:', error);
      const errObj = error as { status?: number; statusCode?: number; message?: string };
      const status =
        typeof errObj?.statusCode === 'number'
          ? errObj.statusCode
          : typeof errObj?.status === 'number'
          ? errObj.status
          : 500;
      const message =
        error instanceof Error ? error.message : 'Unable to generate Rosary audio.';
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  // Bible data cache for instant full-Scripture search (73 books) & live translation switching
  let webcBooksCache: BibleBookData[] | null = null;
  const remoteBookCache = new Map<string, BibleBookData>();

  function getAllWebcBooks(): BibleBookData[] {
    if (webcBooksCache) return webcBooksCache;
    const bibleDir = path.resolve(__dirname, 'public/bible/webc');
    const loaded: BibleBookData[] = [];
    for (const meta of BIBLE_CATALOG) {
      const filePath = path.join(bibleDir, `${meta.id}.json`);
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as BibleBookData;
        loaded.push(parsed);
      }
    }
    webcBooksCache = loaded;
    return loaded;
  }

  app.get('/api/bible/search', (req, res) => {
    try {
      const q = String(req.query.q ?? '').trim().toLowerCase();
      if (q.length < 2) {
        res.json({ hits: [] });
        return;
      }

      const books = getAllWebcBooks();
      const hits: BibleSearchHit[] = [];

      for (const book of books) {
        for (const ch of book.chapters) {
          for (const v of ch.verses) {
            const ref = `${book.name} ${ch.chapter}:${v.verse}`;
            if (
              v.text.toLowerCase().includes(q) ||
              ref.toLowerCase().includes(q)
            ) {
              hits.push({
                bookId: book.id,
                bookName: book.name,
                chapter: ch.chapter,
                verse: v.verse,
                text: v.text,
                verseKey: `bible:${book.id}:${ch.chapter}:${v.verse}`,
              });
              if (hits.length >= 40) {
                res.json({ hits });
                return;
              }
            }
          }
        }
      }

      res.json({ hits });
    } catch (error: unknown) {
      console.error('Bible search error:', error);
      res.status(500).json({ error: 'Unable to search Scripture.' });
    }
  });

  app.get('/api/bible/book/:translation/:bookId', async (req, res) => {
    try {
      const translation = String(req.params.translation ?? 'webc') as BibleTranslationId;
      const bookId = String(req.params.bookId ?? '').toLowerCase();
      const meta = BIBLE_CATALOG.find((b) => b.id === bookId);
      if (!meta) {
        res.status(404).json({ error: 'Unknown Bible book.' });
        return;
      }
      const bookMeta = meta;

      if (translation === 'webc') {
        const filePath = path.resolve(__dirname, 'public/bible/webc', `${bookMeta.id}.json`);
        if (!fs.existsSync(filePath)) {
          res.status(404).json({ error: 'Book dataset not found.' });
          return;
        }
        const raw = fs.readFileSync(filePath, 'utf8');
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(raw);
        return;
      }

      if (translation !== 'dra' && translation !== 'bsb') {
        res.status(400).json({ error: 'Unsupported Bible translation.' });
        return;
      }

      const cacheKey = `${translation}:${bookMeta.id}`;
      const cached = remoteBookCache.get(cacheKey);
      if (cached) {
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.json(cached);
        return;
      }

      const remoteTranslation = translation === 'dra' ? 'eng_dra' : 'BSB';
      let remoteCode = bookMeta.code;
      if (bookMeta.id === 'esther') remoteCode = 'EST';
      if (bookMeta.id === 'daniel') remoteCode = 'DAN';

      // Fetch book metadata from HelloAO to verify exact chapter count in this translation
      const booksRes = await fetch(`https://bible.helloao.org/api/${remoteTranslation}/books.json`);
      if (!booksRes.ok) {
        throw new Error(`Translation library unavailable (HTTP ${booksRes.status}).`);
      }
      const booksJson = (await booksRes.json()) as {
        books: Array<{ id: string; numberOfChapters: number }>;
      };
      const remoteMeta = booksJson.books.find((b) => b.id === remoteCode);
      if (!remoteMeta) {
        res.status(404).json({ error: `${bookMeta.name} is not included in this translation.` });
        return;
      }

      const chapters: BibleChapter[] = new Array(remoteMeta.numberOfChapters);
      const chapterNums = Array.from({ length: remoteMeta.numberOfChapters }, (_, i) => i + 1);
      let cursor = 0;
      const CONCURRENCY = 12;

      async function worker() {
        while (cursor < chapterNums.length) {
          const chNum = chapterNums[cursor++];
          const chRes = await fetch(
            `https://bible.helloao.org/api/${remoteTranslation}/${remoteCode}/${chNum}.json`
          );
          if (!chRes.ok) {
            throw new Error(`Failed loading ${bookMeta.name} ${chNum} (HTTP ${chRes.status}).`);
          }
          const chData = (await chRes.json()) as {
            chapter: {
              content: Array<{
                type: string;
                number?: number;
                content?: Array<string | HelloAoContentPart>;
              }>;
              footnotes?: Array<{ noteId: number; text: string }>;
            };
          };

          let heading = '';
          let subtitle = '';
          const footnotes = new Map((chData.chapter.footnotes ?? []).map((f) => [f.noteId, f.text]));
          const verses: Array<{ verse: number; text: string }> = [];

          for (const item of chData.chapter.content ?? []) {
            if (item.type === 'heading' && !heading) {
              heading = extractCleanVerseText(item.content ?? []);
            } else if (item.type === 'hebrew_subtitle' && !subtitle) {
              subtitle = extractCleanVerseText(item.content ?? []);
            } else if (item.type === 'verse' && typeof item.number === 'number') {
              let text = extractCleanVerseText(item.content ?? []);
              if (!text) {
                const noteText = (item.content ?? [])
                  .map((p) => (typeof p === 'object' && p.noteId !== undefined ? footnotes.get(p.noteId) : undefined))
                  .filter(Boolean)
                  .join(' ')
                  .trim();
                if (noteText) text = `[${noteText}]`;
              }
              if (text) {
                verses.push({ verse: item.number, text });
              }
            }
          }

          chapters[chNum - 1] = {
            chapter: chNum,
            heading: heading || subtitle || `${bookMeta.name} ${chNum}`,
            ...(subtitle && heading ? { subtitle } : {}),
            verses,
          };
        }
      }

      await Promise.all(Array.from({ length: Math.min(CONCURRENCY, chapterNums.length) }, () => worker()));

      const bookPayload: BibleBookData = {
        id: bookMeta.id,
        code: remoteCode,
        name: bookMeta.name,
        section: bookMeta.section,
        testament: bookMeta.testament,
        chapters,
      };
      remoteBookCache.set(cacheKey, bookPayload);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.json(bookPayload);
    } catch (error: unknown) {
      console.error('Bible book load error:', error);
      const message = error instanceof Error ? error.message : 'Unable to load Bible book.';
      res.status(500).json({ error: message });
    }
  });

  app.all('/api/*splat', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const httpServer = createHttpServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        ...(hmrDisabled ? { hmr: false } : {}),
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
