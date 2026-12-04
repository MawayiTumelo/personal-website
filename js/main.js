import { CONTENT as C } from "./content.js";
import { mountGlobe } from "./globe.js";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const P = C.person;

// ---------- Motion preference (bottom-left "Experience" toggle) ----------
const motionBtn = $("#motion-toggle");
const setMotion = (calm) => {
  document.documentElement.dataset.motion = calm ? "calm" : "full";
  motionBtn.setAttribute("aria-pressed", String(calm));
  motionBtn.querySelector("span").textContent = calm ? "Calm" : "Experience";
  localStorage.setItem("motion", calm ? "calm" : "full");
  document.dispatchEvent(new Event("motionchange"));
};
setMotion(localStorage.getItem("motion") === "calm");
motionBtn.addEventListener("click", () => setMotion(document.documentElement.dataset.motion !== "calm"));

// ---------- Hero ----------
document.title = `${P.firstName} ${P.lastName} | ${P.title || P.role}`;
const last = P.lastName;
$("#hero-name").setAttribute("aria-label", `${P.firstName} ${P.lastName}.`);
$("#hero-name").innerHTML = `
  <span class="name-given" aria-hidden="true"><span class="name-ink">${esc(P.firstName)}</span></span>
  <span class="name-family" aria-hidden="true"><span class="name-ink">${esc(last.slice(0, -1))}</span><span class="name-ink falling-letter">${esc(last.slice(-1))}</span><span class="name-ink">.</span></span>`;
$("#hero-intro").innerHTML = `I'm a <span class="hl-blue">${esc(P.role)}</span>, ${esc(P.intro)}`;
$("#hero-location").textContent = P.location;

const roles = $("#thought-roles");
roles.innerHTML = C.thoughts.map((t, i) =>
  `<span class="thought-option" data-active="${i === 0}">${esc(t.label)}<strong>${esc(t.value)}</strong></span>`).join("");
let ti = 0;
setInterval(() => {
  if (document.documentElement.dataset.motion === "calm") return;
  const opts = roles.children;
  opts[ti].dataset.active = "false";
  ti = (ti + 1) % opts.length;
  opts[ti].dataset.active = "true";
}, 3600);

// Drifting birds in the hero
const flock = $(".motion-flock");
for (let i = 0; i < 5; i++) {
  const b = document.createElement("span");
  b.className = "bird";
  b.style.setProperty("--top", `${10 + Math.random() * 55}%`);
  b.style.setProperty("--dur", `${26 + Math.random() * 22}s`);
  b.style.setProperty("--delay", `${-Math.random() * 40}s`);
  b.style.setProperty("--s", (0.6 + Math.random() * 0.7).toFixed(2));
  b.innerHTML = `<svg viewBox="0 0 24 10"><path d="M0 4 Q6 0 12 6 Q18 0 24 4 Q18 3 12 9 Q6 3 0 4Z"/></svg>`;
  flock.append(b);
}

// 3D avatar (loaded lazily so the page paints first)
const charCanvas = $(".character-canvas");
import("./avatar.js")
  .then(({ mountAvatar }) => mountAvatar(charCanvas, $(".character-hover"), C.avatar))
  .catch((e) => { console.warn("Avatar unavailable", e); $(".character-wrap").dataset.state = "fallback"; });

// ---------- Toolkit globe ----------
const detail = $("#orbit-detail");
const globe = mountGlobe($("#orbit"), C.toolkit, {
  onSelect: (it) => { detail.innerHTML = `<strong>${esc(it.name)}</strong><span>${esc(it.area)}</span>`; detail.hidden = false; },
});
$("#orbit-pause").addEventListener("click", (e) => {
  const p = globe.togglePause();
  e.currentTarget.textContent = p ? "Resume orbit" : "Pause orbit";
});
$("#orbit-list").innerHTML = C.toolkit.map((t, i) => `<li><button type="button" data-i="${i}">${esc(t.name)}</button></li>`).join("");
$("#orbit-list").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) globe.select(+b.dataset.i); });
$("#orbit-list-toggle").addEventListener("click", (e) => {
  const l = $("#orbit-list"); l.hidden = !l.hidden;
  e.currentTarget.textContent = l.hidden ? "Explore technologies as a list" : "Hide the list";
});

// ---------- Projects ----------
const grid = $("#project-grid");
grid.innerHTML = C.projects.map((p) => `
  <article class="project-card" data-cat="${esc(p.category)}">
    <div class="project-shot" style="--h:${p.hue}">
      <div class="shot-bar"><i></i><i></i><i></i></div>
      <div class="shot-body"><b></b><b></b><b></b><span>Project screenshot</span></div>
    </div>
    <div class="project-meta"><span class="kicker">${esc(p.kicker)}</span><span>${esc(p.year)}</span></div>
    <p class="project-status"><span class="status-dot${/progress|development|building/i.test(p.status) ? " wip" : ""}"></span>${esc(p.status)}</p>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.summary)}</p>
    <p class="project-context">${esc(p.context)}</p>
    ${p.tags.length ? `<ul class="tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    <div class="project-actions">
      ${p.live ? `<a class="pill dark" href="${esc(p.live)}" target="_blank" rel="noopener">Live ↗</a>` : ""}
      ${p.repo ? `<a class="pill" href="${esc(p.repo)}" target="_blank" rel="noopener">Code ↗</a>` : ""}
      ${p.caseStudy ? `<a class="pill" href="${esc(p.caseStudy)}">Case Study</a>` : ""}
      ${!p.live && !p.repo ? `<span class="pill soon" aria-label="Links coming soon">Coming soon</span>` : ""}
      <button class="pill ghost quick" type="button">Quick look</button>
    </div>
  </article>`).join("");
const countEl = $("#project-count");
const updateCount = () => {
  const shown = grid.querySelectorAll(".project-card:not([hidden])").length;
  countEl.textContent = `${shown} selected project${shown === 1 ? "" : "s"}${C.archiveCount ? ` · ${C.archiveCount} in the archive` : ""}`;
};
$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  for (const x of $("#filters").children) x.setAttribute("aria-pressed", String(x === b));
  for (const card of grid.children) card.hidden = b.dataset.f !== "all" && card.dataset.cat !== b.dataset.f;
  updateCount();
});
updateCount();
const dialog = $("#quick-look");
grid.addEventListener("click", (e) => {
  const q = e.target.closest(".quick"); if (!q) return;
  const p = C.projects[[...grid.children].indexOf(q.closest(".project-card"))];
  dialog.querySelector(".ql-body").innerHTML = `<span class="kicker">${esc(p.kicker)}</span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><p class="project-context">${esc(p.context)}</p>`;
  dialog.showModal();
});

// ---------- Contribution grid (live from GitHub) ----------
const GH_USER = P.github.replace(/\/+$/, "").split("/").pop();
const ghGrid = $("#gh-grid"), ghMonths = $("#gh-months"), ghStatus = $("#gh-status");
$("#gh-link").href = P.github;

function renderGrid(days) {
  // GitHub lays weeks out as columns, Sunday on top.
  const pad = new Date(days[0].date + "T00:00:00").getDay();
  const cells = Array.from({ length: pad }, () => '<i class="empty"></i>');
  const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
  for (const d of days) {
    const when = fmt.format(new Date(d.date + "T00:00:00"));
    const label = `${d.count || "No"} contribution${d.count === 1 ? "" : "s"} on ${when}`;
    cells.push(`<i data-l="${d.level}" title="${label}"></i>`);
  }
  ghGrid.innerHTML = cells.join("");
  const weeks = Math.ceil(cells.length / 7);
  ghGrid.style.setProperty("--weeks", weeks);
  ghMonths.style.setProperty("--weeks", weeks);
  // Month labels above the first week that starts in each month.
  const labels = [];
  let lastMonth = -1;
  days.forEach((d, i) => {
    const dt = new Date(d.date + "T00:00:00"), col = Math.floor((i + pad) / 7);
    if (dt.getMonth() !== lastMonth && dt.getDate() <= 7) {
      labels.push(`<span style="grid-column:${col + 1}">${dt.toLocaleString("en-GB", { month: "short" })}</span>`);
      lastMonth = dt.getMonth();
    }
  });
  ghMonths.innerHTML = labels.join("");
  const body = ghGrid.closest(".gh-body");
  body.scrollLeft = body.scrollWidth; // show the most recent weeks first on small screens
}

async function loadContributions() {
  ghStatus.textContent = "Updating…";
  try {
    const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(GH_USER)}?y=last`);
    if (!r.ok) throw new Error(r.status);
    const data = await r.json();
    renderGrid(data.contributions);
    $("#gh-count").textContent = (data.total?.lastYear ?? data.contributions.reduce((n, d) => n + d.count, 0)).toLocaleString();
    ghStatus.textContent = `Public GitHub activity for @${GH_USER} · updates may take up to an hour to appear.`;
  } catch (e) {
    console.warn("GitHub activity unavailable", e);
    ghStatus.textContent = "Couldn't load GitHub activity right now. Try refreshing.";
  }
}
$("#gh-refresh").addEventListener("click", loadContributions);
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); loadContributions(); } }, { rootMargin: "400px" })
  .observe($(".github"));

// ---------- Journey ----------
$("#journey-list").innerHTML = C.journey.map((j, i) => `
  <li class="jt-item ${i % 2 ? "left" : "right"}">
    <span class="jt-dot"></span>
    <div class="jt-card">
      <span class="jt-when">${esc(j.when)}</span>
      <h3>${esc(j.title)}</h3>
      <p>${esc(j.text)}</p>
      <ul class="tags">${j.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
    </div>
  </li>`).join("");
const jt = $("#journey-track");
const jProgress = () => {
  const r = jt.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height));
  jt.style.setProperty("--journey-progress", p.toFixed(3));
  jt.querySelectorAll(".jt-item").forEach((li) => {
    li.classList.toggle("is-lit", li.getBoundingClientRect().top < innerHeight * 0.6);
  });
};
addEventListener("scroll", jProgress, { passive: true });
jProgress();

$("#wb-title").textContent = C.workbench.title;
$("#wb-text").textContent = C.workbench.text;
$("#wb-updated").textContent = `Updated ${C.workbench.updated}`;
$("#wb-follow").href = P.github;

// ---------- Certifications / traits ----------
$("#cert-grid").innerHTML = C.certifications.map((c) => {
  const thumb = c.image
    ? `<button type="button" class="cert-open" aria-label="View ${esc(c.name)} document"><img src="${esc(c.image)}" alt="" loading="lazy" /><span>View ↗</span></button>`
    : `<div class="cert-seal" aria-hidden="true"><span>${esc(c.badge || c.issuer.slice(0, 3).toUpperCase())}</span></div>`;
  return `
  <article class="cert-card">
    <div class="cert-thumb">${thumb}</div>
    <span class="kicker">${esc(c.issuer)}</span>
    <h3>${esc(c.name)}</h3>
    <p class="cert-meta"><span class="status-dot${c.state === "progress" ? " wip" : " done"}"></span>${esc(c.status)}${c.date ? ` · ${esc(c.date)}` : ""}</p>
    ${c.link ? `<a class="cert-link" href="${esc(c.link)}" target="_blank" rel="noopener">View document ↗</a>` : ""}
  </article>`;
}).join("");

$("#cert-grid").addEventListener("click", (e) => {
  const b = e.target.closest(".cert-open"); if (!b) return;
  const c = C.certifications[[...$("#cert-grid").children].indexOf(b.closest(".cert-card"))];
  dialog.querySelector(".ql-body").innerHTML =
    `<span class="kicker">${esc(c.issuer)}</span><h3>${esc(c.name)}</h3>
     <img class="ql-doc" src="${esc(c.image)}" alt="${esc(c.name)} document" />
     <p class="ql-note">Personal reference numbers have been removed from this preview.</p>`;
  dialog.classList.add("wide");
  dialog.showModal();
});
dialog.addEventListener("close", () => dialog.classList.remove("wide"));

const ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  team: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.9.3 5 2.6 5 5.8"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  chat: '<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-4-3h-3"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
};
$("#trait-grid").insertAdjacentHTML("afterbegin", C.traits.map((t) => `
  <article class="trait-card">
    <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[t.icon] || ""}</svg>
    <h3>${esc(t.title)}</h3>
    <p>${esc(t.text)}</p>
  </article>`).join(""));

// ---------- Contact ----------
$("#mail-link").href = `mailto:${P.email}`;
$("#copy-email").addEventListener("click", async (e) => {
  try { await navigator.clipboard.writeText(P.email); e.currentTarget.textContent = "Copied ✓"; }
  catch { e.currentTarget.textContent = P.email; }
});
$("#social-mail").href = `mailto:${P.email}`;
$("#social-in").href = P.linkedin;
$("#social-gh").href = P.github;
const form = $("#contact-form"), formStatus = $("#form-status"), sendBtn = form.querySelector(".send");
const setStatus = (msg, kind) => { formStatus.textContent = msg; formStatus.dataset.kind = kind || ""; };
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(form);
  if (f.get("_gotcha")) return; // spam trap filled in: silently ignore
  if (!P.formspreeId) {
    const body = `${f.get("message")}\n\n— ${f.get("name")} (${f.get("email")})`;
    location.href = `mailto:${P.email}?subject=${encodeURIComponent("Portfolio enquiry")}&body=${encodeURIComponent(body)}`;
    return;
  }
  sendBtn.disabled = true;
  sendBtn.textContent = "Sending…";
  setStatus("");
  try {
    f.append("_subject", `Portfolio enquiry from ${f.get("name")}`);
    const r = await fetch(`https://formspree.io/f/${encodeURIComponent(P.formspreeId)}`, {
      method: "POST", body: f, headers: { Accept: "application/json" },
    });
    if (!r.ok) {
      const data = await r.json().catch(() => ({}));
      throw new Error(data.errors?.map((x) => x.message).join(", ") || `Error ${r.status}`);
    }
    form.reset();
    setStatus("Thanks! Your message has been sent. I'll get back to you soon.", "ok");
  } catch (err) {
    console.warn("Form send failed", err);
    setStatus(`Sorry, that didn't go through (${err.message}). You can email me directly at ${P.email}.`, "error");
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send message ↗";
  }
});
$("#footer-name").textContent = `${P.firstName} ${P.lastName}.`;
$("#footer-year").textContent = new Date().getFullYear();
$("#footer-gh").href = P.github;
$("#cv-link").href = P.cvUrl;

// ---------- Reveal on scroll ----------
const ro = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => ro.observe(el));
