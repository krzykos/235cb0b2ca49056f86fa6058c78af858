import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from 'src/db/db.constants';
import { schema } from 'src/db/db.schema';
import { Inventory } from 'src/models/inventory';
import { Location } from 'src/models/location';
import { LocationsService } from './locations.service';
import { Item } from 'src/models/item';

type ReceiveInventoryRequest = {
  itemId: string;
  quantity: number;
};

type TransferInventoryRequest = {
  itemId: string;
  targetLocationId: string;
  quantity: number;
};

@Controller('locations')
export class LocationsController {
  constructor(
    @Inject(DRIZZLE) private db: NodePgDatabase<typeof schema>,
    private readonly locationsService: LocationsService,
  ) {}

  @Get()
  async findAll(): Promise<Location[]> {
    const locations: Location[] = (
      await this.db.select().from(schema.location)
    ).map((row) => ({
      ...row,
      id: row.id.toString(),
    }));
    return locations;
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Location> {
    let location: Location | undefined;
    try {
      location = await this.locationsService.findLocation(id);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'error',
      );
    }
    if (!location) throw new NotFoundException('Location not found');

    return location;
  }

  @Get(':id/inventory')
  async findInventory(@Param('id') id: string): Promise<Inventory[]> {
    let location: Location | undefined;
    try {
      location = await this.locationsService.findLocation(id);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'error',
      );
    }
    if (!location) throw new NotFoundException('Location not found');

    const inventory: Inventory[] = (
      await this.db
        .select()
        .from(schema.inventory)
        .innerJoin(
          schema.location,
          eq(schema.inventory.locationId, schema.location.id),
        )
        .innerJoin(schema.item, eq(schema.inventory.itemId, schema.item.id))
        .where(eq(schema.inventory.locationId, BigInt(location.id)))
    ).map((row) => ({
      id: row.inventory.id.toString(),
      locationId: row.inventory.locationId.toString(),
      locationName: row.location.name.toString(),
      itemId: row.inventory.itemId.toString(),
      itemName: row.item.name,
      quantity: row.inventory.quantity,
    }));

    const existing = new Set<string>();
    for (const line of inventory) {
      existing.add(line.itemId);
    }
    const items: Item[] = (await this.db.select().from(schema.item)).map(
      (row) => ({
        ...row,
        id: row.id.toString(),
      }),
    );
    const nonpresentInventory: Inventory[] = items
      .filter(({ id }) => !existing.has(id))
      .map((item) => ({
        id: '0',
        locationId: location.id,
        locationName: location.name,
        itemId: item.id.toString(),
        itemName: item.name,
        quantity: 0,
      }));

    return [...inventory, ...nonpresentInventory];
  }

  @Post(':id/inventory/receive')
  async receiveInventory(
    @Param('id') id: string,
    @Body() body: ReceiveInventoryRequest,
  ): Promise<void> {
    let location: Location | undefined;
    try {
      location = await this.locationsService.findLocation(id);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'error',
      );
    }
    if (!location) throw new NotFoundException('Location not found');

    // TODO: validate item

    await this.db.transaction(async (tx) => {
      await this.locationsService.incrementLocationInventory(
        tx as any, // TODO
        location.id,
        body.itemId,
        body.quantity,
      );

      await tx.insert(schema.audit).values({
        event: 'inventory_receive',
        data: {
          locationId: location.id,
          itemId: body.itemId,
          quantity: body.quantity,
        },
        userName: 'TODO',
      });
    });
  }

  @Post(':id/inventory/transfer')
  async transferInventory(
    @Param('id') id: string,
    @Body() body: TransferInventoryRequest,
  ): Promise<void> {
    let sourceLocation: Location | undefined;
    let targetLocation: Location | undefined;
    try {
      sourceLocation = await this.locationsService.findLocation(id);
      targetLocation = await this.locationsService.findLocation(
        body.targetLocationId,
      );
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'error',
      );
    }
    if (!sourceLocation || !targetLocation)
      throw new NotFoundException('Location not found');
    if (sourceLocation.id === targetLocation.id)
      throw new BadRequestException('Cannot transfer to the same location');
    if (body.quantity <= 0)
      throw new BadRequestException('Quantity must be a positive number');

    // TODO: validate item

    await this.db.transaction(async (tx) => {
      const inventory = await tx
        .select()
        .from(schema.inventory)
        .where(
          and(
            eq(schema.inventory.locationId, BigInt(sourceLocation.id)),
            eq(schema.inventory.itemId, BigInt(body.itemId)),
          ),
        );
      if (!inventory[0])
        throw new BadRequestException(
          'Source location does not have item in stock',
        );

      await tx
        .update(schema.inventory)
        .set({
          quantity: sql`${schema.inventory.quantity} - ${body.quantity}`,
        })
        .where(and(eq(schema.inventory.id, inventory[0].id)));
      // TODO: catch chk_inventory_quantity_positive

      await this.locationsService.incrementLocationInventory(
        tx as any, // TODO
        targetLocation.id,
        body.itemId,
        body.quantity,
      );

      await tx.insert(schema.audit).values({
        event: 'inventory_transfer',
        data: {
          sourceLocationId: sourceLocation.id,
          targetLocationId: targetLocation.id,
          itemId: body.itemId,
          quantity: body.quantity,
        },
        userName: 'TODO',
      });
    });
  }
}
