import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import process from 'process';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  const port = process.env.NOTIFIER_PORT ?? 3004;
  await app.listen(port);
  console.log(`Notifier service is running on port ${port}`);
}
bootstrap();

