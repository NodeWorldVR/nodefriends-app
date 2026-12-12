export const memberContentId = "contenu-principal";

export function SkipContent({ target = memberContentId }: { target?: string }) {
  return <a className="skip-content" href={`#${target}`}>Aller au contenu principal</a>;
}
