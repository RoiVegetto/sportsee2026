import { Form, NavLink } from "react-router";

interface AppShellProps {
  children: React.ReactNode;
  showFooter?: boolean;
}

export function AppShell({ children, showFooter = false }: AppShellProps) {
  return (
    <div className="figma-shell">
      <header className="figma-header">
        <div className="sportsee-logo" aria-label="SportSee">
          <span className="sportsee-icon" aria-hidden>
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="sportsee-text">SPORTSEE</span>
        </div>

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

      <main className="figma-main">{children}</main>

      {showFooter ? (
        <footer className="figma-footer">
          <div className="figma-footer-left">@Sportsee Tous droits reserves</div>
          <div className="figma-footer-right">
            <span>Conditions generales</span>
            <span>Contact</span>
            <span className="sportsee-icon tiny" aria-hidden>
              <span />
              <span />
              <span />
              <span />
            </span>
          </div>
        </footer>
      ) : null}
    </div>
  );
}
