export function profileDetailsInput(fields: FormData): boolean | null {
  const values = fields.getAll("profileDetails");
  if (values.length !== 1) return null;
  if (values[0] === "private") return true;
  if (values[0] === "friends") return false;
  return null;
}
