import type { UserProfile } from "../../lib/sportsee.types";

interface DashboardSummaryCardProps {
  profile: UserProfile;
  totalDistance: string;
}

export function DashboardSummaryCard({ profile, totalDistance }: DashboardSummaryCardProps) {
  return (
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
          <p>Membre depuis le {new Date(profile.createdAt).toLocaleDateString("fr-FR")}</p>
        </div>
      </div>
      <div className="summary-distance">
        <span>Distance totale parcourue</span>
        <div className="distance-badge">
          <img
            src="/success.png"
            alt=""
            className="distance-badge-icon"
            aria-hidden
          />
          <span>{totalDistance} km</span>
        </div>
      </div>
    </section>
  );
}
