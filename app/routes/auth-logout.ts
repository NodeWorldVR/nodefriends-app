import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/auth-logout";

export function loader() {
  return new Response("Méthode non autorisée.", { status: 405, headers: { Allow: "POST" } });
}

export function action({ request }: Route.ActionArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  return auth ? auth.logout(request) : new Response("Déconnexion temporairement indisponible.", { status: 503 });
}
