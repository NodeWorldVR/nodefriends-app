import { expect, test } from "@playwright/test";
import { previewDatabaseUrl } from "../../app/publication-preview-model";

const previewEnabled = Boolean(previewDatabaseUrl(process.env.NODEFRIENDS_PREVIEW_DATABASE_URL));
const original = "/publications/premiere-publication";

test("la démo est désactivée sans base locale dédiée", async ({ page }) => {
  test.skip(previewEnabled, "Ce test vérifie l’exécution sans base de démonstration.");
  expect((await page.goto(original))?.status()).toBe(404);
  await expect(page.getByText("Bonjour NodeFriends !")).toHaveCount(0);
});

test("lien public sans compte : le post texte ne charge aucune photo", async ({ page, context }) => {
  test.skip(!previewEnabled, "Base nodefriends_preview non configurée.");
  const mediaRequests: string[] = [];
  page.on("request", (req) => { if (req.resourceType() === "image") mediaRequests.push(req.url()); });
  expect((await page.goto(original))?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Publication", exact: true })).toBeVisible();
  await expect(page.getByText("Anonyme", { exact: true })).toBeVisible();
  await expect(page.getByText("Public", { exact: true })).toBeVisible();
  await expect(page.getByText("Voici la première publication texte de test.", { exact: false })).toBeVisible();
  await expect(page.getByRole("article").locator("img, .post-picture")).toHaveCount(0);
  expect(mediaRequests).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  const login = page.getByRole("link", { name: "Connexion", exact: true });
  const register = page.getByRole("link", { name: "Créer un compte", exact: true });
  await expect(login).toHaveAttribute("href", "https://app.nodeworldvr.com/login");
  await expect(register).toHaveAttribute("href", "https://app.nodeworldvr.com/register");
  const [a, b] = await Promise.all([login.boundingBox(), register.boundingBox()]);
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  expect(b!.x).toBeGreaterThan(a!.x + a!.width);
  expect(Math.abs(a!.y - b!.y)).toBeLessThan(1);
  await page.getByRole("link", { name: "Retour à l’accueil" }).click();
  await expect(page).toHaveURL("/");
});

test("la photo n’apparaît que sur l’exemple avec média ; le post Amis reste masqué", async ({ page }, testInfo) => {
  test.skip(!previewEnabled, "Base nodefriends_preview non configurée.");
  expect((await page.goto("/publications/publication-photo"))?.status()).toBe(200);
  const image = page.getByRole("img", { name: /tram jaune/ });
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  const caption = page.getByText("Quelques jours à Lisbonne,", { exact: false });
  await expect(caption).toBeVisible();
  const [photo, text] = await Promise.all([image.boundingBox(), caption.boundingBox()]);
  expect(photo).not.toBeNull();
  expect(text).not.toBeNull();
  if (testInfo.project.name === "mobile") expect(text!.y).toBeGreaterThan(photo!.y + photo!.height);
  else expect(text!.x).toBeGreaterThan(photo!.x + photo!.width);

  expect((await page.goto("/publications/publication-amis"))?.status()).toBe(404);
  await expect(page.getByText("Texte réservé aux amis")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Publication indisponible" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Connexion", exact: true })).toBeInViewport();
  await expect(page.getByRole("article")).toHaveCount(0);
  await expect(image).toHaveCount(0);
});
