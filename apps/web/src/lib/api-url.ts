/**
 * The site proxies the API under its own address (rewrites in next.config.ts),
 * so the browser never needs to know where the API runs. That keeps the site
 * working from a phone, where "localhost" is the phone itself.
 */
export const API_URL = "/api";
