import { Controller, Get, Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from 'src/db/db.constants';
import { schema } from 'src/db/db.schema';
import { Item } from 'src/models/item';

@Controller('items')
export class ItemsController {
  constructor(@Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>) {}

  @Get()
  async findAll(): Promise<Item[]> {
    const items: Item[] = (await this.db.select().from(schema.item)).map(
      (row) => ({
        ...row,
        id: row.id.toString(),
      }),
    );
    return items;
  }
}
