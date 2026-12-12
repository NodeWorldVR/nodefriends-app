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
    if (!interacted || forceFit) {
      scale = fit;
      x = (viewport.clientWidth - width * scale) / 2;
      y = (viewport.clientHeight - height * scale) / 2;
    }
    minZoom = Math.min(scale, fit / 4);
    draw();
  }

  function resetView() {
    interacted = false;
    resize(true);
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
  const recenter = document.createElement("button");
  recenter.type = "button";
  recenter.title = "Recentrer";
  recenter.setAttribute("aria-label", "Recentrer le diagramme");
  recenter.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
      aria-hidden="true" focusable="false">
    <path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>`;
  recenter.addEventListener("click", resetView);
  controls.append(zoomOut, recenter, zoomIn);
  caption.append(hint, controls);
  viewer.append(caption, viewport);

  const directTouch = "ontouchstart" in window;
  const point = (event) => ({ x: event.clientX, y: event.clientY });
  const pointerKey = (id) => `pointer:${id}`;
  const touchKey = (id) => `touch:${id}`;

  function pinchGeometry() {
    const [first, second] = pointers.values();
    return {
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
      distance: Math.hypot(first.x - second.x, first.y - second.y),
    };
  }

  function begin(key, event, type) {
    if (pointers.size >= 2 || pointers.has(key)) return false;
    const active = pointers.values().next().value;
    if (active && (active.type !== "touch" || type !== "touch")) return false;
    pointers.set(key, { ...point(event), type });
    viewport.classList.add("is-dragging");
    return true;
  }

  function move(changes) {
    if (!changes.length) return;
    if (pointers.size === 1) {
      const [[key, current]] = changes;
      const previous = pointers.get(key);
      pointers.set(key, { ...previous, ...current });
      x += current.x - previous.x;
      y += current.y - previous.y;
      interacted = true;
      draw();
      return;
    }

    // One touch event can move both fingers. Apply their combined change at once.
    const before = pinchGeometry();
    for (const [key, current] of changes) {
      pointers.set(key, { ...pointers.get(key), ...current });
    }
    const after = pinchGeometry();
    const rect = viewport.getBoundingClientRect();
    const multiplier = before.distance >= 1 && after.distance >= 1
      ? after.distance / before.distance : 1;
    zoomAt(multiplier, before.x - rect.left, before.y - rect.top,
      after.x - rect.left, after.y - rect.top);
  }

  function stop(key) {
    if (pointers.delete(key) && pointers.size === 0) {
      viewport.classList.remove("is-dragging");
    }
  }

  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || (directTouch && event.pointerType === "touch") || event.target.closest("a")) return;
    if (begin(pointerKey(event.pointerId), event, event.pointerType)) {
      viewport.setPointerCapture(event.pointerId);
    }
  });

  viewport.addEventListener("pointermove", (event) => {
    const key = pointerKey(event.pointerId);
    if (pointers.has(key)) move([[key, point(event)]]);
  });

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    viewport.addEventListener(type, (event) => stop(pointerKey(event.pointerId)));
  }

  if (directTouch) {
    viewport.addEventListener("touchstart", (event) => {
      if (event.target.closest("a")) return;
      let started = false;
      for (const touch of event.changedTouches) {
        if (begin(touchKey(touch.identifier), touch, "touch")) started = true;
      }
      if (started && event.cancelable) event.preventDefault();
    }, { passive: false });

    viewport.addEventListener("touchmove", (event) => {
      const changes = [];
      for (const touch of event.changedTouches) {
        const key = touchKey(touch.identifier);
        if (pointers.has(key)) changes.push([key, point(touch)]);
      }
      if (!changes.length) return;
      if (event.cancelable) event.preventDefault();
      move(changes);
    }, { passive: false });

    for (const type of ["touchend", "touchcancel"]) {
      viewport.addEventListener(type, (event) => {
        for (const touch of event.changedTouches) stop(touchKey(touch.identifier));
      });
    }
  }

  viewport.addEventListener("keydown", (event) => {
    if (event.target !== viewport || event.ctrlKey || event.metaKey || event.altKey) return;
    switch (event.key) {
      case "+": case "=": zoom(1.25); break;
      case "-": zoom(1 / 1.25); break;
      case "Home": resetView(); break;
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
