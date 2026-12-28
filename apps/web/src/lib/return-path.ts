// Same rule as the API: only same-site paths; "//host" or "/\host" leave the site,
// and so does "/<tab>/host", because URL parsing drops tabs and newlines.
export function safeReturnPath(value: string | null): string {
  if (!value || !value.startsWith("/")) return "/dashboard";
  if (value.startsWith("//") || /[\\\t\r\n]/.test(value)) return "/dashboard";
  return value;
}

/** "/login" or "/register" that leads on to the given page after signing in. */
export const withReturnTo = (path: string, returnTo?: string) =>
  returnTo ? `${path}?${new URLSearchParams({ returnTo })}` : path;

/** The login page that leads back to the page open now. */
export const loginPath = () =>
  withReturnTo("/login", window.location.pathname + window.location.search);

/** Where to go after signing in on this page. */
export const returnPathFromUrl = () =>
  safeReturnPath(new URLSearchParams(window.location.search).get("returnTo"));
