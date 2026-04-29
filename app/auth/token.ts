const TOKEN_COOKIE_NAME = "sportsee_token";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24; // 24h

export const AUTH_COOKIE_NAME = TOKEN_COOKIE_NAME;

export interface AuthSession {
  token: string;
  userId: string | null;
}

export function createAuthCookie(token: string, userId?: string | null): string {
  const encodedSession = encodeURIComponent(
    JSON.stringify({ token, userId: userId ?? null }),
  );
  return `${TOKEN_COOKIE_NAME}=${encodedSession}; Max-Age=${COOKIE_MAX_AGE_SECONDS}; Path=/; SameSite=Lax`;
}

export function clearAuthCookie(): string {
  return `${TOKEN_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`;
}

function readAuthCookieValue(cookieHeader: string | null): string | null {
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

export function readAuthSessionFromCookieHeader(cookieHeader: string | null): AuthSession | null {
  const cookieValue = readAuthCookieValue(cookieHeader);

  if (!cookieValue) {
    return null;
  }

  try {
    const parsed = JSON.parse(cookieValue) as Partial<AuthSession>;

    if (typeof parsed.token === "string" && parsed.token.length > 0) {
      return {
        token: parsed.token,
        userId: typeof parsed.userId === "string" ? parsed.userId : null,
      };
    }
  } catch {
    return {
      token: cookieValue,
      userId: null,
    };
  }

  return null;
}

export function readAuthTokenFromCookieHeader(cookieHeader: string | null): string | null {
  return readAuthSessionFromCookieHeader(cookieHeader)?.token ?? null;
}

export function getAuthSessionFromRequest(request: Request): AuthSession | null {
  return readAuthSessionFromCookieHeader(request.headers.get("Cookie"));
}

export function isAuthenticatedFromRequest(request: Request): boolean {
  return Boolean(getAuthSessionFromRequest(request)?.token);
}
