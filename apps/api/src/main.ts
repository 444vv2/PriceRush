import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads',
    // Serve uploads strictly as their declared type, never sniffed as HTML.
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });

  app.use(cookieParser());

  app.enableCors({
    origin: process.env.FRONTEND_URL!,
    credentials: true,
  });
  await app.listen(3001);
}
bootstrap();
