import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <h1>404</h1>
      <p>La page demandee n'existe pas.</p>
      <p>
        <Link to="/" className="text-link">
          Retourner a l'accueil
        </Link>
      </p>
    </main>
  );
}
