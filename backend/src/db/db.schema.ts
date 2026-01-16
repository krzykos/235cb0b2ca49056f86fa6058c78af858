import {
  pgTable,
  bigint,
  integer,
  varchar,
  unique,
  check,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

const location = pgTable('location', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().generatedAlwaysAsIdentity(),
  name: varchar('name', { length: 255 }).notNull(),
});

const item = pgTable('item', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().generatedAlwaysAsIdentity(),
  name: varchar('name', { length: 255 }).notNull(),
});

const inventory = pgTable(
  'inventory',
  {
    id: bigint('id', { mode: 'bigint' })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    locationId: bigint('location_id', { mode: 'bigint' })
      .references(() => location.id)
      .notNull(),
    itemId: bigint('item_id', { mode: 'bigint' })
      .references(() => item.id)
      .notNull(),
    quantity: integer('quantity').notNull(),
  },
  (table) => [
    unique('uq_inventory_item_location').on(table.itemId, table.locationId),
    check('chk_inventory_quantity_positive', sql`${table.quantity} >= 0`),
  ],
);

const audit = pgTable('audit', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().generatedAlwaysAsIdentity(),
  event: varchar('event', { length: 50 }).notNull(),
  data: jsonb('data').$type<Record<string, any>>().notNull(),
  userName: varchar('user_name', { length: 100 }).notNull(),
  createdAt: timestamp('occurred_at', { withTimezone: true })
    .default(sql`now()`)
    .notNull(),
});

export const schema = {
  location,
  item,
  inventory,
  audit,
};
