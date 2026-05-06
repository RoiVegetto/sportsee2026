import { Form, NavLink } from "react-router";

import { SportSeeLogo } from "../branding/SportSeeLogo";

export function AppHeader() {
  return (
    <header className="figma-header">
      <SportSeeLogo />

      <nav className="figma-nav" aria-label="Navigation principale">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "figma-nav-link figma-nav-link-active" : "figma-nav-link"
          }
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            isActive ? "figma-nav-link figma-nav-link-active" : "figma-nav-link"
          }
        >
          Mon profil
        </NavLink>
        <span className="figma-nav-divider" aria-hidden>
          |
        </span>
        <Form method="post" action="/logout">
          <button type="submit" className="figma-logout-btn">
            Se deconnecter
          </button>
        </Form>
      </nav>
    </header>
  );
}
