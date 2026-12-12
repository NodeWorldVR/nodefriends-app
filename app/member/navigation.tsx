import { MemberAccount, MemberAvatar } from "./visual-components";
import { LogOut } from "lucide-react";
import { appearancePath } from "../appearance/preferences";
import { memberContentId, SkipContent } from "../accessibility/skip-content";
import { Fragment, useContext, useRef } from "react";
import { UnreadAlerts } from "../notifications/live";
import { ArrowUpRight, Bell, Bookmark, FilePenLine, Plus, Gamepad2, House, MessageSquare, Search, Settings, UserRound, Users, UsersRound } from "lucide-react";
import { Link, NavLink, useLocation, useRouteLoaderData } from "react-router";
import type { ReactNode } from "react";
import { draftListPath } from "../publications/draft-list";
import { publicationCreatePath } from "../publications/publish-attempt";
import { searchPath } from "../search/search";
import { settingsNavigationCurrent } from "./navigation-state";
import { localAiPath, personalizationPath } from "../feed/personalization";
import "./navigation.css";

const destinations = {
  feed: { label: "Fil d’actualité", mobileLabel: "Fil", icon: House, href: "/fil" },
  friends: { label: "Amis", mobileLabel: "Amis", icon: UsersRound, href: "/amis" },
  groups: { label: "Groupes", mobileLabel: "Groupes", icon: Users, href: "/groupes" },
  messages: { label: "Messages", mobileLabel: "Messages", icon: MessageSquare, href: "/messages" },
  saved: { label: "Enregistrés", mobileLabel: "Enregistrés", icon: Bookmark, href: "/enregistres" },
  settings: { label: "Paramètres", mobileLabel: "Paramètres", icon: Settings, href: "/parametres/compte" },
  profile: { label: "Profil", mobileLabel: "Profil", icon: UserRound, href: "/profil" },
} as const;

type Destination = keyof typeof destinations;
const desktop: Destination[] = ["feed", "friends", "groups", "messages", "saved", "profile", "settings"];
const mobile: Destination[] = ["feed", "friends", "groups", "messages", "profile"];

function Entry({ name, compact = false, settingsCurrent }: { name: Destination; compact?: boolean; settingsCurrent?: "page" | "location" }) {
  const { label, mobileLabel, href, icon: Icon } = destinations[name];
  const content = <><Icon size={20} aria-hidden="true" /><span>{compact ? mobileLabel : label}</span></>;
  if (name === "settings") return <Link to={href} aria-current={settingsCurrent} className="member-nav-entry">{content}</Link>;
  return href ? (
    <NavLink to={href} end={name !== "groups" && name !== "profile" && name !== "friends"} className="member-nav-entry">{content}</NavLink>
  ) : (
    <span className="member-nav-entry member-nav-unavailable" aria-disabled="true">{content}</span>
  );
}

const settingsPages = {
  "/parametres/compte": "Compte",
  "/parametres/confidentialite": "Confidentialité",
  "/parametres/notifications": "Notifications",
  [appearancePath]: "Apparence",
};
function SettingsMenu({ mobile = false }: { mobile?: boolean }) {
  const localFeed = useRouteLoaderData<{ feedPersonalizationEnabled?: boolean }>("root")?.feedPersonalizationEnabled;
  const pages = localFeed ? { ...settingsPages, [personalizationPath]: "Fil d’actualité", [localAiPath]: "Intelligence artificielle" } : settingsPages;
  return <nav className={"member-settings-menu" + (mobile ? " member-settings-mobile" : "")} aria-label="Paramètres">
    {Object.entries(pages).map(([href, label]) => <NavLink key={href} to={href} end>{label}</NavLink>)}
  </nav>;
}

function MemberActions({ settingsCurrent }: { settingsCurrent?: "page" | "location" }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const close = () => { if (disclosure.current) disclosure.current.open = false; };
  return <details ref={disclosure} className="member-actions" onKeyDown={event => {
    if (event.key === "Escape" && disclosure.current?.open) {
      event.stopPropagation();
      close();
      summary.current?.focus();
    }
  }} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
    <summary ref={summary} aria-label="Actions"><Plus size={20} aria-hidden="true" /><span>Actions</span></summary>
    <nav aria-label="Menu d’actions">
      <Link to={publicationCreatePath} onClick={close}><Plus size={17} aria-hidden="true" />Créer une publication</Link>
      <Link to={draftListPath} onClick={close}><FilePenLine size={17} aria-hidden="true" />Mes brouillons</Link>
      <Link className="member-actions-mobile" to="/enregistres" onClick={close}><Bookmark size={17} aria-hidden="true" />Enregistrés</Link>
      <Link className="member-actions-mobile" aria-current={settingsCurrent} to={destinations.settings.href} onClick={close}><Settings size={17} aria-hidden="true" />Paramètres</Link>
      <form method="post" action="/auth/logout"><button className="button" type="submit"><LogOut size={17} aria-hidden="true" /> Se déconnecter</button></form>
    </nav>
  </details>;
}

export function MemberNavigation({ children, layout }: { children: ReactNode; layout?: "social" | "profile" }) {
  const unread = useContext(UnreadAlerts);
  const account = useContext(MemberAccount);
  const settingsCurrent = settingsNavigationCurrent(useLocation().pathname);
  return (
    <div className={"member-shell" + (layout ? " member-layout-" + layout : "")}>
      <SkipContent />
      <header className="member-header">
        <Link className="brand" to="/fil" aria-label="NodeFriends, fil d’actualité">
          <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
            <path d="M8 23 14 9m4 0 6 13M12 25l9-1" />
            <circle cx="16" cy="6" r="3.3" /><circle cx="8" cy="25" r="3.3" /><circle cx="25" cy="24" r="3.3" />
          </svg>
          <span>NodeFriends</span>
        </Link>
        <form className="member-header-search" action={searchPath} method="get" role="search" aria-label="Recherche du site">
          <button type="submit" aria-label="Lancer la recherche"><Search size={19} aria-hidden="true" /></button>
          <input type="search" name="q" aria-label="Rechercher des amis, des groupes, des publications…" placeholder="Rechercher des amis, des groupes, des publications…" />
        </form>
        <Link className="member-search-shortcut" to={searchPath} aria-label="Recherche globale"><Search size={20} aria-hidden="true" /></Link>
        {layout && <Link className="member-header-messages" to="/messages" aria-label="Ouvrir la messagerie"><MessageSquare size={22} aria-hidden="true" /></Link>}
        <NavLink className="member-notifications" to="/notifications"
          aria-label={unread ? `Notifications : ${unread} non lue${unread === 1 ? "" : "s"}` : "Notifications"}>
          <Bell size={22} aria-hidden="true" />
          {unread > 0 && <span aria-hidden="true">{unread > 99 ? "99+" : unread}</span>}
        </NavLink>
        <MemberActions settingsCurrent={settingsCurrent} />
        <Link className="member-account-profile" to="/profil" aria-label="Mon profil"><MemberAvatar image={account?.avatar} /><span title={account ? "@" + account.username : undefined}>{account?.displayName || "Mon profil"}</span></Link>
      </header>
      <nav className="member-rail" aria-label="Navigation principale">
        <div className="member-rail-inner">
          {desktop.map(name => <Fragment key={name}>
            <Entry name={name} settingsCurrent={settingsCurrent} />
            {name === "settings" && settingsCurrent && <SettingsMenu />}
          </Fragment>)}
          <a className="member-nav-entry member-world-link" href="https://nodeworldvr.com">
            <Gamepad2 size={20} aria-hidden="true" /><span>NodeWorld VR</span><ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </nav>
      <div id={memberContentId} tabIndex={-1} className="member-content">{settingsCurrent && <SettingsMenu mobile />}{children}</div>
      <nav className="member-bottom" aria-label="Navigation principale">
        {mobile.map(name => <Entry key={name} name={name} compact />)}
      </nav>
    </div>
  );
}
