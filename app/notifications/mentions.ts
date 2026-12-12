export function mentionNames(body: string) {
  // Syntaxe des pseudos NodeWorld. Ne pas traiter les adresses e-mail ni les préfixes partiels.
  return new Set(Array.from(body.matchAll(/(?<![\p{L}\p{N}_.@-])@([A-Za-z0-9_]{3,20})(?![\p{L}\p{N}_@]|\.[\p{L}\p{N}_])/gu),
    match => match[1].toLowerCase()));
}
