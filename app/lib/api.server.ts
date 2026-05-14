import { readAuthTokenFromCookieHeader } from "../auth/token";
import type {
  ActivitySession,
  ApiLoginResponse,
  ApiUserInfoResponse,
  MockUserRecord,
  UserProfile,
} from "../mocks/sportSeeMock";
import {
  findMockUserById,
  findMockUserByProfile,
  mockActivitySessions,
  mockUsers,
} from "../mocks/sportSeeMock";

const DEFAULT_API_BASE_URL = "http://localhost:8000";
const DEFAULT_DATA_SOURCE = "api";

type DataSource = "api" | "mock";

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

function getDataSource(): DataSource {
  const value = (process.env.SPORTSEE_DATA_SOURCE ?? DEFAULT_DATA_SOURCE).toLowerCase();
  return value === "mock" ? "mock" : "api";
}

function isMockMode(): boolean {
  return getDataSource() === "mock";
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
  let response: Response;

  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init.headers,
      },
    });
  } catch {
    throw new ApiRequestError("Le serveur est inaccessible. Verifie que le backend tourne ou passe en mode mock.", 503);
  }

  if (response.status === 401 || response.status === 403) {
    throw new ApiAuthError(await readErrorMessage(response), response.status);
  }

  if (!response.ok) {
    throw new ApiRequestError(await readErrorMessage(response), response.status);
  }

  return (await response.json()) as T;
}

function buildMockToken(userId: string): string {
  return `mock-token-${userId}`;
}

function isMockTokenValid(token: string, userId?: string | null): boolean {
  if (userId) {
    return token === buildMockToken(userId);
  }

  return mockUsers.some((user) => token === buildMockToken(user.userId));
}

function findMockUserByToken(token: string, userId?: string | null): MockUserRecord | null {
  if (userId) {
    const user = findMockUserById(userId);

    if (!user) {
      return null;
    }

    return token === buildMockToken(user.userId) ? user : null;
  }

  return mockUsers.find((user) => token === buildMockToken(user.userId)) ?? null;
}

function computeStatisticsFromActivity(activity: ActivitySession[]) {
  return {
    totalDistance: activity.reduce((sum, session) => sum + session.distance, 0).toFixed(1),
    totalSessions: activity.length,
    totalDuration: activity.reduce((sum, session) => sum + session.duration, 0),
  };
}

function filterActivityByDateRange(
  activity: ActivitySession[],
  startWeek: string,
  endWeek: string,
): ActivitySession[] {
  const start = new Date(startWeek);
  const end = new Date(endWeek);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return activity;
  }

  return activity.filter((session) => {
    const date = new Date(session.date);

    if (Number.isNaN(date.getTime())) {
      return false;
    }

    return date >= start && date <= end;
  });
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
  if (isMockMode()) {
    if (!username || !password) {
      throw new ApiRequestError("Nom d'utilisateur et mot de passe requis.", 400);
    }

    const user = mockUsers.find(
      (candidate) =>
        candidate.username.toLowerCase() === username.toLowerCase() &&
        candidate.password === password,
    );

    if (!user) {
      throw new ApiRequestError("Identifiants invalides.", 401);
    }

    return {
      token: buildMockToken(user.userId),
      userId: user.userId,
    };
  }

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
  if (isMockMode()) {
    if (!token || !isMockTokenValid(token, userId)) {
      throw new ApiAuthError("Unauthorized", 401);
    }

    const user = findMockUserByToken(token, userId);

    if (!user) {
      throw new ApiAuthError("Unauthorized", 401);
    }

    return {
      profile: user.profile,
      statistics: computeStatisticsFromActivity(mockActivitySessions),
    };
  }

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
  if (isMockMode()) {
    if (!token || !isMockTokenValid(token)) {
      throw new ApiAuthError("Unauthorized", 401);
    }

    return filterActivityByDateRange(mockActivitySessions, startWeek, endWeek);
  }

  const params = new URLSearchParams({ startWeek, endWeek });

  return apiFetch<ActivitySession[]>(`/api/user-activity?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}