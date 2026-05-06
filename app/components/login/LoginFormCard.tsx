import { Form } from "react-router";

interface LoginFormCardProps {
  error?: string;
}

export function LoginFormCard({ error }: LoginFormCardProps) {
  return (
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

      {error ? (
        <p role="alert" className="form-error">
          {error}
        </p>
      ) : null}

      <p className="forgot">Mot de passe oublie ?</p>
    </article>
  );
}
