import {
  data,
  type LoaderFunctionArgs,
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";

import type { Route } from "./+types/root";
import { clearAuthCookie, getAuthSessionFromRequest } from "./auth/token";
import { AppProvider } from "./context/AppContext";
import { ApiAuthError, ApiRequestError, getUserInfo } from "./lib/api.server";
import "./app.css";

export async function loader({ request }: LoaderFunctionArgs) {
  const session = getAuthSessionFromRequest(request);
  const token = session?.token ?? null;

  if (!token) {
    return {
      initialState: {
        isAuthenticated: false,
        userProfile: null,
      },
    };
  }

  try {
    const userInfo = await getUserInfo(token, session?.userId);

    return {
      initialState: {
        isAuthenticated: true,
        userProfile: userInfo.profile,
      },
    };
  } catch (error) {
    if (error instanceof ApiAuthError) {
      return data(
        {
          initialState: {
            isAuthenticated: false,
            userProfile: null,
          },
        },
        {
          headers: {
            "Set-Cookie": clearAuthCookie(),
          },
        },
      );
    }

    if (error instanceof ApiRequestError) {
      return data(
        {
          initialState: {
            isAuthenticated: false,
            userProfile: null,
          },
        },
        {
          headers: {
            "Set-Cookie": clearAuthCookie(),
          },
        },
      );
    }

    return data(
      {
        initialState: {
          isAuthenticated: false,
          userProfile: null,
        },
      },
      {
        headers: {
          "Set-Cookie": clearAuthCookie(),
        },
      },
    );
  }
}

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Lato:wght@400;700&family=Space+Grotesk:wght@500;700&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { initialState } = useLoaderData<typeof loader>();

  return (
    <AppProvider initialState={initialState}>
      <Outlet />
    </AppProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="error-page">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="error-stack">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
