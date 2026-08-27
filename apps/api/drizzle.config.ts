import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
import process from 'process';

export default defineConfig({
  dialect: 'postgresql',
  schema: '../../packages/shared-types/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});