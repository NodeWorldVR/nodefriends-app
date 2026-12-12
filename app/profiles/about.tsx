import { CalendarDays, MapPin, Mountain } from "lucide-react";

const month = new Intl.DateTimeFormat("fr-FR", { year: "numeric", month: "long", timeZone: "UTC" });
type About = { bio: string | null; city: string | null; interests: string[]; memberSince: string | null };
export function ProfileAbout({ profile: p }: { profile: About }) {
  return <section className="own-about" aria-labelledby="own-about-heading">
    <h2 id="own-about-heading">À propos</h2>
    {p.bio && <p className="own-bio">{p.bio}</p>}
    {p.city && <p><MapPin size={18} aria-hidden="true" /><span>{p.city}</span></p>}
    {!!p.interests.length && <p><Mountain size={18} aria-hidden="true" /><span>{p.interests.join(", ")}</span></p>}
    {p.memberSince && <p><CalendarDays size={18} aria-hidden="true" />
      <span>Membre depuis <time dateTime={p.memberSince}>{month.format(new Date(p.memberSince))}</time></span></p>}
    {!p.bio && !p.city && !p.interests.length && !p.memberSince && <p>Aucune information à afficher.</p>}
  </section>;
}
