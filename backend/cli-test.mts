import 'dotenv/config';
import process from 'node:process';

import { drizzle } from 'drizzle-orm/node-postgres'; // or mysql2, etc.
import { Client } from 'pg';

import {
  pgTable,
  bigint,
  integer,
  varchar,
  unique,
  check,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

await client.connect();
const db = drizzle(client);

export const location = pgTable('location', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().generatedAlwaysAsIdentity(),
  name: varchar('name', { length: 255 }).notNull(),
});

export const item = pgTable('item', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().generatedAlwaysAsIdentity(),
  name: varchar('name', { length: 255 }).notNull(),
});

export const inventory = pgTable(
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

const allItems = (await db.select().from(item)).map((row) => ({
  ...row,
  id: row.id.toString(),
}));
console.log(allItems);
