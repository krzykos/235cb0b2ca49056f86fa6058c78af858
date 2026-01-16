import { Module } from '@nestjs/common';
import { AppController } from './controllers/app.controller';
import { ItemsController } from './controllers/items/items.controller';
import { LocationsController } from './controllers/locations/locations.controller';
import { DatabaseModule } from './db/db.module';
import { LocationsService } from './controllers/locations/locations.service';

@Module({
  imports: [DatabaseModule],
  controllers: [AppController, ItemsController, LocationsController],
  providers: [LocationsService],
})
export class AppModule {}
