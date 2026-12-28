import { NotFoundException } from '@nestjs/common';
import { GraphQLError } from 'graphql';
import { hideInternalError, hideInternalErrorsInResult } from './hide-internal-error';

describe('hideInternalError', () => {
  it('hides the query of a failed database request', () => {
    const shown = hideInternalError({
      message: 'Failed query: select "id" from "users"',
      path: ['storeDiscounts'],
      extensions: { code: 'INTERNAL_SERVER_ERROR', stacktrace: ['at C:/project'] },
    });
    expect(shown).toEqual({
      message: 'Internal server error',
      path: ['storeDiscounts'],
      extensions: { code: 'INTERNAL_SERVER_ERROR' },
    });
  });

  it.each([
    { message: 'Unauthorized', extensions: { code: 'UNAUTHENTICATED' } },
    // Nest gives a 404 this code too.
    {
      message: 'Product not found',
      extensions: { code: 'INTERNAL_SERVER_ERROR', status: 404, originalError: {} },
    },
  ])('keeps $message', (error) => {
    expect(hideInternalError(error)).toBe(error);
  });
});

describe('hideInternalErrorsInResult', () => {
  it('hides only the text of unexpected errors', () => {
    const failed = (originalError?: Error) =>
      new GraphQLError(originalError?.message ?? 'Cannot query field', { originalError });
    const { errors } = hideInternalErrorsInResult({
      errors: [failed(new Error('Failed query: select')), failed(new NotFoundException('No item')), failed()],
    });
    expect(errors?.map((e) => e.message)).toEqual([
      'Internal server error',
      'No item',
      'Cannot query field',
    ]);
  });

  it('leaves a result without errors as it is', () => {
    const result = { data: { total: 1 } };
    expect(hideInternalErrorsInResult(result)).toBe(result);
  });
});
