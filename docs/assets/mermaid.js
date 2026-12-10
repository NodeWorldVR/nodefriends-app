function makeViewer(svg, index) {
  const box = svg.viewBox.baseVal;
  const { width, height } = box;
  if (width <= 0 || height <= 0) throw new Error("Dimensions du diagramme indisponibles");

  const viewer = document.createElement("figure");
  viewer.className = "mermaid-viewer";
  const caption = document.createElement("figcaption");
  caption.className = "mermaid-toolbar";
  const hint = document.createElement("span");
  hint.id = `mermaid-help-${index}`;
  hint.textContent = "Glisser pour déplacer · Pincer pour zoomer · Clavier : flèches, + et −";
  const controls = document.createElement("div");
  controls.className = "mermaid-controls";

  const viewport = document.createElement("div");
  viewport.className = "mermaid-viewport";
  viewport.tabIndex = 0;
  viewport.setAttribute("role", "region");
  viewport.setAttribute("aria-label", `Diagramme Mermaid ${index + 1}`);
  viewport.setAttribute("aria-describedby", hint.id);

  const stage = document.createElement("div");
  stage.className = "mermaid-stage";
  stage.style.width = `${width}px`;
  stage.style.height = `${height}px`;
  stage.append(svg);
  viewport.append(stage);

  let scale = 1;
  let fit = 1;
  let minZoom = 0.25;
  let x = 0;
  let y = 0;
  const pointers = new Map();
  let interacted = false;

  function draw() {
    const visibleX = Math.min(32, width * scale / 2, viewport.clientWidth / 2);
    const visibleY = Math.min(32, height * scale / 2, viewport.clientHeight / 2);
    x = Math.min(viewport.clientWidth - visibleX, Math.max(visibleX - width * scale, x));
    y = Math.min(viewport.clientHeight - visibleY, Math.max(visibleY - height * scale, y));
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    zoomOut.disabled = scale <= minZoom;
    zoomIn.disabled = scale >= maximum();
  }

  function maximum() { return Math.max(3, fit * 8); }

  function resize(forceFit = false) {
    if (!viewport.clientWidth || !viewport.clientHeight) return;
    fit = Math.min(1, Math.max(1, viewport.clientWidth - 24) / width, Math.max(1, viewport.clientHeight - 24) / height);
    minZoom = Math.min(scale, fit / 4);
    if (!interacted || forceFit) {
      scale = fit;
      x = (viewport.clientWidth - width * scale) / 2;
      y = (viewport.clientHeight - height * scale) / 2;
    }
    draw();
  }

  function zoomAt(multiplier, fromX, fromY, toX = fromX, toY = fromY) {
    const next = Math.min(maximum(), Math.max(minZoom, scale * multiplier));
    if (next === scale && fromX === toX && fromY === toY) return;
    x = toX - (fromX - x) * next / scale;
    y = toY - (fromY - y) * next / scale;
    scale = next;
    interacted = true;
    draw();
  }

  function zoom(multiplier) {
    zoomAt(multiplier, viewport.clientWidth / 2, viewport.clientHeight / 2);
  }

  function button(symbol, label, multiplier) {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = symbol;
    control.setAttribute("aria-label", label);
    control.addEventListener("click", () => zoom(multiplier));
    return control;
  }
  const zoomIn = button("+", "Zoom avant", 1.25);
  const zoomOut = button("−", "Zoom arrière", 1 / 1.25);
  controls.append(zoomOut, zoomIn);
  caption.append(hint, controls);
  viewer.append(caption, viewport);

  function point(event) {
    return { x: event.clientX, y: event.clientY, type: event.pointerType };
  }

  function pinchGeometry() {
    const [first, second] = pointers.values();
    return {
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
      distance: Math.hypot(first.x - second.x, first.y - second.y),
    };
  }

  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || pointers.size >= 2 || event.target.closest("a")) return;
    const active = pointers.values().next().value;
    if (active && (active.type !== "touch" || event.pointerType !== "touch")) return;
    viewport.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, point(event));
    viewport.classList.add("is-dragging");
  });

  viewport.addEventListener("pointermove", (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;

    const current = point(event);
    if (pointers.size === 1) {
      pointers.set(event.pointerId, current);
      x += current.x - previous.x;
      y += current.y - previous.y;
      interacted = true;
      draw();
      return;
    }

    // Keep the content under the midpoint as the two fingers spread or move together.
    const before = pinchGeometry();
    pointers.set(event.pointerId, current);
    const after = pinchGeometry();
    const rect = viewport.getBoundingClientRect();
    const multiplier = before.distance >= 1 && after.distance >= 1
      ? after.distance / before.distance : 1;
    zoomAt(multiplier, before.x - rect.left, before.y - rect.top,
      after.x - rect.left, after.y - rect.top);
  });

  function stop(event) {
    if (pointers.delete(event.pointerId) && pointers.size === 0) {
      viewport.classList.remove("is-dragging");
    }
  }

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    viewport.addEventListener(type, stop);
  }

  viewport.addEventListener("keydown", (event) => {
    if (event.target !== viewport || event.ctrlKey || event.metaKey || event.altKey) return;
    switch (event.key) {
      case "+": case "=": zoom(1.25); break;
      case "-": zoom(1 / 1.25); break;
      case "Home": interacted = false; resize(true); break;
      case "ArrowLeft": x -= 32; interacted = true; break;
      case "ArrowRight": x += 32; interacted = true; break;
      case "ArrowUp": y -= 32; interacted = true; break;
      case "ArrowDown": y += 32; interacted = true; break;
      default: return;
    }
    event.preventDefault();
    draw();
  });

  return { viewer, mount() {
    resize();
    new ResizeObserver(() => resize()).observe(viewport);
  } };
}

const diagrams = document.querySelectorAll("pre > code.language-mermaid");

if (diagrams.length) {
  import("https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs")
    .then(async ({ default: mermaid }) => {
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict" });
      for (const [index, code] of Array.from(diagrams).entries()) {
        try {
          const { svg, bindFunctions } = await mermaid.render(`nodefriends-diagram-${index}`, code.textContent);
          const template = document.createElement("template");
          template.innerHTML = svg;
          const diagram = makeViewer(template.content.querySelector("svg"), index);
          code.parentElement.replaceWith(diagram.viewer);
          diagram.mount();
          bindFunctions?.(diagram.viewer);
        } catch (error) {
          console.warn("Diagramme Mermaid non rendu :", error);
        }
      }
    })
    .catch((error) => console.warn("Mermaid indisponible :", error));
}
