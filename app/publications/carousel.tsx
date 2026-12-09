import { useState } from "react";

export function PhotoCarousel({ urls }: { urls: string[] }) {
  const [picked, setPicked] = useState(0);
  if (!urls.length) return null;
  const index = Math.min(picked, urls.length - 1);
  return (
    <section className="published-carousel" aria-label="Photos de la publication">
      <img className="post-picture" src={urls[index]} alt={"Photo " + (index + 1) + " de la publication"} />
      {urls.length > 1 && <div className="published-carousel-controls">
        <button type="button" className="button button-outline" disabled={index === 0} onClick={() => setPicked(index - 1)}>Photo précédente</button>
        <span role="status">{index + 1}/{urls.length}</span>
        <button type="button" className="button button-outline" disabled={index === urls.length - 1} onClick={() => setPicked(index + 1)}>Photo suivante</button>
      </div>}
    </section>
  );
}
