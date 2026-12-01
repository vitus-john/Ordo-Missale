import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  bibleHighlights,
  dailyIntentions,
  sacristyInventory,
  sacristyMemos,
  users,
  vestmentOverrides,
} from './schema.ts';
import { LiturgicalColor, VESTMENT_ORDER } from '../data/vestments.ts';
import {
  BibleHighlight,
  DailyIntention,
  HighlightColor,
  IntentionCategory,
} from '../types/sacristy.ts';

export interface SacristyUserState {
  inventory: Record<LiturgicalColor, boolean>;
  overrides: Record<string, LiturgicalColor>;
  memos: Record<string, string>;
  intentions: DailyIntention[];
  highlights: Record<string, BibleHighlight>;
}

const DEFAULT_INVENTORY: Record<LiturgicalColor, boolean> = {
  green: true,
  white: true,
  violet: true,
  red: true,
  rose: true,
};

function isLiturgicalColor(val: string): val is LiturgicalColor {
  return (VESTMENT_ORDER as string[]).includes(val);
}

function isHighlightColor(val: string): val is HighlightColor {
  return val === 'gold' || val === 'crimson' || val === 'sage' || val === 'violet';
}

function isIntentionCategory(val: string): val is IntentionCategory {
  return (
    val === 'Living' ||
    val === 'Deceased' ||
    val === 'Thanksgiving' ||
    val === 'Parish'
  );
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string
) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName ?? null,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Unable to load account profile.', { cause: error });
  }
}

export async function getUserSacristyState(
  uid: string,
  email: string,
  displayName?: string
): Promise<SacristyUserState> {
  try {
    const user = await getOrCreateUser(uid, email, displayName);

    const [invRows, overrideRows, memoRows, intentionRows, highlightRows] =
      await Promise.all([
        db
          .select()
          .from(sacristyInventory)
          .where(eq(sacristyInventory.userId, user.id)),
        db
          .select()
          .from(vestmentOverrides)
          .where(eq(vestmentOverrides.userId, user.id)),
        db
          .select()
          .from(sacristyMemos)
          .where(eq(sacristyMemos.userId, user.id)),
        db
          .select()
          .from(dailyIntentions)
          .where(eq(dailyIntentions.userId, user.id))
          .orderBy(desc(dailyIntentions.createdAt)),
        db
          .select()
          .from(bibleHighlights)
          .where(eq(bibleHighlights.userId, user.id)),
      ]);

    const inventory: Record<LiturgicalColor, boolean> = { ...DEFAULT_INVENTORY };
    for (const row of invRows) {
      if (isLiturgicalColor(row.color)) {
        inventory[row.color] = row.available;
      }
    }
    if (!VESTMENT_ORDER.some((c) => inventory[c])) {
      inventory.white = true;
    }

    const overrides: Record<string, LiturgicalColor> = {};
    for (const row of overrideRows) {
      if (isLiturgicalColor(row.color)) {
        overrides[row.isoDate] = row.color;
      }
    }

    const memos: Record<string, string> = {};
    for (const row of memoRows) {
      memos[row.isoDate] = row.content;
    }

    const intentions: DailyIntention[] = intentionRows.map((row) => ({
      id: row.clientId,
      isoDate: row.isoDate,
      title: row.title,
      category: isIntentionCategory(row.category) ? row.category : 'Living',
      massTime: row.massTime,
      completed: row.completed,
    }));

    const highlights: Record<string, BibleHighlight> = {};
    for (const row of highlightRows) {
      highlights[row.verseKey] = {
        verseKey: row.verseKey,
        reference: row.reference,
        excerpt: row.excerpt,
        color: isHighlightColor(row.color) ? row.color : 'gold',
        note: row.note,
        bookmarked: row.bookmarked,
        updatedAt: row.updatedAt.toISOString(),
      };
    }

    return { inventory, overrides, memos, intentions, highlights };
  } catch (error) {
    console.error('Database query failed in getUserSacristyState:', error);
    throw new Error('Unable to load parish sacristy records.', { cause: error });
  }
}

export async function upsertInventoryColor(
  uid: string,
  email: string,
  color: LiturgicalColor,
  available: boolean
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const now = new Date();
    await db
      .insert(sacristyInventory)
      .values({
        userId: user.id,
        color,
        available,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [sacristyInventory.userId, sacristyInventory.color],
        set: {
          available,
          updatedAt: now,
        },
      });
  } catch (error) {
    console.error('Database query failed in upsertInventoryColor:', error);
    throw new Error('Unable to update vestment inventory.', { cause: error });
  }
}

export async function enableAllInventoryColors(uid: string, email: string) {
  try {
    const user = await getOrCreateUser(uid, email);
    const now = new Date();
    for (const color of VESTMENT_ORDER) {
      await db
        .insert(sacristyInventory)
        .values({
          userId: user.id,
          color,
          available: true,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [sacristyInventory.userId, sacristyInventory.color],
          set: {
            available: true,
            updatedAt: now,
          },
        });
    }
  } catch (error) {
    console.error('Database query failed in enableAllInventoryColors:', error);
    throw new Error('Unable to restore vestment inventory.', { cause: error });
  }
}

export async function upsertVestmentOverride(
  uid: string,
  email: string,
  isoDate: string,
  color: LiturgicalColor | null
) {
  try {
    const user = await getOrCreateUser(uid, email);
    if (color === null) {
      await db
        .delete(vestmentOverrides)
        .where(
          and(
            eq(vestmentOverrides.userId, user.id),
            eq(vestmentOverrides.isoDate, isoDate)
          )
        );
      return;
    }

    const now = new Date();
    await db
      .insert(vestmentOverrides)
      .values({
        userId: user.id,
        isoDate,
        color,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [vestmentOverrides.userId, vestmentOverrides.isoDate],
        set: {
          color,
          updatedAt: now,
        },
      });
  } catch (error) {
    console.error('Database query failed in upsertVestmentOverride:', error);
    throw new Error('Unable to save vestment selection.', { cause: error });
  }
}

export async function upsertSacristyMemo(
  uid: string,
  email: string,
  isoDate: string,
  content: string
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const now = new Date();
    await db
      .insert(sacristyMemos)
      .values({
        userId: user.id,
        isoDate,
        content,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [sacristyMemos.userId, sacristyMemos.isoDate],
        set: {
          content,
          updatedAt: now,
        },
      });
  } catch (error) {
    console.error('Database query failed in upsertSacristyMemo:', error);
    throw new Error('Unable to save celebrant notes.', { cause: error });
  }
}

export async function upsertDailyIntention(
  uid: string,
  email: string,
  intention: DailyIntention
) {
  try {
    const user = await getOrCreateUser(uid, email);
    await db
      .insert(dailyIntentions)
      .values({
        userId: user.id,
        clientId: intention.id,
        isoDate: intention.isoDate,
        title: intention.title,
        category: intention.category,
        massTime: intention.massTime,
        completed: intention.completed,
      })
      .onConflictDoUpdate({
        target: [dailyIntentions.userId, dailyIntentions.clientId],
        set: {
          title: intention.title,
          category: intention.category,
          massTime: intention.massTime,
          completed: intention.completed,
        },
      });
  } catch (error) {
    console.error('Database query failed in upsertDailyIntention:', error);
    throw new Error('Unable to save Mass intention.', { cause: error });
  }
}

export async function deleteDailyIntention(
  uid: string,
  email: string,
  clientId: string
) {
  try {
    const user = await getOrCreateUser(uid, email);
    await db
      .delete(dailyIntentions)
      .where(
        and(
          eq(dailyIntentions.userId, user.id),
          eq(dailyIntentions.clientId, clientId)
        )
      );
  } catch (error) {
    console.error('Database query failed in deleteDailyIntention:', error);
    throw new Error('Unable to delete Mass intention.', { cause: error });
  }
}

export async function upsertBibleHighlight(
  uid: string,
  email: string,
  highlight: BibleHighlight
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const now = new Date();
    await db
      .insert(bibleHighlights)
      .values({
        userId: user.id,
        verseKey: highlight.verseKey,
        reference: highlight.reference,
        excerpt: highlight.excerpt,
        color: highlight.color,
        note: highlight.note,
        bookmarked: highlight.bookmarked,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [bibleHighlights.userId, bibleHighlights.verseKey],
        set: {
          color: highlight.color,
          note: highlight.note,
          bookmarked: highlight.bookmarked,
          updatedAt: now,
        },
      });
  } catch (error) {
    console.error('Database query failed in upsertBibleHighlight:', error);
    throw new Error('Unable to save Scripture highlight.', { cause: error });
  }
}

export async function deleteBibleHighlight(
  uid: string,
  email: string,
  verseKey: string
) {
  try {
    const user = await getOrCreateUser(uid, email);
    await db
      .delete(bibleHighlights)
      .where(
        and(
          eq(bibleHighlights.userId, user.id),
          eq(bibleHighlights.verseKey, verseKey)
        )
      );
  } catch (error) {
    console.error('Database query failed in deleteBibleHighlight:', error);
    throw new Error('Unable to remove Scripture highlight.', { cause: error });
  }
}
