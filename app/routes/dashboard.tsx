import { useState } from "react";
import { redirect, useLoaderData } from "react-router";

import { clearAuthCookie, getAuthSessionFromRequest } from "../auth/token";
import { AppShell } from "../components/AppShell";
import { DashboardSummaryCard } from "../components/dashboard/DashboardSummaryCard";
import { PerformanceChartsSection } from "../components/dashboard/PerformanceChartsSection";
import { WeeklySummarySection } from "../components/dashboard/WeeklySummarySection";
import { ApiAuthError, ApiRequestError, getUserActivity, getUserInfo } from "../lib/api.server";
import { buildDashboardWeeks, getAverageHeartRate } from "../lib/dashboard";

function toIsoDate(value = new Date()): string {
  return value.toISOString().split("T")[0];
}

export async function loader({ request }: { request: Request }) {
  const session = getAuthSessionFromRequest(request);
  const token = session?.token ?? null;

  if (!token) {
    throw redirect("/login", {
      headers: {
        "Set-Cookie": clearAuthCookie(),
      },
    });
  }

  try {
    const userInfo = await getUserInfo(token, session?.userId);
    const activity = await getUserActivity(
      token,
      userInfo.profile.createdAt,
      toIsoDate(),
    );

    return {
      profile: userInfo.profile,
      statistics: userInfo.statistics,
      dashboardWeeks: buildDashboardWeeks(activity),
    };
  } catch (error) {
    if (error instanceof ApiAuthError) {
      throw redirect("/login", {
        headers: {
          "Set-Cookie": clearAuthCookie(),
        },
      });
    }

    if (error instanceof ApiRequestError) {
      throw redirect("/not-found");
    }

    throw redirect("/not-found");
  }
}

export default function DashboardPage() {
  const { dashboardWeeks, profile, statistics } = useLoaderData<typeof loader>();
  const initialWeekIndex = Math.max(dashboardWeeks.length - 1, 0);
  const [activeWeekIndex, setActiveWeekIndex] = useState(initialWeekIndex);
  const [activeLeftWeekIndex, setActiveLeftWeekIndex] = useState(initialWeekIndex);

  if (dashboardWeeks.length === 0) {
    return (
      <AppShell showFooter>
        <section className="figma-card figma-user-summary">
          <p>Aucune activite disponible pour le moment.</p>
        </section>
      </AppShell>
    );
  }

  const activeWeek = dashboardWeeks[activeWeekIndex];
  const activeLeftWeek = dashboardWeeks[activeLeftWeekIndex];
  const averageHeartRate = getAverageHeartRate(activeWeek.dailyBpm);

  const goToPreviousWeek = () => {
    setActiveWeekIndex((previous) =>
      (previous - 1 + dashboardWeeks.length) % dashboardWeeks.length,
    );
  };

  const goToNextWeek = () => {
    setActiveWeekIndex((previous) => (previous + 1) % dashboardWeeks.length);
  };

  const goToPreviousLeftWeek = () => {
    setActiveLeftWeekIndex((previous) =>
      (previous - 1 + dashboardWeeks.length) % dashboardWeeks.length,
    );
  };

  const goToNextLeftWeek = () => {
    setActiveLeftWeekIndex((previous) => (previous + 1) % dashboardWeeks.length);
  };

  const totalDistance = Number(statistics.totalDistance).toFixed(0);
  const averageFourWeeks =
    activeLeftWeek.weeklyDistanceSegments.length > 0
      ? Math.round(
          activeLeftWeek.weeklyDistanceSegments.reduce((sum, item) => sum + item.km, 0) /
            activeLeftWeek.weeklyDistanceSegments.length,
        )
      : 0;

  return (
    <AppShell showFooter>
      <DashboardSummaryCard profile={profile} totalDistance={totalDistance} />

      <PerformanceChartsSection
        averageFourWeeks={averageFourWeeks}
        averageHeartRate={averageHeartRate}
        activeWeek={activeWeek}
        activeLeftWeek={activeLeftWeek}
        onPreviousWeek={goToPreviousWeek}
        onNextWeek={goToNextWeek}
        onPreviousLeftWeek={goToPreviousLeftWeek}
        onNextLeftWeek={goToNextLeftWeek}
      />

      <WeeklySummarySection activeWeek={activeWeek} />
    </AppShell>
  );
}
