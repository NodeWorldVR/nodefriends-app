export const sessionsSection = "sessions-nodefriends";
export const sessionsPageSize = 20;
const idPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function sessionTarget(value: unknown) {
  return typeof value === "string" && idPattern.test(value) ? value.toLowerCase() : null;
}

export function sessionsPage(value: string | null) {
  const page = Number(value);
  return value && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(page) &&
    page <= Math.floor(2_147_483_647 / sessionsPageSize) ? page : 1;
}

export function sessionsHref(page: number) {
  return "/parametres/compte" + (page > 1 ? "?sessions=" + page : "") + "#" + sessionsSection;
}
