import {
  mysqlTable,
  int,
  varchar,
  text,
  decimal,
  timestamp,
  mysqlEnum,
} from 'drizzle-orm/mysql-core';

export const artworks = mysqlTable('artworks', {
  id: int('id').primaryKey().autoincrement(),
  title: varchar('title', { length: 255 }).notNull(),
  class_name: varchar('class_name', { length: 255 }),
  image_url: varchar('image_url', { length: 255 }).notNull(),
  description: text('description'),
  medium: varchar('medium', { length: 255 }),
  dimensions: varchar('dimensions', { length: 255 }),
  price: decimal('price', { precision: 10, scale: 2 }),
  etsy_url: varchar('etsy_url', { length: 255 }),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const commissions = mysqlTable('commissions', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  description: text('description').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  status: mysqlEnum('status', [
    'pending',
    'in_progress',
    'completed',
    'cancelled',
  ]).default('pending'),
});

export type ArtworkRow = typeof artworks.$inferSelect;
export type CommissionInsert = typeof commissions.$inferInsert;
