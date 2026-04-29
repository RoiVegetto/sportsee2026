import { data, Form, redirect, useActionData } from "react-router";

import { createAuthCookie, isAuthenticatedFromRequest } from "../auth/token";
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

    throw error;
  }
}

export default function LoginPage() {
  const actionData = useActionData<typeof action>() as LoginActionData | undefined;

  return (
    <main className="figma-login-page">
      <section className="figma-login-left">
        <div className="sportsee-logo" aria-label="SportSee">
          <span className="sportsee-icon" aria-hidden>
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="sportsee-text">SPORTSEE</span>
        </div>

        <article className="figma-login-card">
          <h1>
            Transformez
            <br />
            vos stats en resultats
          </h1>
          <h2>Se connecter</h2>

          <Form method="post" className="figma-login-form">
            <label htmlFor="username">Adresse email</label>
            <input id="username" name="username" type="text" required />

            <label htmlFor="password">Mot de passe</label>
            <input id="password" name="password" type="password" required />

            <button type="submit" className="figma-submit-btn">
              Se connecter
            </button>
          </Form>

          {actionData?.error ? (
            <p role="alert" className="form-error">
              {actionData.error}
            </p>
          ) : null}

          <p className="forgot">Mot de passe oublie ?</p>
        </article>
      </section>

      <section className="figma-login-image" aria-hidden>
        <img
          src="/login-runners.jpg"
          alt=""
        />
      </section>
    </main>
  );
}
