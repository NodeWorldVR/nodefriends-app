import { defaultGroupCover } from "./groups";
import "./groups.css";

export function GroupCover({ src, lazy = false }: { src: string; lazy?: boolean }) {
  return <img className="group-cover" src={src} alt="" loading={lazy ? "lazy" : undefined}
    onError={event => {
      if (event.currentTarget.getAttribute("src") !== defaultGroupCover) event.currentTarget.src = defaultGroupCover;
    }} />;
}
