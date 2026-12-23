import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerService } from './scheduler.service';
import { KafkaProducerService } from '../kafka/producer';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [SchedulerService, KafkaProducerService],
})
export class SchedulerModule {}
