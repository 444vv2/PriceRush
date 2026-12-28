import type { GraphQLFormattedError } from 'graphql';

/**
 * An unexpected error carries the SQL and a stack trace. Nest writes it to the
 * log; the client is told only that it happened. An HttpException keeps its
 * text: Nest adds `originalError` to it.
 */
export function hideInternalError(error: GraphQLFormattedError): GraphQLFormattedError {
  const { code, originalError } = error.extensions ?? {};
  if (code !== 'INTERNAL_SERVER_ERROR' || originalError) return error;
  return { ...error, message: 'Internal server error', extensions: { code } };
}
