import { readAuthTokenFromCookieHeader } from "../auth/token";
import type {
  ActivitySession,
  ApiLoginResponse,
  ApiUserInfoResponse,
  UserProfile,
} from "../mocks/sportSeeMock";
import { findMockUserById, findMockUserByProfile } from "../mocks/sportSeeMock";

const DEFAULT_API_BASE_URL = "http://localhost:8000";

export class ApiAuthError extends Error {
  status: number;

  constructor(message = "Unauthorized", status = 401) {
    super(message);
    this.name = "ApiAuthError";
    this.status = status;
  }
}

export class ApiRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

function getApiBaseUrl(): string {
  return process.env.SPORTSEE_API_URL ?? DEFAULT_API_BASE_URL;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { message?: string };
    return payload.message ?? `API request failed with status ${response.status}`;
  } catch {
    return `API request failed with status ${response.status}`;
  }
}

async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init.headers,
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new ApiAuthError(await readErrorMessage(response), response.status);
  }

  if (!response.ok) {
    throw new ApiRequestError(await readErrorMessage(response), response.status);
  }

  return (await response.json()) as T;
}

export function getAuthTokenFromRequest(request: Request): string | null {
  return readAuthTokenFromCookieHeader(request.headers.get("Cookie"));
}

function enrichUserProfile(profile: UserProfile, userId?: string | null): UserProfile {
  const matchedUser = findMockUserById(userId) ?? findMockUserByProfile(profile);

  if (!matchedUser?.profile.gender) {
    return profile;
  }

  return {
    ...profile,
    gender: matchedUser.profile.gender,
  };
}

export async function loginWithApi(
  username: string,
  password: string,
): Promise<ApiLoginResponse> {
  return apiFetch<ApiLoginResponse>("/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });
}

export async function getUserInfo(
  token: string,
  userId?: string | null,
): Promise<ApiUserInfoResponse> {
  const response = await apiFetch<ApiUserInfoResponse>("/api/user-info", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return {
    ...response,
    profile: enrichUserProfile(response.profile, userId),
  };
}

export async function getUserActivity(
  token: string,
  startWeek: string,
  endWeek: string,
): Promise<ActivitySession[]> {
  const params = new URLSearchParams({ startWeek, endWeek });

  return apiFetch<ActivitySession[]>(`/api/user-activity?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}