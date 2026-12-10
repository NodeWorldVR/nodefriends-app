import { describe, expect, it } from "vitest";
const fixtureConfig = "../scripts/demo-nodeworld-config.mjs";
const { renderDemoDatabase, renderDemoOrigin } = await import(fixtureConfig) as {
  renderDemoDatabase: (raw?: string) => string;
  renderDemoOrigin: (raw?: string) => string;
};

describe("configuration de la démo Render", () => {
  it("n’accepte qu’une base interne dédiée", () => {
    expect(renderDemoDatabase("postgresql://demo:fake@dpg-abc123-a/nodefriends_demo_render"))
      .toBe("postgresql://demo:fake@dpg-abc123-a/nodefriends_demo_render");
    for (const invalid of ["postgresql://demo:fake@dpg-abc123-a/production",
      "postgresql://demo:fake@dpg-abc123-a.oregon-postgres.render.com/nodefriends_demo_render",
      "postgresql://demo:fake@localhost/nodefriends_demo_render",
      "postgresql://demo:fake@dpg-abc123-a/nodefriends_demo_render?schema=staging"]) {
      expect(() => renderDemoDatabase(invalid)).toThrow("PostgreSQL Render dédié");
    }
  });
  it("n’accepte que l’origine HTTPS de Render, sans identifiant ni chemin", () => {
    expect(renderDemoOrigin("https://nodefriends-demo.onrender.com")).toBe("https://nodefriends-demo.onrender.com");
    for (const invalid of ["http://nodefriends-demo.onrender.com", "https://foo.onrender.com.evil.example",
      "https://foo.onrender.com/path", "https://user@foo.onrender.com", "https://foo.onrender.com:4343"]) {
      expect(() => renderDemoOrigin(invalid)).toThrow("HTTPS Render");
    }
  });
});
