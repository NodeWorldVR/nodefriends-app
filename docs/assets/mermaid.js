const diagrams = document.querySelectorAll("pre > code.language-mermaid");

if (diagrams.length) {
  import("https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs")
    .then(async ({ default: mermaid }) => {
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
      for (const [index, code] of Array.from(diagrams).entries()) {
        try {
          const { svg } = await mermaid.render(`nodefriends-diagram-${index}`, code.textContent);
          const diagram = document.createElement("div");
          diagram.className = "mermaid-diagram";
          diagram.innerHTML = svg;
          code.parentElement.replaceWith(diagram);
        } catch (error) {
          console.warn("Diagramme Mermaid non rendu :", error);
        }
      }
    })
    .catch((error) => console.warn("Mermaid indisponible :", error));
}
