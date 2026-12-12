import { describe, expect, it } from "vitest";
import { nodeWorldAccountLinks } from "../app/nodeworld-account";

describe("T-16.01 / CA-16.1 · destinations du compte commun", () => {
  it.each([
    ["signUp", "/register"],
    ["signIn", "/login"],
  ] as const)("dirige %s vers le site de compte NodeWorld VR", (action, path) => {
    const url = new URL(nodeWorldAccountLinks[action]);
    expect(url.origin).toBe("https://app.nodeworldvr.com");
    expect(url.pathname).toBe(path);
    expect(url.search).toBe("");
    expect(url.hash).toBe("");
  });
});
