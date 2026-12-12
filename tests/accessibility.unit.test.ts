import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { memberContentId, SkipContent } from "../app/accessibility/skip-content";
import { MemberNavigation } from "../app/member/navigation";

describe("T-32.01 · navigation sans geste ni couleur seule", () => {
  it("offre un lien d’évitement utilisable avant l’en-tête et une cible focalisable", () => {
    const markup = renderToStaticMarkup(createElement(
      MemoryRouter, {},
      createElement(MemberNavigation, { children: createElement("main", null, "Contenu") }),
    ));
    const link = markup.indexOf(`href="#${memberContentId}"`);
    expect(link).toBeGreaterThan(-1);
    expect(link).toBeLessThan(markup.indexOf("<header"));
    expect(markup).toContain("Aller au contenu principal");
    expect(markup).toContain(`id="${memberContentId}" tabindex="-1"`);
  });

  it("conserve l’ancre publique existante sans dépendre d’un gestionnaire JS", () => {
    const markup = renderToStaticMarkup(createElement(SkipContent, { target: "decouvrir" }));
    expect(markup).toContain('href="#decouvrir"');
  });
});
