const topic = /^#[\p{L}\p{N}_][\p{L}\p{N}\p{M}_]*$/u;

export function isTopicQuery(query: string) {
  return topic.test(query);
}

// Un fragment d’URL ou un dièse au milieu d’un mot n’est pas un sujet.
export function* topicTokens(body: string) {
  for (const match of body.matchAll(/(?<![\p{L}\p{N}\p{M}_#/@])#[\p{L}\p{N}_][\p{L}\p{N}\p{M}_]*/gu)) {
    const index = match.index;
    const prefix = body.slice(0, index).match(/\S*$/u)?.[0] ?? "";
    if (!prefix.includes("://") && !prefix.includes("@")) yield { label: match[0], index };
  }
}
