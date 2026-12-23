import { Module } from '@nestjs/common';
import { CollectorsModule } from './collectors/collectors.module';

@Module({
  imports: [CollectorsModule],
})
export class AppModule {}
