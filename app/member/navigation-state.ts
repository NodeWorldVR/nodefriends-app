export function settingsNavigationCurrent(pathname: string): "page" | "location" | undefined {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/parametres/compte") return "page";
  if (path === "/parametres" || path.startsWith("/parametres/")) return "location";
  return undefined;
}
