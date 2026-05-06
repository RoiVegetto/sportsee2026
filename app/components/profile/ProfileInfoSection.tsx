import type { UserProfile } from "../../lib/sportsee.types";

function formatGender(gender: string): string {
    return gender == "female" ? "Femme" : "Homme";
}
  
interface ProfileInfoSectionProps {
  profile: UserProfile;
}

export function ProfileInfoSection({ profile }: ProfileInfoSectionProps) {
  return (
    <div className="figma-profile-left">
      <article className="figma-card figma-profile-head">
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
      </article>

      <article className="figma-card figma-profile-details">
        <h2>Votre profil</h2>
        <div className="profile-detail-row">
          <span>Age :</span>
          <span>{profile.age}</span>
        </div>
        <div className="profile-detail-row">
          <span>Genre :</span>
          <span>{profile.gender ? formatGender(profile.gender) : "Non renseigne"}</span>
        </div>
        <div className="profile-detail-row">
          <span>Taille :</span>
          <span>1m{String(profile.height).slice(-2)}</span>
        </div>
        <div className="profile-detail-row">
          <span>Poids :</span>
          <span>{profile.weight}kg</span>
        </div>
      </article>
    </div>
  );
}
