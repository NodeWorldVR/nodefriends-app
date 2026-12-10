import "./post-chrome.css";
import { MemberAvatar } from "../member/visual-components";
import type { ReactNode } from "react";
export function PostHeading({ author, image, meta, children }: { author: ReactNode; image?: string | null; meta?: ReactNode; children?: ReactNode }) {
  return <header className="post-byline">
    <MemberAvatar image={image} />
    <div className="post-byline-label"><strong className="post-author">{author}</strong>{" "}{meta && <div className="post-byline-meta">{meta}</div>}</div>
    {children}
  </header>;
}
export function PostActionBar({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={"feed-post-actions " + className} role="group" aria-label="Actions de la publication">{children}</div>;
}
