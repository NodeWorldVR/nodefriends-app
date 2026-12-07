import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/auth-start";

export function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  return auth ? auth.start(request) : new Response("Connexion temporairement indisponible.", { status: 503 });
}
