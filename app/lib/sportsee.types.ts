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
