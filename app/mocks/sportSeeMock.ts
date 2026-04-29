export interface UserProfile {
  firstName: string;
  lastName: string;
  createdAt: string;
  age: number;
  weight: number;
  height: number;
  profilePicture: string;
  gender?: string;
}

export interface ActivityHeartRate {
  min: number;
  max: number;
  average: number;
}

export interface ActivitySession {
  date: string;
  distance: number;
  duration: number;
  heartRate: ActivityHeartRate;
  caloriesBurned: number;
}

export interface ApiLoginResponse {
  token: string;
  userId: string;
}

export interface ApiUserInfoResponse {
  profile: UserProfile;
  statistics: {
    totalDistance: string;
    totalSessions: number;
    totalDuration: number;
  };
}

export interface DailyBpmPoint {
  day: string;
  min: number;
  max: number;
  avg: number;
}

export interface WeeklyDistanceSegment {
  week: string;
  km: number;
}

export interface DashboardWeekData {
  id: string;
  distanceRangeLabel: string;
  bpmRangeLabel: string;
  weeklyWindowLabel: string;
  weeklyDistanceSegments: WeeklyDistanceSegment[];
  dailyBpm: DailyBpmPoint[];
  weeklyGoal: number;
  weeklyCompleted: number;
  weeklyTotalDuration: number;
  weeklyDistance: number;
}

export interface MockUserRecord {
  userId: string;
  username: string;
  password: string;
  profile: UserProfile;
}

export const demoCredentials = {
  username: "sophiemartin",
  password: "password123",
} as const;

export const mockUserProfile: UserProfile = {
  firstName: "Sophie",
  lastName: "Martin",
  createdAt: "2025-01-01",
  age: 32,
  weight: 60,
  height: 165,
  gender: "female",
  profilePicture: "http://localhost:8000/images/sophie.jpg",
};

export const mockUsers: MockUserRecord[] = [
  {
    userId: "user123",
    username: "sophiemartin",
    password: "password123",
    profile: mockUserProfile,
  },
  {
    userId: "user789",
    username: "emmaleroy",
    password: "password789",
    profile: {
      firstName: "Emma",
      lastName: "Leroy",
      createdAt: "2025-01-01",
      age: 28,
      weight: 62,
      height: 170,
      gender: "female",
      profilePicture: "http://localhost:8000/images/emma.jpg",
    },
  },
  {
    userId: "user456",
    username: "marcdubois",
    password: "password456",
    profile: {
      firstName: "Marc",
      lastName: "Dubois",
      createdAt: "2025-01-01",
      age: 45,
      weight: 85,
      height: 180,
      gender: "male",
      profilePicture: "http://localhost:8000/images/marc.jpg",
    },
  },
];

export function findMockUserById(userId: string | null | undefined): MockUserRecord | null {
  if (!userId) {
    return null;
  }

  return mockUsers.find((user) => user.userId === userId) ?? null;
}

export function findMockUserByProfile(profile: UserProfile): MockUserRecord | null {
  return (
    mockUsers.find(
      (user) =>
        user.profile.firstName === profile.firstName &&
        user.profile.lastName === profile.lastName &&
        user.profile.createdAt === profile.createdAt &&
        user.profile.profilePicture === profile.profilePicture,
    ) ?? null
  );
}

export const mockActivitySessions: ActivitySession[] = [
  {
    date: "2026-04-05",
    distance: 8.8,
    duration: 57,
    heartRate: { min: 139, max: 178, average: 161 },
    caloriesBurned: 610,
  },
  {
    date: "2026-04-12",
    distance: 6.5,
    duration: 42,
    heartRate: { min: 141, max: 177, average: 163 },
    caloriesBurned: 460,
  },
  {
    date: "2026-04-19",
    distance: 10,
    duration: 65,
    heartRate: { min: 137, max: 179, average: 160 },
    caloriesBurned: 690,
  },
  {
    date: "2026-04-26",
    distance: 7.5,
    duration: 48,
    heartRate: { min: 140, max: 177, average: 162 },
    caloriesBurned: 525,
  },
];

export const mockUserInfoResponse: ApiUserInfoResponse = {
  profile: mockUserProfile,
  statistics: {
    totalDistance: mockActivitySessions
      .reduce((sum, session) => sum + session.distance, 0)
      .toFixed(1),
    totalSessions: mockActivitySessions.length,
    totalDuration: mockActivitySessions.reduce(
      (sum, session) => sum + session.duration,
      0,
    ),
  },
};