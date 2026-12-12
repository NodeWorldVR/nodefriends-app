export const reactionPalette = [
  { kind: "LOVE", label: "J’adore", emoji: "❤️" },
  { kind: "LIKE", label: "J’aime", emoji: "👍" },
  { kind: "HAHA", label: "Haha", emoji: "😆" },
  { kind: "WOW", label: "Waouh", emoji: "😮" },
  { kind: "SAD", label: "Triste", emoji: "😢" },
  { kind: "ANGRY", label: "En colère", emoji: "😡" },
] as const;

export type ReactionKind = typeof reactionPalette[number]["kind"];
export type ReactionSummary = { total: number; own: ReactionKind | null };
export const emptyReactionSummary: ReactionSummary = { total: 0, own: null };

export function parseReactionChoice(value: unknown): ReactionKind | null | undefined {
  if (value === "remove") return null;
  return reactionPalette.find(reaction => reaction.kind === value)?.kind;
}
