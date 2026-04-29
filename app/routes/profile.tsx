import { redirect, useLoaderData } from "react-router";

import { clearAuthCookie, getAuthSessionFromRequest } from "../auth/token";
import { AppShell } from "../components/AppShell";
import { ApiAuthError, getUserActivity, getUserInfo } from "../lib/api.server";
import { countCaloriesBurned, countRestDays } from "../lib/dashboard";

function toIsoDate(value = new Date()): string {
  return value.toISOString().split("T")[0];
}

function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}min`;
  }

  return `${hours}h ${minutes}min`;
}

function formatGender(gender: string): string {
  if (gender === "female") {
    return "Femme";
  }

  if (gender === "male") {
    return "Homme";
  }

  return gender;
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
    const endDate = toIsoDate();
    const activity = await getUserActivity(token, userInfo.profile.createdAt, endDate);

    return {
      profile: userInfo.profile,
      statistics: userInfo.statistics,
      totalCalories: countCaloriesBurned(activity),
      restDays: countRestDays(activity, userInfo.profile.createdAt, endDate),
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

export default function ProfilePage() {
  const { profile, restDays, statistics, totalCalories } = useLoaderData<typeof loader>();

  return (
    <AppShell showFooter>
      <section className="figma-profile-grid">
        <div className="figma-profile-left">
          <article className="figma-card figma-profile-head">
            <img
              src={profile.profilePicture}
              alt={`Photo de ${profile.firstName} ${profile.lastName}`}
              className="summary-avatar"
            />
            <div>
              <h1>{profile.firstName} {profile.lastName}</h1>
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
      </section>
    </AppShell>
  );
}
