import { Palette, BookOpen } from "lucide-react";
import { data, Form, redirect, useNavigation } from "react-router";
import { appearanceInput, appearancePath, densityLabels, textLabels, themeLabels } from "../appearance/preferences";
import { readAppearance, saveAppearance } from "../appearance/preferences.server";
import { MemberNavigation } from "../member/navigation";
import { messengerHeaders, messengerSession } from "../messages/messenger.server";
import type { Route } from "./+types/appearance-settings";
import "./appearance-settings.css";

const signIn = "/?next=" + encodeURIComponent(appearancePath);
export function headers() { return messengerHeaders; }
export function meta() { return [{ title: "Apparence · NodeFriends" }]; }

export async function loader({ request }: Route.LoaderArgs) {
  const session = await messengerSession(request);
  if (!session) throw redirect(signIn, { headers: messengerHeaders });
  return data({ appearance: await readAppearance(session.viewer.userId), result: new URL(request.url).searchParams.get("resultat") },
    { headers: messengerHeaders });
}
export async function action({ request }: Route.ActionArgs) {
  const fail = (error: string, status: number) => data({ error }, { status, headers: messengerHeaders });
  const session = await messengerSession(request);
  if (!session) throw new Response("Action non autorisée.", { status: 403, headers: messengerHeaders });
  if (request.method !== "POST" || !session.auth.sameOrigin(request)) return fail("Action non autorisée.", 403);
  const form = await request.formData();
  const values = appearanceInput(form);
  if (!values) return fail("Vérifie les réglages sélectionnés.", 400);
  try { await saveAppearance(session.viewer.userId, values); }
  catch { return fail("Les réglages n’ont pas été enregistrés. Réessaie.", 503); }
  return redirect(appearancePath + (form.get("intent") === "reset" ? "?resultat=defaut" : "?resultat=enregistre"),
    { status: 303, headers: messengerHeaders });
}
export default function AppearanceSettings({ loaderData, actionData }: Route.ComponentProps) {
  const { appearance, result } = loaderData;
  const busy = useNavigation().state !== "idle";
  return <MemberNavigation>
    <main className="member-feed appearance-page">
      <p className="appearance-section-label">Paramètres</p>
      <h1>Apparence</h1>
      <p className="appearance-intro">Adapte l’interface à ta façon de lire et de naviguer.</p>
      <Form method="post" action={appearancePath} key={JSON.stringify(appearance)}>
        <fieldset className="appearance-themes">
          <legend><Palette size={18} aria-hidden="true" /> Thème</legend>
          <div className="appearance-choices">
            {Object.entries(themeLabels).map(([theme, title]) =>
              <label key={theme}><input type="radio" name="theme" value={theme} defaultChecked={theme === appearance.appearanceTheme} />{title}</label>)}
          </div>
        </fieldset>
        <fieldset className="appearance-reading">
          <legend><BookOpen size={18} aria-hidden="true" /> Lecture</legend>
          <div className="appearance-field">
            <label htmlFor="appearance-text">Taille du texte</label>
            <select id="appearance-text" name="text" defaultValue={appearance.appearanceText}>
              {Object.entries(textLabels).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
            </select>
          </div>
          <div className="appearance-field">
            <label htmlFor="appearance-density">Densité du fil</label>
            <select id="appearance-density" name="density" defaultValue={appearance.appearanceDensity}>
              {Object.entries(densityLabels).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
            </select>
          </div>
          <label className="appearance-motion">
            <input type="checkbox" name="motion" value="reduce" defaultChecked={appearance.appearanceReduceMotion} aria-describedby="motion-description" />
            <span>Forcer la réduction des animations<small id="motion-description">La préférence de ton appareil reste respectée.</small></span>
          </label>
        </fieldset>
        <div className="appearance-actions">
          <button type="submit" className="appearance-reset" name="intent" value="reset" disabled={busy}>Rétablir les réglages par défaut</button>
          <button type="submit" className="button button-primary" name="intent" value="save" disabled={busy}>Enregistrer</button>
        </div>
        {actionData?.error ? <p role="alert">{actionData.error}</p> :
          (result === "enregistre" || result === "defaut") && <p role="status">{result === "defaut" ? "Réglages par défaut rétablis." : "Réglages enregistrés."}</p>}
      </Form>
    </main>
  </MemberNavigation>;
}
