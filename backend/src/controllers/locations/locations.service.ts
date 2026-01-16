import { Inject, Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import {
  NodePgDatabase,
  NodePgQueryResultHKT,
} from 'drizzle-orm/node-postgres';
import { PgTransaction } from 'drizzle-orm/pg-core';
import { DRIZZLE } from 'src/db/db.constants';
import { schema } from 'src/db/db.schema';
import { Location } from 'src/models/location';

export type DbTransaction = PgTransaction<
  NodePgQueryResultHKT,
  typeof schema,
  Record<string, never>
>;

@Injectable()
export class LocationsService {
  constructor(@Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>) {}

  public async findLocation(id: string): Promise<Location | undefined> {
    let idv: bigint;
    try {
      idv = BigInt(id);
    } catch (e) {
      console.error(e);
      throw new Error('Invalid ID format');
    }
    const locations: Location[] = (
      await this.db
        .select()
        .from(schema.location)
        .where(eq(schema.location.id, idv))
    ).map((row) => ({
      ...row,
      id: row.id.toString(),
    }));

    return locations[0];
  }

  public async incrementLocationInventory(
    tx: DbTransaction,
    locationId: string,
    itemId: string,
    quantity: number,
  ): Promise<void> {
    await tx
      .insert(schema.inventory)
      .values({
        itemId: BigInt(itemId),
        locationId: BigInt(locationId),
        quantity: quantity,
      })
      .onConflictDoUpdate({
        target: [schema.inventory.itemId, schema.inventory.locationId],
        set: {
          quantity: sql`${schema.inventory.quantity} + ${quantity}`,
        },
      });
  }
}
