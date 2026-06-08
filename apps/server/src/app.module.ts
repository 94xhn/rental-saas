import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { BuildingsModule } from './buildings/buildings.module';
import { RoomsModule } from './rooms/rooms.module';
import { TenantsModule } from './tenants/tenants.module';
import { LeasesModule } from './leases/leases.module';
import { BillsModule } from './bills/bills.module';
import { RepairsModule } from './repairs/repairs.module';

@Module({
  imports: [
    PrismaModule,
    BuildingsModule,
    RoomsModule,
    TenantsModule,
    LeasesModule,
    BillsModule,
    RepairsModule,
  ],
})
export class AppModule {}
