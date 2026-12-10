import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { MemberNavigation } from "../app/member/navigation";

describe("T-02.01 · navigation membre", () => {
  function render(path: string) {
    return renderToStaticMarkup(createElement(
      MemoryRouter, { initialEntries: [path] },
      createElement(MemberNavigation, { children: createElement("main", null, "Contenu") }),
    ));
  }

  it("marque la destination active dans chaque variante avec un accès au profil", () => {
    const markup = render("/amis");
    expect(markup.match(/aria-current="page"/g)).toHaveLength(2);
    expect(markup.match(/href="\/amis"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/amis"/g)).toHaveLength(2);
    expect(markup).toContain('href="/groupes"');
    expect(markup).toContain('href="/messages"');
    expect(markup.match(/href="\/profil"/g)).toHaveLength(3);
    expect(markup).toContain('aria-label="Mon profil"');
    expect(markup).toMatch(/<form(?=[^>]*action="\/auth\/logout")(?=[^>]*method="post")[^>]*>/i);
    expect(markup).not.toContain('aria-disabled="true"');
  });

  it("garde Groupes actif sur les sous-pages de groupes", () => {
    const markup = render("/groupes/creer");
    expect(markup.match(/aria-current="page"/g)).toHaveLength(2);
    expect(markup.match(/href="\/groupes"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/groupes"/g)).toHaveLength(2);
  });

  it("garde Profil actif pendant l’édition", () => {
    const markup = render("/profil/modifier");
    expect(markup.match(/aria-current="page"[^>]*href="\/profil"/g)).toHaveLength(2);
  });

  it("garde un seul contenu principal et deux variantes de navigation nommées", () => {
    const markup = render("/fil");
    expect(markup.match(/<main>/g)).toHaveLength(1);
    expect(markup.match(/aria-label="Navigation principale"/g)).toHaveLength(2);
    expect(markup).toContain('href="https://nodeworldvr.com"');
  });
});
