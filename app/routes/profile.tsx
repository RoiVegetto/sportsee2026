import { redirect, useLoaderData } from "react-router";

import { clearAuthCookie, getAuthSessionFromRequest } from "../auth/token";
import { AppShell } from "../components/AppShell";
import { ProfileInfoSection } from "../components/profile/ProfileInfoSection";
import { ProfileStatsSection } from "../components/profile/ProfileStatsSection";
import { ApiAuthError, ApiRequestError, getUserActivity, getUserInfo } from "../lib/api.server";
import { countCaloriesBurned, countRestDays } from "../lib/dashboard";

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

    if (error instanceof ApiRequestError) {
      throw redirect("/not-found");
    }

    throw redirect("/not-found");
  }
}

export default function ProfilePage() {
  const { profile, restDays, statistics, totalCalories } = useLoaderData<typeof loader>();

  return (
    <AppShell showFooter>
      <section className="figma-profile-grid">
        <ProfileInfoSection profile={profile} />
        <ProfileStatsSection
          profile={profile}
          statistics={statistics}
          totalCalories={totalCalories}
          restDays={restDays}
        />
      </section>
    </AppShell>
  );
}
