import { HttpException } from '@nestjs/common';
import type { ExecutionResult, GraphQLError, GraphQLFormattedError } from 'graphql';

const INTERNAL_ERROR = 'Internal server error';

/**
 * An unexpected error carries the SQL and a stack trace. Nest writes it to the
 * log; the client is told only that it happened. An HttpException keeps its
 * text: Nest adds `originalError` to it.
 */
export function hideInternalError(error: GraphQLFormattedError): GraphQLFormattedError {
  const { code, originalError } = error.extensions ?? {};
  if (code !== 'INTERNAL_SERVER_ERROR' || originalError) return error;
  return { ...error, message: INTERNAL_ERROR, extensions: { code } };
}

/** The same for GraphQL over WebSocket, which formatError does not cover. */
export function hideInternalErrorsInResult(result: ExecutionResult) {
  if (!result.errors) return result;
  const shown = ({ originalError, message, path, locations }: GraphQLError) => ({
    message:
      !originalError || originalError instanceof HttpException ? message : INTERNAL_ERROR,
    path,
    locations,
  });
  return { ...result, errors: result.errors.map(shown) };
}
