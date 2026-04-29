import { redirect } from "react-router";

import { isAuthenticatedFromRequest } from "../auth/token";

export function meta() {
  return [
    { title: "SportSee" },
    { name: "description", content: "Redirection d'entree de l'application SportSee." },
  ];
}

export async function loader({ request }: { request: Request }) {
  throw redirect(isAuthenticatedFromRequest(request) ? "/dashboard" : "/login");
}

export default function Home() {
  return null;
}
