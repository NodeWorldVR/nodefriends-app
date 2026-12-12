import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import type { Route } from "./+types/oidc-callback";

export function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  return auth ? auth.callback(request) : new Response("Page introuvable.", { status: 404 });
}
