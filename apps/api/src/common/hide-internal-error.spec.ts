import { hideInternalError } from './hide-internal-error';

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
