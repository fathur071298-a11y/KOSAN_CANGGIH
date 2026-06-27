import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { PrismaModule } from '../../common/prisma/prisma.module';
import { SmartLockController } from './smart-lock.controller';
import { SmartLockService } from './smart-lock.service';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({ name: 'whatsapp' }),
  ],
  controllers: [SmartLockController],
  providers: [SmartLockService],
  exports: [SmartLockService],
})
export class SmartLockModule {}
