import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const sacristyInventory = pgTable(
  'sacristy_inventory',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    color: text('color').notNull(),
    available: boolean('available').notNull().default(true),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('sacristy_inventory_user_color_idx').on(table.userId, table.color),
  ]
);

export const vestmentOverrides = pgTable(
  'vestment_overrides',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    isoDate: text('iso_date').notNull(),
    color: text('color').notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('vestment_overrides_user_date_idx').on(table.userId, table.isoDate),
  ]
);

export const sacristyMemos = pgTable(
  'sacristy_memos',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    isoDate: text('iso_date').notNull(),
    content: text('content').notNull().default(''),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('sacristy_memos_user_date_idx').on(table.userId, table.isoDate),
  ]
);

export const dailyIntentions = pgTable(
  'daily_intentions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    clientId: text('client_id').notNull(),
    isoDate: text('iso_date').notNull(),
    title: text('title').notNull(),
    category: text('category').notNull().default('Living'),
    massTime: text('mass_time').notNull().default(''),
    completed: boolean('completed').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('daily_intentions_user_client_idx').on(table.userId, table.clientId),
  ]
);

export const bibleHighlights = pgTable(
  'bible_highlights',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    verseKey: text('verse_key').notNull(),
    reference: text('reference').notNull(),
    excerpt: text('excerpt').notNull(),
    color: text('color').notNull().default('gold'),
    note: text('note').notNull().default(''),
    bookmarked: boolean('bookmarked').notNull().default(false),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('bible_highlights_user_verse_idx').on(table.userId, table.verseKey),
  ]
);

export const usersRelations = relations(users, ({ many }) => ({
  inventoryItems: many(sacristyInventory),
  overrides: many(vestmentOverrides),
  memos: many(sacristyMemos),
  intentions: many(dailyIntentions),
  highlights: many(bibleHighlights),
}));

export const sacristyInventoryRelations = relations(sacristyInventory, ({ one }) => ({
  user: one(users, {
    fields: [sacristyInventory.userId],
    references: [users.id],
  }),
}));

export const vestmentOverridesRelations = relations(vestmentOverrides, ({ one }) => ({
  user: one(users, {
    fields: [vestmentOverrides.userId],
    references: [users.id],
  }),
}));

export const sacristyMemosRelations = relations(sacristyMemos, ({ one }) => ({
  user: one(users, {
    fields: [sacristyMemos.userId],
    references: [users.id],
  }),
}));

export const dailyIntentionsRelations = relations(dailyIntentions, ({ one }) => ({
  user: one(users, {
    fields: [dailyIntentions.userId],
    references: [users.id],
  }),
}));

export const bibleHighlightsRelations = relations(bibleHighlights, ({ one }) => ({
  user: one(users, {
    fields: [bibleHighlights.userId],
    references: [users.id],
  }),
}));
