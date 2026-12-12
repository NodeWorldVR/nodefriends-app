import { useEffect } from "react";
import { Form, useRevalidator } from "react-router";
import type { readExportStatus } from "./worker.server";

export function ExportStatus({ archive, exportAvailable, canRequest, error }: {
  archive: Awaited<ReturnType<typeof readExportStatus>>; exportAvailable: boolean; canRequest: boolean; error?: string;
}) {
  const { revalidate } = useRevalidator();
  const pending = archive?.state === "QUEUED" || archive?.state === "PROCESSING";
  useEffect(() => {
    if (!pending) return;
    const timer = setInterval(() => { void revalidate(); }, 2_500);
    return () => clearInterval(timer);
  }, [pending, revalidate]);
    return <section aria-labelledby="export-settings">
          <h2 id="export-settings">Télécharger mes données</h2>
          <p>Ton ZIP contient tes données NodeFriends, tes médias originaux et, si Messenger est accessible, tes échanges et leurs photos visibles.</p>
          {!exportAvailable && <p role="status">Le stockage de l’export n’est pas disponible pour le moment.</p>}
          {error && <p role="alert">{error}</p>}
          {pending && <p role="status">Préparation en cours. Tu peux fermer la page et revenir plus tard.</p>}
          {archive?.state === "READY" && <>
            <p role="status">Ton archive est prête et reste privée pendant 24 h à compter de sa préparation.</p>
            {archive.messengerReason && <p role="alert">Messages et photos Messenger non inclus. {archive.messengerReason === "waitlist"
              ? "Messenger n’est pas accessible tant que l’accès VR est en attente."
              : archive.messengerReason === "interrupted" ? "La récupération de Messenger n’a pas pu être terminée."
              : "Messenger n’était pas accessible pendant la préparation."}</p>}
            <a className="button button-primary" href={"/parametres/compte/export/" + archive.id}>
              {archive.messengerReason ? "Télécharger le ZIP NodeFriends sans Messenger" : "Télécharger mon ZIP"}
            </a>
          </>}
          {archive?.state === "FAILED" && <p role="alert">Le ZIP n’a pas pu être préparé. Aucun téléchargement n’est disponible.</p>}
          {archive?.state === "EXPIRED" && <p role="status">Le lien a expiré.</p>}
          {canRequest && exportAvailable && (!archive || archive.canRequest) && <Form method="post">
            <button type="submit" name="intent" value="export" className="button button-primary">Préparer mon ZIP</button>
          </Form>}
        </section>;
}
