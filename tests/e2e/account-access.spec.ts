import { expect, test } from "@playwright/test";

const account = "https://app.nodeworldvr.com";

test("T-16.01 / CA-16.1 · le HTML est rendu côté serveur sans formulaire NodeFriends", async ({ request, page }) => {
  const response = await request.get("/");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).toContain('lang="fr"');
  expect(html).toContain('href="https://app.nodeworldvr.com/login"');
  expect(html).toContain('href="https://app.nodeworldvr.com/register"');

  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Retrouve tes amis/ })).toBeVisible();
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
});

for (const { name, selector, path } of [
  { name: "Créer un compte", selector: "main", path: "/register" },
  { name: "Connexion", selector: "header", path: "/login" },
]) {
  test(`T-16.01 / CA-16.1 · ${name} ouvre le parcours commun`, async ({ page }) => {
    // Vérifier la navigation sans créer de compte ni essayer d'authentifier un utilisateur.
    // Les parcours réels SSO appartiennent au scénario staging E2E-02.
    await page.route(`${account}/**`, async (route) => {
      await route.fulfill({ contentType: "text/html", body: "<title>Compte de test</title>" });
    });
    await page.goto("/");
    const action = page.locator(selector).getByRole("link", { name, exact: true });
    await expect(action).toHaveAttribute("href", account + path);
    await action.click();
    await expect(page).toHaveURL(account + path);
  });
}

test("l’accueil affiche la flèche NodeWorld VR et le logo GitHub en SVG", async ({ page }) => {
  await page.goto("/");
  const nodeWorld = page.getByRole("link", { name: "NodeWorld VR", exact: true });
  await expect(nodeWorld).toBeVisible();
  await expect(nodeWorld).toHaveAttribute("href", "https://nodeworldvr.com");
  await expect(nodeWorld.locator("svg.lucide-arrow-up-right")).toBeVisible();
  await expect(nodeWorld.locator("svg")).toHaveAttribute("aria-hidden", "true");

  const gitHub = page.getByRole("link", { name: "GitHub", exact: true });
  await expect(gitHub).toBeVisible();
  await expect(gitHub).toHaveAttribute("href", "https://github.com/NodeWorldVR/nodefriends-app");
  await expect(gitHub.locator("svg.github-logo")).toBeVisible();
  await expect(gitHub.locator("svg.github-logo")).toHaveAttribute("aria-hidden", "true");
  await expect(gitHub.locator("svg.lucide-arrow-up-right")).toHaveCount(0);
});

test.describe("T-01.03 · orientations de l’accueil aux seuils responsives", () => {
  test.use({ isMobile: false, hasTouch: false });

  for (const width of [700, 701, 820, 900, 901]) {
    test(`les liens restent visibles à ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");

      const siteLinks = page.getByRole("link", { name: "NodeWorld VR", exact: true });
      await expect(siteLinks).toHaveCount(1);
      await expect(siteLinks).toBeVisible();
      await expect(siteLinks).toHaveAttribute("href", "https://nodeworldvr.com");
      await expect(page.locator("main").getByRole("link", { name: "Créer un compte" })).toBeVisible();
      await expect(page.locator("header").getByRole("link", { name: "Connexion" })).toBeVisible();
      await expect(page.locator("footer").getByRole("link", { name: "GitHub" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Voir le code source" })).toHaveCount(0);
    });
  }
});
