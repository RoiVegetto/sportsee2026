import type {
  ActivitySession,
  DailyBpmPoint,
  DashboardWeekData,
} from "../mocks/sportSeeMock";

const WEEKDAY_LABELS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"] as const;
const SEGMENT_LABELS = ["S1", "S2", "S3", "S4"] as const;

function atStartOfDay(value: Date | string): Date {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function getStartOfWeek(value: Date | string): Date {
  const date = atStartOfDay(value);
  const dayOffset = (date.getDay() + 6) % 7;
  return addDays(date, -dayOffset);
}

function getEndOfWeek(value: Date | string): Date {
  return addDays(getStartOfWeek(value), 6);
}

function formatShortDate(value: Date): string {
  return value.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
  });
}

function formatLongDate(value: Date): string {
  return value.toLocaleDateString("fr-FR");
}

function buildDailyBpm(sessions: ActivitySession[]): DailyBpmPoint[] {
  const sessionsByDay = new Map<number, ActivitySession[]>();

  for (const session of sessions) {
    const dayIndex = (atStartOfDay(session.date).getDay() + 6) % 7;
    const entries = sessionsByDay.get(dayIndex) ?? [];
    entries.push(session);
    sessionsByDay.set(dayIndex, entries);
  }

  return WEEKDAY_LABELS.map((day, dayIndex) => {
    const entries = sessionsByDay.get(dayIndex) ?? [];

    if (entries.length === 0) {
      return { day, min: 0, max: 0, avg: 0 };
    }

    const totals = entries.reduce(
      (accumulator, session) => ({
        min: accumulator.min + session.heartRate.min,
        max: accumulator.max + session.heartRate.max,
        avg: accumulator.avg + session.heartRate.average,
      }),
      { min: 0, max: 0, avg: 0 },
    );

    return {
      day,
      min: Math.round(totals.min / entries.length),
      max: Math.round(totals.max / entries.length),
      avg: Math.round(totals.avg / entries.length),
    };
  });
}

export function buildDashboardWeeks(
  sessions: ActivitySession[],
  weeklyGoal?: number,
): DashboardWeekData[] {
  const sortedSessions = [...sessions].sort(
    (left, right) => new Date(left.date).getTime() - new Date(right.date).getTime(),
  );

  if (sortedSessions.length === 0) {
    return [];
  }

  const weeks = new Map<string, ActivitySession[]>();

  for (const session of sortedSessions) {
    const weekStart = getStartOfWeek(session.date);
    const key = weekStart.toISOString();
    const entries = weeks.get(key) ?? [];
    entries.push(session);
    weeks.set(key, entries);
  }

  const orderedWeeks = [...weeks.entries()].map(([weekStartIso, weekSessions]) => {
    const weekStart = new Date(weekStartIso);
    const weekEnd = getEndOfWeek(weekStart);
    const weeklyDistance = Number(
      weekSessions.reduce((sum, session) => sum + session.distance, 0).toFixed(1),
    );
    const weeklyTotalDuration = weekSessions.reduce(
      (sum, session) => sum + session.duration,
      0,
    );

    return {
      weekStart,
      weekEnd,
      sessions: weekSessions,
      weeklyDistance,
      weeklyTotalDuration,
      dailyBpm: buildDailyBpm(weekSessions),
    };
  });

  return orderedWeeks.map((week, index) => {
    const segmentStartIndex = Math.max(0, index - 3);
    const sourceSegments = orderedWeeks.slice(segmentStartIndex, index + 1);
    const paddedSegments: Array<(typeof sourceSegments)[number] | null> = [...sourceSegments];

    while (paddedSegments.length < 4) {
      paddedSegments.unshift(null);
    }

    const weeklyDistanceSegments = paddedSegments.map((segment, segmentIndex) => ({
      week: SEGMENT_LABELS[segmentIndex],
      km: segment?.weeklyDistance ?? 0,
    }));

    const firstSegmentWithData = paddedSegments.find(
      (segment): segment is (typeof sourceSegments)[number] => segment !== null,
    );
    const rangeStart = firstSegmentWithData?.weekStart ?? week.weekStart;

    return {
      id: week.weekStart.toISOString(),
      distanceRangeLabel: `${formatShortDate(rangeStart)} - ${formatShortDate(week.weekEnd)}`,
      bpmRangeLabel: `${formatShortDate(week.weekStart)} - ${formatShortDate(week.weekEnd)}`,
      weeklyWindowLabel: `Du ${formatLongDate(week.weekStart)} au ${formatLongDate(week.weekEnd)}`,
      weeklyDistanceSegments,
      dailyBpm: week.dailyBpm,
      weeklyGoal: weeklyGoal ?? 0,
      weeklyCompleted: week.sessions.length,
      weeklyTotalDuration: week.weeklyTotalDuration,
      weeklyDistance: week.weeklyDistance,
    };
  });
}

export function getAverageHeartRate(points: DailyBpmPoint[]): number {
  const values = points.map((point) => point.avg).filter((value) => value > 0);

  if (values.length === 0) {
    return 0;
  }

  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export function countCaloriesBurned(sessions: ActivitySession[]): number {
  return sessions.reduce((sum, session) => sum + session.caloriesBurned, 0);
}

export function countRestDays(
  sessions: ActivitySession[],
  startDate: string,
  endDate: string,
): number {
  const start = atStartOfDay(startDate);
  const end = atStartOfDay(endDate);

  if (start > end) {
    return 0;
  }

  const activeDays = new Set(sessions.map((session) => atStartOfDay(session.date).toISOString()));
  const totalDays = Math.floor((end.getTime() - start.getTime()) / 86400000) + 1;

  return Math.max(totalDays - activeDays.size, 0);
}