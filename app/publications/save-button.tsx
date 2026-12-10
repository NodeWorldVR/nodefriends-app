import { Bookmark } from "lucide-react";
import { useFetcher } from "react-router";
import "./saved.css";

export function SaveButton({ id, saved }: { id: string; saved: boolean }) {
  const fetcher = useFetcher<{ saved?: boolean; error?: string }>();
  return (
    <fetcher.Form method="post" className="save-publication" action={`/publications/${id}/enregistrer`}>
      <button type="submit" className="button button-outline" name="choice" value={saved ? "remove" : "save"}
        aria-pressed={saved} disabled={fetcher.state !== "idle"}>
        <Bookmark size={18} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        <span>{saved ? "Retirer des enregistrés" : "Enregistrer"}</span>
      </button>
      {fetcher.state === "idle" && fetcher.data?.error && <span role="alert">{fetcher.data.error}</span>}
    </fetcher.Form>
  );
}
