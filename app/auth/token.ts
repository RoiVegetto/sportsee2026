const TOKEN_COOKIE_NAME = "sportsee_token";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24; // 24h

export const AUTH_COOKIE_NAME = TOKEN_COOKIE_NAME;

export function createAuthCookie(token: string): string {
  const encodedToken = encodeURIComponent(token);
  return `${TOKEN_COOKIE_NAME}=${encodedToken}; Max-Age=${COOKIE_MAX_AGE_SECONDS}; Path=/; SameSite=Lax`;
}

export function clearAuthCookie(): string {
  return `${TOKEN_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`;
}

export function readAuthTokenFromCookieHeader(cookieHeader: string | null): string | null {
  if (!cookieHeader) {
    return null;
  }

  const segments = cookieHeader.split(";").map((segment) => segment.trim());
  const tokenPair = segments.find((segment) => segment.startsWith(`${TOKEN_COOKIE_NAME}=`));

  if (!tokenPair) {
    return null;
  }

  const token = tokenPair.substring(`${TOKEN_COOKIE_NAME}=`.length);
  return token ? decodeURIComponent(token) : null;
}

export function isAuthenticatedFromRequest(request: Request): boolean {
  const cookieHeader = request.headers.get("Cookie");
  return Boolean(readAuthTokenFromCookieHeader(cookieHeader));
}
