import { publicationId } from "../publications/audience";

export const editProfilePath = "/profil/modifier";
export type ProfileFields = { displayName: string | null; bio: string | null; city: string | null; interests: string[] };
export type CoverChange = { kind: "keep" | "remove" } | { kind: "library"; id: string } | { kind: "upload"; file: File };
type ParseResult = { fields: ProfileFields; cover: CoverChange } | { error: string; fields?: ProfileFields };

const prohibited = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const text = (form: FormData, key: string) => {
  const values = form.getAll(key);
  return values.length === 1 && typeof values[0] === "string" && !prohibited.test(values[0]) ? values[0].trim() : undefined;
};

export function parseProfileEdit(form: FormData): ParseResult {
  const displayName = text(form, "displayName");
  const bio = text(form, "bio");
  const city = text(form, "city");
  const interests = text(form, "interests");
  if (displayName === undefined || bio === undefined || city === undefined || interests === undefined)
    return { error: "Les informations du profil sont invalides." };
  const fields: ProfileFields = { displayName: displayName || null, bio: bio || null, city: city || null,
    interests: interests.split(/\r?\n/).map(value => value.trim()).filter(Boolean) };
  // Le formulaire (hors fichier) reste dans l’enveloppe de téléversement existante.
  if (new TextEncoder().encode(JSON.stringify(fields)).length > 12_288)
    return { fields, error: "Le texte du profil est trop volumineux." };
  const choice = text(form, "coverAction");
  if (choice === "keep" || choice === "remove") return { fields, cover: { kind: choice } };
  if (choice === "library") {
    const id = text(form, "photoId");
    return id && publicationId.test(id)
      ? { fields, cover: { kind: "library", id } }
      : { fields, error: "Choisis une photo dans ta bibliothèque." };
  }
  if (choice === "upload") {
    const files = form.getAll("cover");
    const file = files[0];
    return files.length === 1 && file instanceof File && file.size > 0
      ? { fields, cover: { kind: "upload", file } }
      : { fields, error: "Sélectionne une image à importer." };
  }
  return { fields, error: "Choisis comment utiliser la couverture." };
}
