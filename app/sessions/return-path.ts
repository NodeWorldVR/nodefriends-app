export const FEED_PATH = "/fil";
export const WELCOME_PATH = "/bienvenue";
const internalOrigin = "https://nodefriends.invalid";

export function safeReturnPath(input?: string | null): string | null {
  if (!input || input.length > 2_048 || !input.startsWith("/") || input.startsWith("//") ||
      /[\\\u0000-\u0020\u007f]/.test(input) || /%(?:2f|5c|0[0-9a-f]|1[0-9a-f]|7f)/i.test(input.split(/[?#]/, 1)[0])) {
    return null;
  }
  try {
    const target = new URL(input, internalOrigin);
    if (target.origin !== internalOrigin || target.pathname.startsWith("//")) return null;
    return target.pathname + target.search;
  } catch {
    return null;
  }
}

export async function postLoginDestination(
  requested: string | null | undefined,
  canRead: (pathname: string) => boolean | Promise<boolean>,
) {
  const local = safeReturnPath(requested);
  return local && await canRead(new URL(local, internalOrigin).pathname) ? local : FEED_PATH;
}

export function parseWelcomeChoice(form: FormData) {
  const values = form.getAll("destination");
  const [choice] = values;
  return values.length === 1 && (choice === "feed" || choice === "resume") ? choice : null;
}
