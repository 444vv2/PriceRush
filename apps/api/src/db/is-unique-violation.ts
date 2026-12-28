const UNIQUE_VIOLATION = '23505';

/** A parallel request saved the same unique value first. Drizzle keeps the Postgres error in `cause`. */
export const isUniqueViolation = (error: unknown) =>
  (error as { cause?: { code?: string } }).cause?.code === UNIQUE_VIOLATION;
