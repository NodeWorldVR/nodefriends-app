import { describe, expect, it } from "vitest";
import { publicationDestination, publicationSubmission, publicationSubmissionField } from "../app/publications/publish-attempt";
import { draftValues } from "../app/recovery/drafts";

const id = "ba63ead5-0798-444c-b4b2-fda4be556f16";

describe("T-22.02 · tentative de publication", () => {
  it("normalise une seule clé et la conserve dans la reprise du même onglet", () => {
    const form = new FormData();
    expect(publicationSubmission(form)).toBeUndefined();
    form.set(publicationSubmissionField, id.toUpperCase());
    expect(publicationSubmission(form)).toBe(id);
    expect(draftValues("publication", form).submission).toBe(id);
    expect(draftValues("message", form).submission).toBeUndefined();
    form.append(publicationSubmissionField, id);
    expect(publicationSubmission(form)).toBeNull();
  });

  it("refuse une URL dans la clé et dans le reçu", () => {
    const form = new FormData();
    form.set(publicationSubmissionField, "https://not-nodefriends.example/");
    expect(publicationSubmission(form)).toBeNull();
    expect(publicationDestination({ publishedId: "//not-nodefriends.example/" })).toBeNull();
    expect(publicationDestination({ publishedId: id })).toBe("/publications/" + id);
  });
});
