import { CodeXml, GitPullRequest, HeartHandshake } from "lucide-react";
import { SkipContent } from "../accessibility/skip-content";
import { redirect } from "react-router";
import { accountStatusPath } from "../moderation/decisions";
import { ArrowUpRight } from "lucide-react";
import { siGithub } from "simple-icons";
import type { Route } from "./+types/home";
import { nodeWorldAccountLinks } from "../nodeworld-account";
import { configuredAuth, getAuthRuntime } from "../sessions/runtime.server";
import { safeReturnPath } from "../sessions/return-path";
import desktopPreview from "../../docs/maquettes/NodeFriends-bureau-public-medias.webp";
import mobilePreview from "../../docs/maquettes/NodeFriends-mobile-public-medias.webp";

const nodeWorldUrl = "https://nodeworldvr.com";
const gitHubUrl = "https://github.com/NodeWorldVR/nodefriends-app";

export function meta(_: Route.MetaArgs) {
  return [{ title: "NodeFriends" }];
}

function Brand() {
  return (
    <a className="brand" href="/" aria-label="NodeFriends, accueil">
      <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
        <path d="M8 23 14 9m4 0 6 13M12 25l9-1" />
        <circle cx="16" cy="6" r="3.3" />
        <circle cx="8" cy="25" r="3.3" />
        <circle cx="25" cy="24" r="3.3" />
      </svg>
      <span>NodeFriends</span>
    </a>
  );
}

export async function loader({ request }: Route.LoaderArgs) {
  const auth = configuredAuth() && getAuthRuntime();
  if (auth && (await auth.readSuspensions(request)).length) return redirect(accountStatusPath, { headers: { "Cache-Control": "private, no-store" } });
  const next = safeReturnPath(new URL(request.url).searchParams.get("next"));
  return {
    signInHref: configuredAuth() ? (next ? "/auth/start?next=" + encodeURIComponent(next) : "/auth/start") : nodeWorldAccountLinks.signIn,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div className="public-page">
      <SkipContent target="decouvrir" />
      <header className="topbar">
        <Brand />
        <nav className="desktop-nav" aria-label="Découvrir NodeFriends">
          <a href="#decouvrir">Découvrir</a>
          <a href="#open-source">Open source</a>
          <a className="external-link" href={nodeWorldUrl}>NodeWorld VR <ArrowUpRight aria-hidden="true" focusable="false" size={14} /></a>
        </nav>
        <div className="account-actions">
          <a className="button button-outline" href={loaderData.signInHref}>Connexion</a>
          <a className="button button-primary header-signup" href={nodeWorldAccountLinks.signUp}>Créer un compte</a>
        </div>
      </header>

      <main id="decouvrir" tabIndex={-1}>
        <div className="hero">
          <p className="eyebrow"><span className="desktop-wording">Réseau social </span>libre et open source</p>
          <h1>Retrouve tes amis.<br /><span>Partage à ta façon.</span></h1>
          <p className="description">Partage des médias (photos, musique et vidéos), discute et retrouve tes groupes.</p>
          <a className="button button-primary hero-signup" href={nodeWorldAccountLinks.signUp}>Créer un compte</a>
          <p className="note">Aucun casque VR nécessaire</p>
        </div>
        <div className="home-preview-wrap"><figure className="preview" aria-label="Aperçu de la maquette du fil NodeFriends">
          <picture>
            <source media="(max-width: 700px)" srcSet={mobilePreview} />
            <img src={desktopPreview} alt="" />
          </picture>
        </figure></div>
      </main>

      <footer id="open-source">
        <a className="external-link mobile-nodeworld" href={nodeWorldUrl}>NodeWorld VR <ArrowUpRight aria-hidden="true" focusable="false" size={14} /></a>
        <span className="desktop-footer"><CodeXml size={19} aria-hidden="true" /> Code source ouvert</span>
        <span className="desktop-footer"><GitPullRequest size={19} aria-hidden="true" /> Développement public</span>
        <span className="desktop-footer"><HeartHandshake size={19} aria-hidden="true" /> Contributions bienvenues</span>
        <a className="button button-outline external-link" href={gitHubUrl}>
          <svg className="github-logo" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">
            <path d={siGithub.path} />
          </svg>
          GitHub
        </a>
      </footer>
    </div>
  );
}
