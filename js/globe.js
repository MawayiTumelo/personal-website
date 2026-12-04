// "Tools in orbit": a draggable wireframe globe with technology nodes.
export function mountGlobe(root, items, { onSelect } = {}) {
  const canvas = root.querySelector("canvas");
  const layer = root.querySelector(".orbit-nodes");
  const ctx = canvas.getContext("2d");
  const N = items.length;

  // Spread nodes evenly over the sphere (Fibonacci lattice).
  const pts = items.map((it, i) => {
    // With few tools, keep them in a band around the middle so the
    // visible face of the globe stays full; with many, use the whole sphere.
    const span = N < 12 ? 0.6 : 1;
    const y = span - ((i + 0.5) / N) * 2 * span;
    const r = Math.sqrt(1 - y * y);
    const th = i * Math.PI * (3 - Math.sqrt(5));
    return { x: Math.cos(th) * r, y, z: Math.sin(th) * r };
  });

  const nodes = items.map((it, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "orbit-node";
    b.innerHTML = `<span class="orbit-dot">${it.short}</span><span class="orbit-label">${it.name}</span>`;
    b.addEventListener("click", () => select(i, true));
    layer.append(b);
    return b;
  });

  // Rings: a few great circles at fixed tilts, drawn as wireframe.
  const rings = [];
  for (let k = 0; k < 6; k++) {
    const tilt = (k / 6) * Math.PI, ring = [];
    for (let a = 0; a <= 96; a++) {
      const t = (a / 96) * Math.PI * 2;
      ring.push({ x: Math.cos(t) * Math.cos(tilt), y: Math.sin(t), z: Math.cos(t) * Math.sin(tilt) });
    }
    rings.push(ring);
  }
  for (const lat of [-0.5, 0.5]) {
    const ring = [], r = Math.sqrt(1 - lat * lat);
    for (let a = 0; a <= 96; a++) {
      const t = (a / 96) * Math.PI * 2;
      ring.push({ x: Math.cos(t) * r, y: lat, z: Math.sin(t) * r });
    }
    rings.push(ring);
  }

  let rotY = 0.4, rotX = -0.25, vel = 0.0025, paused = false, selected = -1;
  let dragging = false, lx = 0, ly = 0, size = 0, dpr = 1, raf = 0, visible = false;
  let reduced = () => document.documentElement.dataset.motion === "calm" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rot = (p) => {
    const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
    const x = p.x * cy + p.z * sy, z0 = -p.x * sy + p.z * cy;
    const y = p.y * cx - z0 * sx, z = p.y * sx + z0 * cx;
    return { x, y, z };
  };

  function resize() {
    const r = root.querySelector(".orbit-stage").getBoundingClientRect();
    size = Math.min(r.width, r.height);
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = size * dpr; canvas.height = size * dpr;
    canvas.style.width = canvas.style.height = size + "px";
    layer.style.width = layer.style.height = size + "px";
    draw();
  }

  function draw() {
    const R = size * 0.42, c = size / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(139,158,255,.28)"; ctx.stroke();
    for (const ring of rings) {
      for (let i = 1; i < ring.length; i++) {
        const a = rot(ring[i - 1]), b = rot(ring[i]);
        const depth = (a.z + b.z) / 2;
        ctx.strokeStyle = `rgba(139,158,255,${0.05 + 0.22 * (depth + 1) / 2})`;
        ctx.beginPath();
        ctx.moveTo(c + a.x * R, c - a.y * R);
        ctx.lineTo(c + b.x * R, c - b.y * R);
        ctx.stroke();
      }
    }
    pts.forEach((p, i) => {
      const q = rot(p), s = 0.62 + 0.38 * (q.z + 1) / 2;
      const n = nodes[i];
      n.style.transform = `translate(${c + q.x * R}px, ${c - q.y * R}px) translate(-50%,-50%) scale(${s})`;
      n.style.zIndex = Math.round((q.z + 1) * 100);
      n.style.opacity = 0.25 + 0.75 * (q.z + 1) / 2;
      n.classList.toggle("is-front", q.z > 0.35);
      n.classList.toggle("is-selected", i === selected);
      n.tabIndex = q.z > -0.2 ? 0 : -1;
    });
  }

  function tick() {
    raf = 0;
    if (!visible) return;
    if (!dragging && !paused && !reduced()) rotY += vel;
    draw();
    raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };

  function select(i, focusNode) {
    selected = (i + N) % N;
    // turn the globe so the selection faces the viewer
    const p = pts[selected];
    rotY = -Math.atan2(p.x, p.z);
    rotX = Math.asin(Math.max(-1, Math.min(1, p.y))) * 0.9;
    draw();
    onSelect?.(items[selected]);
    if (focusNode) nodes[selected].focus({ preventScroll: true });
  }

  const stage = root.querySelector(".orbit-stage");
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".orbit-node")) return;
    dragging = true; lx = e.clientX; ly = e.clientY; stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    rotY += (e.clientX - lx) * 0.008;
    rotX = Math.max(-1.2, Math.min(1.2, rotX + (e.clientY - ly) * 0.008));
    lx = e.clientX; ly = e.clientY; draw();
  });
  const end = () => { dragging = false; };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); select(selected + 1, true); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); select(selected - 1, true); }
  });

  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(root);
  resize();

  return {
    togglePause() { paused = !paused; return paused; },
    select,
  };
}
