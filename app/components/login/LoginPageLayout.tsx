import { SportSeeLogo } from "../branding/SportSeeLogo";
import { LoginFormCard } from "./LoginFormCard";

interface LoginPageLayoutProps {
  error?: string;
}

export function LoginPageLayout({ error }: LoginPageLayoutProps) {
  return (
    <main className="figma-login-page">
      <section className="figma-login-left">
        <SportSeeLogo />
        <LoginFormCard error={error} />
      </section>

      <section className="figma-login-image" aria-hidden>
        <img src="/login-runners.jpg" alt="" />
      </section>
    </main>
  );
}
