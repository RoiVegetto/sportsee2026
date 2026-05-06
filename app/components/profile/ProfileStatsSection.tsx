import type { ApiUserInfoResponse, UserProfile } from "../../lib/sportsee.types";

function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}min`;
  }

  return `${hours}h ${minutes}min`;
}

interface ProfileStatsSectionProps {
  profile: UserProfile;
  statistics: ApiUserInfoResponse["statistics"];
  totalCalories: number;
  restDays: number;
}

export function ProfileStatsSection({
  profile,
  statistics,
  totalCalories,
  restDays,
}: ProfileStatsSectionProps) {
  return (
    <section className="figma-profile-right">
      <header className="figma-stats-head">
        <h2>Vos statistiques</h2>
        <p>depuis le {new Date(profile.createdAt).toLocaleDateString("fr-FR")}</p>
      </header>

      <div className="figma-stats-grid">
        <article className="figma-stat-card">
          <p>Temps total couru</p>
          <strong>{formatDuration(statistics.totalDuration)}</strong>
        </article>
        <article className="figma-stat-card">
          <p>Calories brulees</p>
          <strong>{totalCalories} cal</strong>
        </article>
        <article className="figma-stat-card">
          <p>Distance totale parcourue</p>
          <strong>{statistics.totalDistance} km</strong>
        </article>
        <article className="figma-stat-card">
          <p>Nombre de jours de repos</p>
          <strong>{restDays} jours</strong>
        </article>
        <article className="figma-stat-card">
          <p>Nombre de sessions</p>
          <strong>{statistics.totalSessions} sessions</strong>
        </article>
      </div>
    </section>
  );
}
