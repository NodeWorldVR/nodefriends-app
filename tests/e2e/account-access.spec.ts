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
