// ---------------------------------------------------------------
//  Stylised 3D avatar: a character seated at a desk, typing on a
//  laptop, lit by its screen. Built entirely from code (no model
//  file) so it can be recoloured from content.js.
//
//  Behaviour mirrors the reference hero:
//   - intro rise, then blinking every few seconds
//   - upper body + head follow the pointer
//   - eyebrows lift while the pointer is over the head
//   - camera pulls back as the hero scrolls away
//   - renders only while visible; honours reduced motion
// ---------------------------------------------------------------
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const lerp = THREE.MathUtils.lerp;
const clamp = THREE.MathUtils.clamp;

// Camera framing: close on the bust at rest, wider when scrolled.
const NEAR = { y: 2.35, z: 8.4, lookY: 1.98 };
const FAR = { y: 2.1, z: 13, lookY: 1.5 };

export function mountAvatar(container, hoverEl, colors) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  } catch {
    container.closest(".character-wrap")?.setAttribute("data-state", "fallback");
    return () => {};
  }
  const lowPower = innerWidth <= 820 || (navigator.hardwareConcurrency || 8) <= 4;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowPower ? 1 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(14.5, 1, 0.1, 100);
  camera.position.set(0, NEAR.y, NEAR.z);
  camera.lookAt(0, NEAR.lookY, 0);

  // ---- Lights (warm key, soft hemisphere, screen glow) ----------
  const key = new THREE.DirectionalLight(0xfff0e6, 1.6);
  key.position.set(-0.47, 0.8, 2);
  const hemi = new THREE.HemisphereLight(0xfff0e6, 0x25223b, 0.8);
  const rim = new THREE.DirectionalLight(0xc2a4ff, 1.1);
  rim.position.set(2.5, 2.5, -3);
  const screenLight = new THREE.PointLight(colors.screenGlow, 0, 4, 1.4);
  screenLight.position.set(0, 1.15, 1.05);
  scene.add(key, hemi, rim, screenLight);

  // ---- Materials -----------------------------------------------
  const mat = (color, roughness = 0.78, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
  const M = {
    skin: mat(colors.skin, 0.62),
    hair: mat(colors.hair, 0.92),
    brow: mat(colors.eyebrow, 0.9),
    eye: mat("#ffffff", 0.22),
    iris: mat(colors.iris, 0.3),
    pupil: mat("#050505", 0.2),
    lip: mat(new THREE.Color(colors.skin).multiplyScalar(0.55), 0.6),
    shirt: mat(colors.shirt, 0.82),
    desk: mat("#1b1a1f", 0.7),
    laptop: mat("#2a2a30", 0.4, { metalness: 0.4 }),
    keys: mat("#141418", 0.6),
    glow: new THREE.MeshBasicMaterial({ color: colors.screenGlow, transparent: true, opacity: 0.0 }),
  };

  const mesh = (geo, m, parent, pos = [0, 0, 0], scale = [1, 1, 1], rot = [0, 0, 0]) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(...pos);
    o.scale.set(...scale);
    o.rotation.set(...rot);
    parent.add(o);
    return o;
  };

  // Capsule spanning two points (for limbs).
  const limb = (a, b, r, m, parent) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const len = A.distanceTo(B);
    const o = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), m);
    o.position.copy(A).add(B).multiplyScalar(0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    parent.add(o);
    return o;
  };

  // ---- Character rig -------------------------------------------
  const root = new THREE.Group();          // whole character (intro rise)
  const spine = new THREE.Group();         // follows pointer
  spine.position.y = 0.55;
  root.add(spine);
  scene.add(root);

  // Torso: rounded sweater shape via lathe, flattened front-to-back.
  const torsoProfile = [
    [0.0, -0.75], [0.56, -0.75], [0.66, -0.4], [0.72, 0.05], [0.72, 0.3],
    [0.64, 0.5], [0.44, 0.64], [0.18, 0.71], [0.0, 0.72],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const torso = mesh(new THREE.LatheGeometry(torsoProfile, 48), M.shirt, spine, [0, 0.55, 0], [1, 1, 0.62]);
  torso.rotation.y = Math.PI / 2;
  mesh(new THREE.SphereGeometry(0.23, 32, 24), M.shirt, spine, [-0.6, 1.0, 0.0], [1.05, 0.85, 0.9]);
  mesh(new THREE.SphereGeometry(0.23, 32, 24), M.shirt, spine, [0.6, 1.0, 0.0], [1.05, 0.85, 0.9]);
  // Crew-neck collar
  mesh(new THREE.TorusGeometry(0.16, 0.045, 14, 40), M.shirt, spine, [0, 1.24, 0.0], [1, 1, 0.85], [Math.PI / 2, 0, 0]);

  // Arms reaching forward to the keyboard
  const shoulderL = [-0.66, 0.95, 0.0], shoulderR = [0.66, 0.95, 0.0];
  const elbowL = [-0.74, 0.4, 0.4], elbowR = [0.74, 0.4, 0.4];
  limb(shoulderL, elbowL, 0.17, M.shirt, spine);
  limb(shoulderR, elbowR, 0.17, M.shirt, spine);
  const forearmL = limb(elbowL, [-0.3, 0.25, 1.02], 0.12, M.shirt, spine);
  const forearmR = limb(elbowR, [0.3, 0.25, 1.02], 0.12, M.shirt, spine);
  const handL = mesh(new THREE.SphereGeometry(0.11, 24, 16), M.skin, spine, [-0.26, 0.22, 1.12], [1, 0.55, 1.25]);
  const handR = mesh(new THREE.SphereGeometry(0.11, 24, 16), M.skin, spine, [0.26, 0.22, 1.12], [1, 0.55, 1.25]);

  // Neck + head (head pivots at the base of the neck)
  mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.26, 24), M.skin, spine, [0, 1.3, 0]);
  const neck = new THREE.Group();
  neck.position.set(0, 1.36, 0.02);
  spine.add(neck);
  const head = new THREE.Group();
  head.position.set(0, 0.42, 0.03);
  neck.add(head);

  // Skull: sphere with a fuller, slightly squared jaw.
  const skullGeo = new THREE.SphereGeometry(0.46, 64, 48);
  {
    const p = skullGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = v.y / 0.46;
      if (n < 0) {
        v.y *= 1.12;
        v.x *= 1 - 0.1 * -n;            // taper toward the chin
        v.z *= 1 - 0.04 * -n;
      } else {
        v.x *= 1.0 + 0.02 * n;
      }
      v.z *= 0.94;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    skullGeo.computeVertexNormals();
  }
  mesh(skullGeo, M.skin, head, [0, 0, 0], [1.03, 1, 1]);

  // Hair: a cap that sits higher at the front, with a short fringe.
  const hairGeo = new THREE.SphereGeometry(0.475, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.5);
  {
    const p = hairGeo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const front = Math.max(0, v.z / 0.475);
      v.y = v.y * 0.86 + 0.02 + 0.03 * Math.sin(v.x * 18) * (1 - front) * 0.3;
      v.z *= 0.97;
      p.setXYZ(i, v.x, v.y, v.z);
    }
    hairGeo.computeVertexNormals();
  }
  mesh(hairGeo, M.hair, head, [0, 0.16, -0.03], [1.06, 1.08, 1.0], [-0.22, 0, 0]);
  mesh(new THREE.SphereGeometry(0.47, 48, 32), M.hair, head, [0, 0.08, -0.1], [1.05, 0.97, 0.9]); // back of head
  // Side-burn blocks so the cap meets the ears
  mesh(new THREE.BoxGeometry(0.06, 0.2, 0.18), M.hair, head, [-0.455, 0.1, 0.02], [1, 1, 1], [0, 0, 0.08]);
  mesh(new THREE.BoxGeometry(0.06, 0.2, 0.18), M.hair, head, [0.455, 0.1, 0.02], [1, 1, 1], [0, 0, -0.08]);

  // Ears
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.11, 24, 16), M.skin, head, [s * 0.47, -0.02, -0.01], [0.45, 1, 0.75], [0, s * 0.3, 0]);
  }

  // Eyes: white, iris, pupil and an upper lid that sets the expression.
  const lids = [], irises = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(s * 0.17, 0.02, 0.375);
    head.add(eye);
    mesh(new THREE.SphereGeometry(0.085, 32, 24), M.eye, eye, [0, 0, 0], [1.15, 0.85, 0.7]);
    const iris = new THREE.Group();
    eye.add(iris);
    mesh(new THREE.SphereGeometry(0.048, 24, 16), M.iris, iris, [0, -0.004, 0.05], [1, 1, 0.45]);
    mesh(new THREE.SphereGeometry(0.022, 16, 12), M.pupil, iris, [0, -0.004, 0.068], [1, 1, 0.4]);
    irises.push(iris);
    const lid = mesh(
      new THREE.SphereGeometry(0.094, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      M.skin, eye, [0, 0, 0], [1.16, 0.9, 0.78]
    );
    lids.push(lid);
    // a thin lash line on the lid edge
    mesh(new THREE.TorusGeometry(0.094, 0.008, 6, 32, Math.PI), M.brow, lid, [0, 0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  }

  // Eyebrows: thick, slightly angled bars.
  const brows = [];
  for (const s of [-1, 1]) {
    const b = mesh(new THREE.CapsuleGeometry(0.026, 0.15, 6, 12), M.brow, head,
      [s * 0.175, 0.15, 0.41], [1, 1, 0.7], [0, s * 0.25, Math.PI / 2 + s * 0.12]);
    b.userData.baseY = b.position.y;
    brows.push(b);
  }

  // Nose + mouth
  mesh(new THREE.SphereGeometry(0.05, 24, 16), M.skin, head, [0, -0.09, 0.44], [1.05, 0.85, 0.8]);
  const mouth = mesh(new THREE.TorusGeometry(0.085, 0.011, 8, 28, Math.PI * 0.55), M.lip, head,
    [0, -0.165, 0.395], [1, 0.55, 1], [0.15, 0, Math.PI * 1.225]);

  // ---- Desk + laptop (lid hidden; only its glow shows) -----------
  const laptop = new THREE.Group();
  laptop.position.set(0, 0.71, 1.45);
  root.add(laptop);
  mesh(new THREE.BoxGeometry(1.0, 0.035, 0.66), M.laptop, laptop);
  mesh(new THREE.BoxGeometry(0.86, 0.01, 0.3), M.keys, laptop, [0, 0.02, -0.08]);
  const glow = mesh(new THREE.PlaneGeometry(0.95, 0.6), M.glow, laptop, [0, 0.32, 0.33], [1, 1, 1], [0.25, Math.PI, 0]);
  void forearmL; void forearmR;

  // ---- State ---------------------------------------------------
  let reduced = matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "calm";
  const pointer = { x: 0, y: 0 }, look = { x: 0, y: 0 };
  let scrollMix = 0, visible = false, raf = 0, last = 0, t = 0;
  let introT = reduced ? 1 : 0;
  const introStart = performance.now();
  let nextBlink = 2.5, blinkT = -1;
  let browTarget = 0, browAmt = 0;
  const LID_OPEN = -0.06, LID_SHUT = 1.55;

  const onPointer = (e) => {
    if (reduced) return;
    pointer.x = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1);
    pointer.y = clamp(1 - (e.clientY / innerHeight) * 2, -1, 1);
  };
  const onScroll = () => {
    const hero = container.closest(".hero-section");
    if (hero) scrollMix = clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.clientHeight), 0, 1);
  };
  const onEnter = () => { if (!reduced) browTarget = 1; };
  const onLeave = () => { browTarget = 0; };

  const resize = () => {
    const { width, height } = container.getBoundingClientRect();
    renderer.setSize(Math.max(1, width), Math.max(1, height), false);
    camera.aspect = width / Math.max(1, height);
    camera.fov = camera.aspect < 0.85 ? 19 : 14.5;
    camera.updateProjectionMatrix();
    kick();
  };

  const easeOut = (x) => 1 - Math.pow(1 - x, 3);

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.1);
    last = now;
    t += dt;
    const k = 1 - Math.exp(-7 * dt);

    // Intro: rise from below with the head dipped, then settle.
    if (introT < 1) introT = Math.min(1, (now - introStart) / 1600);
    const ie = easeOut(introT);
    root.position.y = lerp(-0.9, 0, ie);
    neck.rotation.z = lerp(0.18, 0, ie);

    // Camera dolly on scroll
    const cy = lerp(NEAR.y, FAR.y, scrollMix), cz = lerp(NEAR.z, FAR.z, scrollMix);
    camera.position.y = reduced ? cy : lerp(camera.position.y, cy, k);
    camera.position.z = reduced ? cz : lerp(camera.position.z, cz, k);
    camera.lookAt(0, lerp(NEAR.lookY, FAR.lookY, scrollMix), 0);

    // Pointer follow: torso turns a little, head turns more.
    look.x = lerp(look.x, pointer.x, k);
    look.y = lerp(look.y, pointer.y, k);
    spine.rotation.y = look.x * 0.18;
    spine.rotation.x = -look.y * 0.06;
    neck.rotation.y = look.x * 0.35;
    neck.rotation.x = lerp(0.18, 0, ie) - look.y * 0.22 + (reduced ? 0 : Math.sin(t * 1.3) * 0.012);
    for (const ir of irises) { ir.position.x = look.x * 0.018; ir.position.y = look.y * 0.012; }

    // Breathing + typing
    if (!reduced) {
      spine.position.y = 0.55 + Math.sin(t * 1.6) * 0.008;
      handL.position.y = 0.22 + Math.max(0, Math.sin(t * 13)) * 0.03;
      handR.position.y = 0.22 + Math.max(0, Math.sin(t * 11 + 1.7)) * 0.03;
      handL.position.x = -0.26 + Math.sin(t * 2.1) * 0.03;
      handR.position.x = 0.26 + Math.sin(t * 1.7 + 1) * 0.03;
    }

    // Blink
    let lid = LID_OPEN;
    if (!reduced && introT >= 1) {
      nextBlink -= dt;
      if (nextBlink <= 0 && blinkT < 0) blinkT = 0;
      if (blinkT >= 0) {
        blinkT += dt / 0.16;
        lid = lerp(LID_OPEN, LID_SHUT, Math.sin(Math.min(1, blinkT) * Math.PI));
        if (blinkT >= 1) { blinkT = -1; nextBlink = 2.5 + Math.random() * 3; }
      }
    }
    if (introT < 1) lid = lerp(LID_SHUT, LID_OPEN, clamp((introT - 0.6) / 0.4, 0, 1));
    for (const l of lids) l.rotation.x = lid;

    // Eyebrow lift on hover (also opens the eyes a touch)
    browAmt = lerp(browAmt, browTarget, 1 - Math.exp(-9 * dt));
    for (const b of brows) b.position.y = b.userData.baseY + browAmt * 0.035;
    if (blinkT < 0 && introT >= 1) for (const l of lids) l.rotation.x = LID_OPEN - browAmt * 0.12;
    mouth.scale.x = 1 + browAmt * 0.12;

    // Screen glow flickers subtly as if text scrolls by
    const g = 0.75 + (reduced ? 0 : Math.sin(t * 3.1) * 0.06 + Math.sin(t * 7.3) * 0.03);
    M.glow.opacity = 0.35 * ie;
    screenLight.intensity = 2.2 * g * ie;

    renderer.render(scene, camera);
    if (!reduced) raf = requestAnimationFrame(frame);
  }

  function kick() {
    if (!raf && visible && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); });
  io.observe(container);
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  const onMotion = () => {
    reduced = document.documentElement.dataset.motion === "calm" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { pointer.x = pointer.y = 0; introT = 1; }
    cancelAnimationFrame(raf); raf = 0; kick();
  };

  document.addEventListener("pointermove", onPointer, { passive: true });
  addEventListener("scroll", () => { onScroll(); if (reduced) kick(); }, { passive: true });
  document.addEventListener("visibilitychange", kick);
  document.addEventListener("motionchange", onMotion);
  hoverEl?.addEventListener("mouseenter", onEnter);
  hoverEl?.addEventListener("mouseleave", onLeave);

  resize();
  onScroll();
  renderer.compile(scene, camera);
  container.closest(".character-wrap")?.setAttribute("data-state", "ready");
  kick();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect(); ro.disconnect();
    document.removeEventListener("pointermove", onPointer);
    renderer.dispose(); pmrem.dispose();
  };
}
