import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

import type { DashboardWeekData } from "../../lib/sportsee.types";

interface WeeklySummarySectionProps {
  activeWeek: DashboardWeekData;
}

export function WeeklySummarySection({ activeWeek }: WeeklySummarySectionProps) {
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

  return (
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
            <h3>
              {activeWeek.weeklyTotalDuration} <span>minutes</span>
            </h3>
          </article>
          <article className="figma-weekly-stat-card">
            <p>Distance</p>
            <h3 className="weekly-distance-value">
              {activeWeek.weeklyDistance} <span>kilometres</span>
            </h3>
          </article>
        </div>
      </div>
    </section>
  );
}
