import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("login", "routes/login.tsx"),
	route("dashboard", "routes/dashboard.tsx"),
	route("profile", "routes/profile.tsx"),
	route("logout", "routes/logout.tsx"),
	route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
