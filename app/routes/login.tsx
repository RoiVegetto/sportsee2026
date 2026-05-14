import { data, redirect, useActionData } from "react-router";

import { createAuthCookie, isAuthenticatedFromRequest } from "../auth/token";
import { LoginPageLayout } from "../components/login/LoginPageLayout";
import { ApiRequestError, loginWithApi } from "../lib/api.server";

type LoginActionData = {
  error?: string;
};

export async function loader({ request }: { request: Request }) {
  if (isAuthenticatedFromRequest(request)) {
    throw redirect("/dashboard");
  }

  return null;
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();

  try {
    const response = await loginWithApi(username, password);

    return redirect("/dashboard", {
      headers: {
        "Set-Cookie": createAuthCookie(response.token, response.userId),
      },
    });
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) {
      return data<LoginActionData>(
        { error: "Identifiants invalides. Utilise un compte de demo du backend." },
        { status: 401 },
      );
    }

    if (error instanceof ApiRequestError && error.status === 400) {
      return data<LoginActionData>(
        { error: "Nom d'utilisateur et mot de passe requis." },
        { status: 400 },
      );
    }

    if (error instanceof ApiRequestError && error.status === 503) {
      return data<LoginActionData>(
        { error: error.message },
        { status: 503 },
      );
    }

    if (error instanceof ApiRequestError) {
      throw redirect("/not-found");
    }

    throw redirect("/not-found");
  }
}

export default function LoginPage() {
  const actionData = useActionData<typeof action>() as LoginActionData | undefined;

  return <LoginPageLayout error={actionData?.error} />;
}
