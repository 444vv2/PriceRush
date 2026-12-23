import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerService } from './scheduler.service';
import { KafkaModule } from '../kafka/kafka.module';

@Module({
  imports: [ScheduleModule.forRoot(), KafkaModule],
  providers: [SchedulerService],
})
export class SchedulerModule {}
