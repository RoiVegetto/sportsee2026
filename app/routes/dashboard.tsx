import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { redirect, useLoaderData } from "react-router";

import { clearAuthCookie, getAuthSessionFromRequest } from "../auth/token";
import { AppShell } from "../components/AppShell";
import { ApiAuthError, getUserActivity, getUserInfo } from "../lib/api.server";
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

    throw error;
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
  const weekDistanceData = activeLeftWeek.weeklyDistanceSegments;
  const bpmData = activeWeek.dailyBpm;
  const averageHeartRate = getAverageHeartRate(bpmData);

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
    weekDistanceData.length > 0
      ? Math.round(
          weekDistanceData.reduce((sum, item) => sum + item.km, 0) /
            weekDistanceData.length,
        )
      : 0;

  const weeklyGoal = activeWeek.weeklyGoal;
  const weeklyCompleted = activeWeek.weeklyCompleted;
  const hasWeeklyGoal = weeklyGoal > 0;
  const weeklyRemaining = hasWeeklyGoal ? Math.max(weeklyGoal - weeklyCompleted, 0) : 0;
  const weeklyDonutData = hasWeeklyGoal
    ? [
        { name: "realisees", value: weeklyCompleted, color: "#1f35f2" },
        { name: "restantes", value: weeklyRemaining, color: "#b8bcff" },
      ]
    : [{ name: "realisees", value: Math.max(weeklyCompleted, 1), color: "#1f35f2" }];
  const weeklyTotalDuration = activeWeek.weeklyTotalDuration;
  const weeklyDistance = activeWeek.weeklyDistance;

  return (
    <AppShell showFooter>
      <section className="figma-card figma-user-summary">
        <div className="summary-profile">
          <img
            src={profile.profilePicture}
            alt={`Photo de ${profile.firstName} ${profile.lastName}`}
            className="summary-avatar"
          />
          <div>
            <h1>
              {profile.firstName} {profile.lastName}
            </h1>
            <p>
              Membre depuis le {new Date(profile.createdAt).toLocaleDateString("fr-FR")}
            </p>
          </div>
        </div>
        <div className="summary-distance">
          <span>Distance totale parcourue</span>
          <div className="distance-badge">
            <span className="distance-badge-icon" aria-hidden>
              ✶
            </span>
            <span>{totalDistance} km</span>
          </div>
        </div>
      </section>

      <section className="figma-performance-section">
        <h2>Vos dernieres performances</h2>
        <div className="figma-performance-grid">
          <article className="figma-chart-card">
            <div className="figma-chart-head">
              <div>
                <p className="metric-title">{averageFourWeeks}km en moyenne</p>
                <p className="metric-subtitle">
                  Total des kilometres 4 dernieres semaines
                </p>
              </div>
              <div className="metric-range-nav" aria-label="Navigation periode graphique distance">
                <button type="button" className="metric-nav-btn" aria-label="Semaine precedente" onClick={goToPreviousLeftWeek}>
                  ‹
                </button>
                <p className="metric-range">{activeLeftWeek.distanceRangeLabel}</p>
                <button type="button" className="metric-nav-btn" aria-label="Semaine suivante" onClick={goToNextLeftWeek}>
                  ›
                </button>
              </div>
            </div>
            <div className="figma-chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weekDistanceData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 12 }}
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="#ececf0"
                  />
                  <XAxis dataKey="week" stroke="#8d8d93" />
                  <YAxis stroke="#8d8d93" />
                  <Tooltip />
                  <Bar
                    dataKey="km"
                    fill="#b8bcff"
                    radius={[10, 10, 10, 10]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="figma-chart-legend">
              <span className="legend-dot legend-dot-blue" />
              <span>Km</span>
            </div>
          </article>

          <article className="figma-chart-card">
            <div className="figma-chart-head">
              <div>
                <p className="metric-title metric-title-red">{averageHeartRate} BPM</p>
                <p className="metric-subtitle">Frequence cardiaque moyenne</p>
              </div>
              <div className="metric-range-nav" aria-label="Navigation periode graphique BPM">
                <button
                  type="button"
                  className="metric-nav-btn"
                  aria-label="Semaine precedente"
                  onClick={goToPreviousWeek}
                >
                  ‹
                </button>
                <p className="metric-range">{activeWeek.bpmRangeLabel}</p>
                <button
                  type="button"
                  className="metric-nav-btn"
                  aria-label="Semaine suivante"
                  onClick={goToNextWeek}
                >
                  ›
                </button>
              </div>
            </div>
            <div className="figma-chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={bpmData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 12 }}
                >
                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="#ececf0"
                  />
                  <XAxis dataKey="day" stroke="#8d8d93" />
                  <YAxis stroke="#8d8d93" domain={[130, 190]} />
                  <Tooltip />
                  <Bar
                    dataKey="min"
                    fill="#f5b7ac"
                    barSize={10}
                    radius={[8, 8, 0, 0]}
                  />
                  <Bar
                    dataKey="max"
                    fill="#ff320a"
                    barSize={10}
                    radius={[8, 8, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="avg"
                    stroke="#2a42ff"
                    strokeWidth={2}
                    dot={{ r: 2 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="figma-chart-legend figma-chart-legend-multi">
              <span className="legend-item">
                <span className="legend-dot legend-dot-pale" /> Min
              </span>
              <span className="legend-item">
                <span className="legend-dot legend-dot-red" /> Max BPM
              </span>
              <span className="legend-item">
                <span className="legend-dot legend-dot-blue" /> Moy BPM
              </span>
            </div>
          </article>
        </div>
      </section>

      <section className="figma-weekly-section">
        <h2>Cette semaine</h2>
        <p>{activeWeek.weeklyWindowLabel}</p>

        <div className="figma-weekly-grid">
          <article className="figma-weekly-donut-card">
            <h3>
              x{weeklyCompleted}
              {hasWeeklyGoal ? <span>sur objectif de {weeklyGoal}</span> : null}
            </h3>
            <p>Courses hebdomadaire realisees</p>

            <div className="weekly-donut-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={weeklyDonutData}
                    dataKey="value"
                    innerRadius={44}
                    outerRadius={72}
                    startAngle={90}
                    endAngle={-270}
                    cornerRadius={5}
                  >
                    {weeklyDonutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="weekly-donut-label weekly-donut-label-left">
                <span className="legend-dot legend-dot-blue" /> {weeklyCompleted} realisees
              </div>
              {hasWeeklyGoal ? (
                <div className="weekly-donut-label weekly-donut-label-right">
                  <span className="legend-dot legend-dot-soft-blue" /> {weeklyRemaining} restants
                </div>
              ) : null}
            </div>
          </article>

          <div className="figma-weekly-stats-stack">
            <article className="figma-weekly-stat-card">
              <p>Duree d'activite</p>
              <h3>{weeklyTotalDuration} <span>minutes</span></h3>
            </article>
            <article className="figma-weekly-stat-card">
              <p>Distance</p>
              <h3 className="weekly-distance-value">
                {weeklyDistance} <span>kilometres</span>
              </h3>
            </article>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
