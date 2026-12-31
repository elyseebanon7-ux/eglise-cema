import {
  CEMA_AFFICHES,
  CEMA_CONFIG,
  CEMA_MESSAGES,
  CEMA_MINISTERES,
  CEMA_PROGRAMMES,
} from "./cema-data.js";
import { CemaChurchScene } from "./church-scene.js";

const CLE_PRIERES = "cema.intentions.priere";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ================================================================
   1. INITIALISATION DE LA SCÈNE SCROLLYTELLING « ÉGLISE CEMA »
   ================================================================ */
const canvas = document.getElementById("church-canvas");
const journeyTrack = document.getElementById("entree");
const elStepPill = document.getElementById("scene-step-pill");
const elCaption = document.getElementById("scene-caption");
const elHudTop = document.getElementById("scene-hud-top");
const elWelcomeLayer = document.getElementById("church-welcome-layer");
const elScrollCue = document.getElementById("scroll-cue");
const elBtnAutoplay = document.getElementById("btn-autoplay");
const chapterBtns = [...document.querySelectorAll(".chapter-btn[data-chapter]")];
let autoPlayActive = false;

const scene = new CemaChurchScene(canvas);
const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
scene.setReducedMotion(mqReduced.matches);
mqReduced.addEventListener("change", (e) => scene.setReducedMotion(e.matches));

function getScrollProgress() {
  const rect = journeyTrack.getBoundingClientRect();
  const maxScroll = Math.max(1, journeyTrack.offsetHeight - window.innerHeight);
  const scrolled = -rect.top;
  return Math.max(0, Math.min(1, scrolled / maxScroll));
}

function updateStoryOverlays(p) {
  // Légendes des 5 actes (Service d'Ordre -> Autorisation -> Entrée & Bancs -> Chaire -> Bienvenue CEMA)
  let activeIdx = 0;
  if (p < 0.13) {
    activeIdx = 0;
    elStepPill.textContent = "Étape 1 / 5 · Service d’Ordre devant le temple";
    elCaption.textContent =
      "Deux agents du Service d’Ordre veillent devant les portes du temple pendant que les fidèles avancent.";
  } else if (p < 0.31) {
    activeIdx = 1;
    elStepPill.textContent = "Étape 2 / 5 · Autorisation d’entrer";
    elCaption.textContent =
      "Les deux agents du Service d’Ordre ouvrent le passage et invitent le groupe à entrer dans l’Église CEMA.";
  } else if (p < 0.59) {
    activeIdx = 2;
    elStepPill.textContent = "Étape 3 / 5 · Entrée & installation sur les bancs";
    elCaption.textContent =
      "Dans la lumière des vitraux, les fidèles avancent dans l’allée centrale et s’asseyent dans les rangées.";
  } else if (p < 0.80) {
    activeIdx = 3;
    elStepPill.textContent = "Étape 4 / 5 · L’assemblée assise face à la chaire";
    elCaption.textContent =
      "Toute l’assemblée est recueillie devant la chaire, la Bible ouverte et la croix illuminée.";
  } else {
    activeIdx = 4;
    elStepPill.textContent = "Étape 5 / 5 · Bienvenue à l’église CEMA";
    elCaption.textContent =
      "Vous êtes dans le sanctuaire. Continuez à descendre pour découvrir nos affiches et programmes.";
  }

  chapterBtns.forEach((btn, idx) => btn.classList.toggle("active", idx === activeIdx));

  // Faire apparaître la page « Bienvenue à l'église CEMA » DANS l'église dès p >= 0.78
  const welcomeT = Math.max(0, Math.min(1, (p - 0.77) / 0.14));
  elWelcomeLayer.style.opacity = String(welcomeT);
  elWelcomeLayer.style.transform = `translateY(${(1 - welcomeT) * 24}px) scale(${0.96 + welcomeT * 0.04})`;
  elWelcomeLayer.classList.toggle("visible", welcomeT > 0.55);
  elWelcomeLayer.setAttribute("aria-hidden", String(welcomeT <= 0.55));

  // Atténuer la légende haute lorsque la carte Bienvenue est pleinement affichée
  elHudTop.style.opacity = String(1 - welcomeT * 0.92);
  elScrollCue.style.opacity = p < 0.18 ? "1" : "0";
}

function syncScroll() {
  const p = mqReduced.matches ? 0.95 : getScrollProgress();
  scene.setTargetProgress(p);
  updateStoryOverlays(p);
}

window.addEventListener("scroll", syncScroll, { passive: true });
window.addEventListener("resize", () => {
  scene.resize();
  syncScroll();
});

// Clic sur les 5 étapes pour sauter directement à un moment de la visite
chapterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    stopAutoplay();
    const targetP = Number(btn.dataset.chapter || 0);
    const maxScroll = Math.max(1, journeyTrack.offsetHeight - window.innerHeight);
    window.scrollTo({ top: Math.round(targetP * maxScroll), behavior: "smooth" });
  });
});

function stopAutoplay() {
  if (!autoPlayActive) return;
  autoPlayActive = false;
  elBtnAutoplay.classList.remove("playing");
  elBtnAutoplay.textContent = "▶ Lecture auto";
}

elBtnAutoplay.addEventListener("click", () => {
  if (autoPlayActive) {
    stopAutoplay();
    return;
  }
  const maxScroll = Math.max(1, journeyTrack.offsetHeight - window.innerHeight);
  if (getScrollProgress() >= 0.92) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  autoPlayActive = true;
  elBtnAutoplay.classList.add("playing");
  elBtnAutoplay.textContent = "⏸ Pause";
});

// Arrête proprement la lecture auto si le visiteur reprend la main à la molette ou au toucher
window.addEventListener("wheel", stopAutoplay, { passive: true });
window.addEventListener("touchstart", stopAutoplay, { passive: true });

// Boucle 60 FPS fluide (gère aussi le défilement doux de la Lecture auto)
let lastTs = performance.now();
function animate(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;
  if (autoPlayActive) {
    const maxScroll = Math.max(1, journeyTrack.offsetHeight - window.innerHeight);
    const nextY = window.scrollY + maxScroll * 0.068 * dt;
    if (nextY >= maxScroll * 0.96) {
      window.scrollTo({ top: Math.round(maxScroll * 0.96), behavior: "auto" });
      stopAutoplay();
    } else {
      window.scrollTo({ top: nextY, behavior: "auto" });
    }
    syncScroll();
  }
  scene.step(dt);
  requestAnimationFrame(animate);
}
syncScroll();
requestAnimationFrame(animate);

/* ================================================================
   2. REMPLISSAGE DES CONTENUS ÉGLISE CEMA
   ================================================================ */
document.getElementById("welcome-title").textContent = CEMA_CONFIG.welcomeTitle;
document.getElementById("welcome-slogan").textContent = CEMA_CONFIG.slogan;
document.getElementById("welcome-verse-text").textContent = CEMA_CONFIG.verset.texte;
document.getElementById("welcome-verse-ref").textContent = `— ${CEMA_CONFIG.verset.reference}`;

document.getElementById("contact-adresse").textContent = CEMA_CONFIG.contact.adresse;
document.getElementById("contact-tel").textContent = CEMA_CONFIG.contact.telephone;
document.getElementById("contact-email").textContent = CEMA_CONFIG.contact.email;
document.getElementById("contact-accueil").textContent = CEMA_CONFIG.contact.accueil;
document.getElementById("btn-whatsapp").href =
  `https://wa.me/${encodeURIComponent(CEMA_CONFIG.contact.whatsapp)}?text=${encodeURIComponent("Bonjour Église CEMA, je souhaite obtenir des informations.")}`;

// Menu mobile
const menuBtn = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");
menuBtn.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
mainNav.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("btn-revoir-entree").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ================================================================
   3. COMPTE À REBOURS VERS LE PROCHAIN CULTE DOMINICAL
   ================================================================ */
function getNextSundayService(now = new Date()) {
  const target = new Date(now);
  const diffDays = (CEMA_CONFIG.prochainCulte.jourSemaine - now.getDay() + 7) % 7;
  target.setDate(now.getDate() + diffDays);
  target.setHours(CEMA_CONFIG.prochainCulte.heure, CEMA_CONFIG.prochainCulte.minute, 0, 0);
  if (target <= now) {
    target.setDate(target.getDate() + 7);
  }
  return target;
}

function updateCountdown() {
  const now = new Date();
  const next = getNextSundayService(now);
  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const jours = Math.floor(diffSec / 86400);
  const heures = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const secondes = diffSec % 60;

  const pad = (n) => String(n).padStart(2, "0");
  document.getElementById("cd-jours").textContent = pad(jours);
  document.getElementById("cd-heures").textContent = pad(heures);
  document.getElementById("cd-minutes").textContent = pad(minutes);
  document.getElementById("cd-secondes").textContent = pad(secondes);
}
updateCountdown();
setInterval(updateCountdown, 1000);

/* ================================================================
   4. AFFICHES GRAPHIC POSTERS + FILTRES + MODALE + EXPORT PNG HD
   ================================================================ */
const postersGrid = document.getElementById("posters-grid");
let activeFilter = "toutes";
let activePoster = null;

function buildPosterArtHtml(a) {
  return `
    <div class="poster-art">
      <img class="poster-photo-bg" src="${escapeHtml(a.image || "./assets/cema-3-chaire.jpg")}" alt="" loading="lazy" />
      <div class="poster-photo-tint" aria-hidden="true" style="background: linear-gradient(160deg, ${a.palette.debut}E0 0%, ${a.palette.fin}A8 48%, ${a.palette.debut}EB 100%);"></div>
      <div class="poster-frame" aria-hidden="true"></div>
      <div class="poster-content-top">
        <span class="poster-badge" style="background: ${a.palette.accent}; color: #0E1A33;">${escapeHtml(a.badge)}</span>
        <h3>${escapeHtml(a.titre)}</h3>
        <p class="poster-sub">${escapeHtml(a.sousTitre)}</p>
      </div>
      <div class="poster-meta">
        <strong style="color: ${a.palette.accent};">${escapeHtml(a.date)} · ${escapeHtml(a.horaire)}</strong>
        <span>${escapeHtml(a.lieu)}</span>
        <span style="opacity: 0.84;">ÉGLISE CEMA · ${escapeHtml(a.verset)}</span>
      </div>
    </div>
  `;
}

function renderPosters() {
  const list =
    activeFilter === "toutes"
      ? CEMA_AFFICHES
      : CEMA_AFFICHES.filter((a) => a.categorie === activeFilter);

  postersGrid.innerHTML = list
    .map(
      (a) => `
      <article class="poster-card">
        ${buildPosterArtHtml(a)}
        <div class="poster-footer">
          <button type="button" class="poster-btn-view" data-view-poster="${escapeHtml(a.id)}">Voir en grand</button>
          <button type="button" class="poster-btn-dl" data-dl-poster="${escapeHtml(a.id)}">Télécharger PNG</button>
        </div>
      </article>
    `
    )
    .join("");
}

async function downloadPosterPng(affiche) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1350;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, affiche.palette.debut);
  grad.addColorStop(1, affiche.palette.fin);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  // Intégrer la vraie photographie du sanctuaire en fond d'affiche (recadrée proprement)
  if (affiche.image) {
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = affiche.image;
      });
      const sc = Math.max(1080 / img.naturalWidth, 1350 / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      ctx.drawImage(img, (1080 - dw) / 2, (1350 - dh) / 2, dw, dh);
      const tint = ctx.createLinearGradient(0, 0, 0, 1350);
      tint.addColorStop(0, `${affiche.palette.debut}E0`);
      tint.addColorStop(0.45, `${affiche.palette.fin}9C`);
      tint.addColorStop(1, `${affiche.palette.debut}F0`);
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, 1080, 1350);
    } catch {
      // Garde le dégradé noble si l'image échoue
    }
  }

  // Double cadre doré
  ctx.strokeStyle = affiche.palette.accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 984, 1254);
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, 948, 1218);

  // En-tête Église CEMA + Croix
  ctx.fillStyle = affiche.palette.accent;
  ctx.fillRect(536, 110, 8, 56);
  ctx.fillRect(516, 128, 48, 8);
  ctx.font = "800 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("ÉGLISE CEMA", 540, 212);

  // Badge
  ctx.fillStyle = affiche.palette.accent;
  ctx.beginPath();
  ctx.roundRect(330, 260, 420, 56, 28);
  ctx.fill();
  ctx.fillStyle = "#0E1A33";
  ctx.font = "800 22px 'Segoe UI', sans-serif";
  ctx.fillText(affiche.badge, 540, 296);

  // Titre multi-lignes
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 66px Georgia, serif";
  const words = affiche.titre.split(" ");
  let line = "";
  let y = 430;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 860) {
      ctx.fillText(line, 540, y);
      line = w;
      y += 82;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 540, y);

  // Sous-titre
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = "500 30px 'Segoe UI', sans-serif";
  ctx.fillText(affiche.sousTitre.slice(0, 54), 540, y + 96);

  // Bloc infos date/heure/lieu
  ctx.fillStyle = "rgba(14, 26, 51, 0.45)";
  ctx.beginPath();
  ctx.roundRect(120, 860, 840, 260, 28);
  ctx.fill();
  ctx.strokeStyle = affiche.palette.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = affiche.palette.accent;
  ctx.font = "800 40px 'Segoe UI', sans-serif";
  ctx.fillText(`${affiche.date} · ${affiche.horaire}`, 540, 945);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "600 32px 'Segoe UI', sans-serif";
  ctx.fillText(affiche.lieu, 540, 1015);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = "italic 28px Georgia, serif";
  ctx.fillText(`Parole : ${affiche.verset}`, 540, 1078);

  ctx.fillStyle = affiche.palette.accent;
  ctx.font = "700 24px 'Segoe UI', sans-serif";
  ctx.fillText("Bienvenue à l'église CEMA — Entrée libre et chaleureuse", 540, 1225);

  const link = document.createElement("a");
  link.download = `affiche-cema-${affiche.id}.png`;
  link.href = c.toDataURL("image/png");
  link.click();
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter || "toutes";
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderPosters();
  });
});

const posterModal = document.getElementById("poster-modal");
const pmVisual = document.getElementById("pm-visual");
const pmTitle = document.getElementById("pm-title");
const pmDetails = document.getElementById("pm-details");

function openPosterModal(id) {
  const affiche = CEMA_AFFICHES.find((a) => a.id === id);
  if (!affiche) return;
  activePoster = affiche;
  pmVisual.innerHTML = buildPosterArtHtml(affiche);
  pmTitle.textContent = affiche.titre;
  pmDetails.textContent = affiche.details;
  posterModal.classList.remove("hidden");
}

function closePosterModal() {
  posterModal.classList.add("hidden");
}

postersGrid.addEventListener("click", (e) => {
  const viewBtn = e.target.closest("[data-view-poster]");
  if (viewBtn) {
    openPosterModal(viewBtn.dataset.viewPoster);
    return;
  }
  const dlBtn = e.target.closest("[data-dl-poster]");
  if (dlBtn) {
    const affiche = CEMA_AFFICHES.find((a) => a.id === dlBtn.dataset.dlPoster);
    if (affiche) downloadPosterPng(affiche);
  }
});

document.getElementById("pm-download").addEventListener("click", () => {
  if (activePoster) downloadPosterPng(activePoster);
});
document.getElementById("pm-close").addEventListener("click", closePosterModal);
document.getElementById("pm-backdrop").addEventListener("click", closePosterModal);

/* ================================================================
   5. PROGRAMMES, MINISTÈRES & PRÉDICATIONS
   ================================================================ */
document.getElementById("schedule-grid").innerHTML = CEMA_PROGRAMMES.map(
  (p) => `
    <article class="schedule-card">
      <div class="schedule-top">
        <span class="schedule-day">${escapeHtml(p.jour)}</span>
        <span class="schedule-tag">${escapeHtml(p.tag)}</span>
      </div>
      <div class="schedule-hour">${escapeHtml(p.heure)}</div>
      <h3>${escapeHtml(p.titre)}</h3>
      <p>${escapeHtml(p.description)}</p>
    </article>
  `
).join("");

document.getElementById("ministries-grid").innerHTML = CEMA_MINISTERES.map(
  (m) => `
    <article class="ministry-card">
      <h3>${escapeHtml(m.titre)}</h3>
      <p>${escapeHtml(m.description)}</p>
    </article>
  `
).join("");

const messagesGrid = document.getElementById("messages-grid");
messagesGrid.innerHTML = CEMA_MESSAGES.map(
  (msg) => `
    <article class="message-card">
      <div class="message-meta">${escapeHtml(msg.date)} · ${escapeHtml(msg.verset)}</div>
      <h3>${escapeHtml(msg.titre)}</h3>
      <p>${escapeHtml(msg.resume)}</p>
      <button type="button" class="btn-navy" data-open-msg="${escapeHtml(msg.id)}">Lire les notes</button>
    </article>
  `
).join("");

const messageModal = document.getElementById("message-modal");
messagesGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-open-msg]");
  if (!btn) return;
  const msg = CEMA_MESSAGES.find((m) => m.id === btn.dataset.openMsg);
  if (!msg) return;
  document.getElementById("mm-meta").textContent = `${msg.orateur} · ${msg.verset}`;
  document.getElementById("mm-title").textContent = msg.titre;
  document.getElementById("mm-resume").textContent = msg.resume;
  document.getElementById("mm-points").innerHTML = msg.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("");
  messageModal.classList.remove("hidden");
});

const closeMessageModal = () => messageModal.classList.add("hidden");
document.getElementById("mm-close").addEventListener("click", closeMessageModal);
document.getElementById("mm-backdrop").addEventListener("click", closeMessageModal);

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closePosterModal();
    closeMessageModal();
  }
});

/* ================================================================
   6. FORMULAIRE D'INTENTION DE PRIÈRE (LOCAL & SÉCURISÉ)
   ================================================================ */
const prayerForm = document.getElementById("prayer-form");
const prayerStatus = document.getElementById("prayer-status");
const savedBox = document.getElementById("saved-prayers-box");

function renderSavedPrayers() {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(CLE_PRIERES) || "[]");
  } catch {
    list = [];
  }
  if (!Array.isArray(list) || list.length === 0) {
    savedBox.classList.add("hidden");
    return;
  }
  savedBox.classList.remove("hidden");
  savedBox.innerHTML = `<strong>Vos intentions enregistrées (${list.length}) :</strong><br/>${list
    .slice(0, 3)
    .map((item) => `• ${escapeHtml(item.topic)} — ${escapeHtml(item.date)}`)
    .join("<br/>")}`;
}

prayerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const nom = document.getElementById("prayer-name").value.trim() || "Anonyme";
  const topic = document.getElementById("prayer-topic").value;
  const message = document.getElementById("prayer-message").value.trim();
  if (message.length < 4) {
    prayerStatus.textContent = "Merci d’écrire quelques mots pour votre sujet de prière.";
    return;
  }

  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(CLE_PRIERES) || "[]");
    if (!Array.isArray(list)) list = [];
  } catch {
    list = [];
  }
  list.unshift({
    nom,
    topic,
    message,
    date: new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
  });
  try {
    localStorage.setItem(CLE_PRIERES, JSON.stringify(list.slice(0, 20)));
  } catch {
    // ignore storage full
  }

  prayerForm.reset();
  prayerStatus.textContent = "Merci. Votre intention de prière a bien été enregistrée. L’Église CEMA prie avec vous.";
  renderSavedPrayers();
});

renderPosters();
renderSavedPrayers();
