import { redirect } from "react-router";

import { clearAuthCookie } from "../auth/token";

export async function action() {
  return redirect("/login", {
    headers: {
      "Set-Cookie": clearAuthCookie(),
    },
  });
}

export default function LogoutRoute() {
  return null;
}
