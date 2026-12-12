export const moderationAuditPath = "/moderation/journal";
export const moderationAuditActions = {
  transfer: "Dossier transmis",
  dismiss: "Classé sans suite",
  hide: "Contenu masqué",
  suspend: "Accès suspendu",
  lift: "Suspension levée",
  maintain: "Décision maintenue après recours",
  reverse: "Décision annulée après recours",
} as const;
export type ModerationAuditAction = keyof typeof moderationAuditActions;

// Un an calendaire en UTC ; le 29 février arrive au dernier jour de février.
export function moderationAuditExpiry(occurredAt: Date) {
  const expiry = new Date(occurredAt);
  const month = expiry.getUTCMonth();
  expiry.setUTCFullYear(expiry.getUTCFullYear() + 1);
  if (expiry.getUTCMonth() !== month) expiry.setUTCDate(0);
  return expiry;
}
