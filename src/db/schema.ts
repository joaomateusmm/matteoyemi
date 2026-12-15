import { pgTable, text, bigint, jsonb } from 'drizzle-orm/pg-core';

export const records = pgTable('matteo_records', {
  pk: text('pk').primaryKey(),
  collection: text('collection').notNull(),
  id: text('id').notNull(),
  data: jsonb('data').$type<Record<string, unknown>>().notNull(),
  updatedAt: bigint('updated_at', { mode: 'number' })
    .notNull()
    .$defaultFn(() => Date.now()),
});
