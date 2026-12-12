import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { ContactRules } from "../app/privacy/contact-rules";

describe("T-12.01 · rappel des règles de contact", () => {
  it("affiche seulement du texte et deux liens vers les espaces existants", () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(ContactRules)));
    expect(html).toContain('aria-labelledby="contact-rules-heading"');
    expect(html).toContain('href="/amis"');
    expect(html).toContain('href="/messages"');
    expect(html).toContain("un premier échange passe par une demande Messenger");
    expect(html).not.toMatch(/<(form|button|input|select)\b/i);
  });
});
