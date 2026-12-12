import { expect, it } from "vitest";
import { MediaSelectionInvalid, SelectedMediaUnavailable, mediaSelectionMessage } from "../app/media/published-media.server";

const selection = ["media-un", "media-deux", "media-trois"];

it("indique la position dans la sélection complète, sans divulguer l’identifiant", () => {
  const message = mediaSelectionMessage(new SelectedMediaUnavailable(["media-trois"], true), selection);
  expect(message).toContain("position 3");
  expect(message).not.toContain("media-trois");
  expect(message).toContain("Retire-le ou remplace-le");
});

it("liste plusieurs positions dans l’ordre du formulaire et garde les autres erreurs inchangées", () => {
  const issue = new SelectedMediaUnavailable(["media-trois", "media-un"]);
  expect(mediaSelectionMessage(issue, selection)).toContain("positions 1, 3");
  expect(mediaSelectionMessage(issue, ["autre-média"])).toBe(issue.message);
  expect(mediaSelectionMessage(new MediaSelectionInvalid("Limite atteinte."), selection)).toBe("Limite atteinte.");
});
