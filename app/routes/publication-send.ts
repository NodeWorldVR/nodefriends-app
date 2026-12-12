import { createPublicationAction, publicationPrivateHeaders } from "../publications/create-action.server";
import { publicationResponseHeader, publicationResponseMode } from "../publications/publish-attempt";
import type { Route } from "./+types/publication-send";

export function action({ request }: Route.ActionArgs) {
  if (request.headers.get(publicationResponseHeader) !== publicationResponseMode) {
    return Response.json({ error: "Action non autorisée." }, { status: 403, headers: publicationPrivateHeaders });
  }
  return createPublicationAction(request, true);
}
