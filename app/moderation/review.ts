export const groupContentReportKinds = ["publication", "media", "comment"] as const;
export const urgentReportReasons = ["violence", "sexualization_child", "danger_minors"] as const;

export const platformReviewPath = "/moderation";
export const groupReviewPath = (id: string) => platformReviewPath + "/" + id;
