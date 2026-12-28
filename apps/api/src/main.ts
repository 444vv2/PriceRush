// First: cookie options read NODE_ENV as soon as their files are imported.
import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  // CORS and the OAuth redirects depend on it; without it a login fails with a
  // 500 only after the session cookie is set, so refuse to start instead.
  if (!URL.canParse(process.env.FRONTEND_URL ?? '')) {
    throw new Error('FRONTEND_URL must be the web app address, e.g. http://localhost:3000');
  }

  // Without the second secret refresh tokens would be signed with the first one
  // and accepted as access tokens for 7 days.
  const { JWT_SECRET, JWT_REFRESH_SECRET } = process.env;
  if (!JWT_SECRET || !JWT_REFRESH_SECRET || JWT_SECRET === JWT_REFRESH_SECRET) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be two different strings');
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  // Only JSON: a plain HTML form of another site is sent without a CORS check
  // and could sign a visitor in to the attacker's account.
  app.useBodyParser('json');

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
