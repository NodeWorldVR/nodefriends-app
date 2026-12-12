import { nodeWorldAccountLinks } from "./nodeworld-account";
import { safeReturnPath } from "./sessions/return-path";

const relative = new Intl.RelativeTimeFormat("fr", { numeric: "always" });

export function publicationTime(iso: string, now: number): string {
  const ageInSeconds = Math.max(0, Math.floor((now - Date.parse(iso)) / 1000));
  if (ageInSeconds < 60) return "À l’instant";
  if (ageInSeconds < 3600) return relative.format(-Math.floor(ageInSeconds / 60), "minute");
  if (ageInSeconds < 86400) return relative.format(-Math.floor(ageInSeconds / 3600), "hour");
  return relative.format(-Math.floor(ageInSeconds / 86400), "day");
}

export function previewImageKey(key: string | null): "lisbonne" | null {
  return key === "lisbonne" ? key : null;
}

// Démo locale uniquement. Pas de repli sur la base de l’application.
export function previewDatabaseUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      (url.protocol === "postgresql:" || url.protocol === "postgres:") &&
      (url.hostname === "127.0.0.1" || url.hostname === "[::1]" || url.hostname === "localhost") &&
      url.pathname === "/nodefriends_preview" &&
      !url.search && !url.hash
    ) return value;
  } catch {
    // Une URL invalide ne doit pas activer l’aperçu.
  }
  return null;
}

export function publicationSignInHref(id: string, localAuth: boolean): string {
  if (!localAuth) return nodeWorldAccountLinks.signIn;
  // Seul le lien de détail est repris, pas une origine ou des paramètres transmis par le navigateur.
  const path = safeReturnPath("/publications/" + encodeURIComponent(id));
  return path ? "/auth/start?next=" + encodeURIComponent(path) : "/auth/start";
}
