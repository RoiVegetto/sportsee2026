import { AppFooter } from "./layout/AppFooter";
import { AppHeader } from "./layout/AppHeader";

interface AppShellProps {
  children: React.ReactNode;
  showFooter?: boolean;
}

export function AppShell({ children, showFooter = false }: AppShellProps) {
  return (
    <div className="figma-shell">
      <AppHeader />

      <main className="figma-main">{children}</main>

      {showFooter ? <AppFooter /> : null}
    </div>
  );
}
