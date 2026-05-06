import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { DashboardWeekData } from "../../lib/sportsee.types";

interface PerformanceChartsSectionProps {
  averageFourWeeks: number;
  averageHeartRate: number;
  activeWeek: DashboardWeekData;
  activeLeftWeek: DashboardWeekData;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  onPreviousLeftWeek: () => void;
  onNextLeftWeek: () => void;
}

export function PerformanceChartsSection({
  averageFourWeeks,
  averageHeartRate,
  activeWeek,
  activeLeftWeek,
  onPreviousWeek,
  onNextWeek,
  onPreviousLeftWeek,
  onNextLeftWeek,
}: PerformanceChartsSectionProps) {
  const weekDistanceData = activeLeftWeek.weeklyDistanceSegments;
  const bpmData = activeWeek.dailyBpm;

  return (
    <section className="figma-performance-section">
      <h2>Vos dernieres performances</h2>
      <div className="figma-performance-grid">
        <article className="figma-chart-card">
          <div className="figma-chart-head">
            <div>
              <p className="metric-title">{averageFourWeeks}km en moyenne</p>
              <p className="metric-subtitle">Total des kilometres 4 dernieres semaines</p>
            </div>
            <div className="metric-range-nav" aria-label="Navigation periode graphique distance">
              <button
                type="button"
                className="metric-nav-btn"
                aria-label="Semaine precedente"
                onClick={onPreviousLeftWeek}
              >
                ‹
              </button>
              <p className="metric-range">{activeLeftWeek.distanceRangeLabel}</p>
              <button
                type="button"
                className="metric-nav-btn"
                aria-label="Semaine suivante"
                onClick={onNextLeftWeek}
              >
                ›
              </button>
            </div>
          </div>
          <div className="figma-chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekDistanceData} margin={{ top: 8, right: 12, left: 0, bottom: 12 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#ececf0" />
                <XAxis dataKey="week" stroke="#8d8d93" />
                <YAxis stroke="#8d8d93" />
                <Tooltip />
                <Bar dataKey="km" fill="#b8bcff" radius={[10, 10, 10, 10]} barSize={18} />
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
                onClick={onPreviousWeek}
              >
                ‹
              </button>
              <p className="metric-range">{activeWeek.bpmRangeLabel}</p>
              <button
                type="button"
                className="metric-nav-btn"
                aria-label="Semaine suivante"
                onClick={onNextWeek}
              >
                ›
              </button>
            </div>
          </div>
          <div className="figma-chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={bpmData} margin={{ top: 8, right: 8, left: 0, bottom: 12 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#ececf0" />
                <XAxis dataKey="day" stroke="#8d8d93" />
                <YAxis stroke="#8d8d93" domain={[130, 190]} />
                <Tooltip />
                <Bar dataKey="min" fill="#f5b7ac" barSize={10} radius={[8, 8, 0, 0]} />
                <Bar dataKey="max" fill="#ff320a" barSize={10} radius={[8, 8, 0, 0]} />
                <Line type="monotone" dataKey="avg" stroke="#2a42ff" strokeWidth={2} dot={{ r: 2 }} />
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
  );
}
