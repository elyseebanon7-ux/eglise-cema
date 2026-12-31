/**
 * Scène cinématique 100 % animée en temps réel (Canvas 2D HD 60 FPS) — Église CEMA.
 *
 * Véritable animation continue synchronisée au défilement (ou en lecture automatique) :
 *  0.00 -> 0.16 : Extérieur ensoleillé — Un groupe de fidèles articulés marche le long de l'allée
 *                 pavée bordée de palmiers ondulants vers l'Église CEMA, puis s'arrête poliment
 *                 devant le cordon doré tenu par 2 agents du Service d'Ordre qui surveillent le temple.
 *  0.16 -> 0.36 : Autorisation d'entrer — Les 2 agents du Service d'Ordre décrochent et ouvrent le cordon,
 *                 lèvent le bras en geste d'accueil vers les grandes portes en acajou qui s'ouvrent,
 *                 et tout le groupe reprend sa marche pour entrer réellement dans le temple.
 *  0.36 -> 0.65 : Intérieur du sanctuaire — Passage des portes dans la nef aux vitraux lumineux :
 *                 les fidèles avancent dans l'allée centrale, bifurquent dans les rangées de bancs
 *                 et s'asseyent progressivement (animation fluide debout -> assis).
 *  0.65 -> 0.84 : L'assemblée est assise dans le recueillement — La caméra avance vers l'estrade
 *                 et dévoile en détail la chaire sculptée (Bible ouverte, micro, fleurs, croix dorée).
 *  0.84 -> 1.00 : Dans le sanctuaire illuminé, la page « Bienvenue à l'église CEMA » s'affiche.
 */

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// 14 fidèles réalistes (familles, costumes, robes/pagnes chics, enfants, Bibles)
const GROUPE_FIDELES = [
  { lane: -0.56, startZ: 0.96, waitZ: 0.34, scale: 1.04, suit: "#1B3358", suitDark: "#0F1E36", accent: "#E4B853", skin: "#7A4929", dress: false, wrap: false, bible: true },
  { lane: -0.26, startZ: 0.92, waitZ: 0.30, scale: 0.98, suit: "#8E244D", suitDark: "#5A1430", accent: "#FDE68A", skin: "#6B3E24", dress: true, wrap: true, bible: true },
  { lane: -0.05, startZ: 0.95, waitZ: 0.33, scale: 0.74, suit: "#0F766E", suitDark: "#0B4F4A", accent: "#FEF3C7", skin: "#7A4929", dress: false, wrap: false, bible: false }, // enfant
  { lane: 0.24, startZ: 0.90, waitZ: 0.28, scale: 1.03, suit: "#243B55", suitDark: "#142233", accent: "#F8FAFC", skin: "#8D5524", dress: false, wrap: false, bible: true },
  { lane: 0.52, startZ: 0.94, waitZ: 0.32, scale: 0.97, suit: "#B45309", suitDark: "#78350F", accent: "#FFFBEB", skin: "#6F4226", dress: true, wrap: true, bible: false },

  { lane: -0.44, startZ: 1.12, waitZ: 0.48, scale: 1.00, suit: "#065F46", suitDark: "#043D2D", accent: "#FDE68A", skin: "#5C341D", dress: true, wrap: true, bible: true },
  { lane: -0.14, startZ: 1.09, waitZ: 0.45, scale: 1.05, suit: "#1F2937", suitDark: "#0F172A", accent: "#E4B853", skin: "#7B4B2A", dress: false, wrap: false, bible: true },
  { lane: 0.16, startZ: 1.11, waitZ: 0.47, scale: 0.96, suit: "#6D28D9", suitDark: "#431887", accent: "#FDE68A", skin: "#8D5524", dress: true, wrap: false, bible: true },
  { lane: 0.42, startZ: 1.14, waitZ: 0.50, scale: 0.78, suit: "#1E40AF", suitDark: "#142A73", accent: "#FEF3C7", skin: "#6F4226", dress: true, wrap: false, bible: false }, // enfant

  { lane: -0.34, startZ: 1.28, waitZ: 0.62, scale: 1.01, suit: "#7C2D12", suitDark: "#4C1A0A", accent: "#FDE68A", skin: "#6B3E24", dress: true, wrap: true, bible: true },
  { lane: 0.02, startZ: 1.25, waitZ: 0.59, scale: 1.04, suit: "#0F1D3A", suitDark: "#081022", accent: "#E4B853", skin: "#5C341D", dress: false, wrap: false, bible: true },
  { lane: 0.36, startZ: 1.29, waitZ: 0.63, scale: 0.98, suit: "#0E7490", suitDark: "#08485A", accent: "#FFFBEB", skin: "#8D5524", dress: true, wrap: true, bible: false },
];

// Fidèles qui entrent dans l'allée centrale et s'asseyent dans les 5 rangées de bancs
const PALETTE_TENUES = [
  ["#1B3358", "#0F1E36"], ["#8E244D", "#5A1430"], ["#0F766E", "#0B4F4A"], ["#B45309", "#78350F"],
  ["#1F2937", "#0F172A"], ["#6D28D9", "#431887"], ["#065F46", "#043D2D"], ["#7C2D12", "#4C1A0A"],
  ["#243B55", "#142233"], ["#0E7490", "#08485A"], ["#9D174D", "#640D30"], ["#334155", "#1E293B"],
];
const TEINTS = ["#6B3E24", "#7A4929", "#8D5524", "#5C341D", "#9B6239"];

const FIDELES_SANCTUAIRE = [];
for (let row = 0; row < 5; row += 1) {
  for (const side of [-1, 1]) {
    for (let seat = 0; seat < 4; seat += 1) {
      const idx = row * 8 + (side === -1 ? 0 : 4) + seat;
      const [outfit, outfitDark] = PALETTE_TENUES[idx % PALETTE_TENUES.length];
      // Les rangs avant se remplissent en premier comme dans une vraie église !
      const enterAt = 0.34 + (4 - row) * 0.028 + seat * 0.012;
      FIDELES_SANCTUAIRE.push({
        id: idx,
        row,
        side,
        seat,
        enterAt,
        sitAt: enterAt + 0.095,
        outfit,
        outfitDark,
        skin: TEINTS[idx % TEINTS.length],
        accent: idx % 3 === 0 ? "#E4B853" : "#FEF3C7",
        wrap: idx % 3 === 1,
      });
    }
  }
}

export class CemaChurchScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = 1280;
    this.height = 720;
    this.progress = 0;
    this.targetProgress = 0;
    this.reducedMotion = false;
    this.time = 0;

    this.particles = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 0.173) % 1,
      y: (i * 0.271) % 1,
      r: 1.1 + (i % 3) * 0.85,
      speed: 0.012 + (i % 5) * 0.004,
      phase: i * 1.13,
    }));

    this.resize();
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(320, w);
    this.height = Math.max(460, h);
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setTargetProgress(p) {
    this.targetProgress = clamp01(p);
    if (this.reducedMotion) {
      this.progress = this.targetProgress;
    }
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
  }

  step(dtSec) {
    this.time += dtSec;
    if (this.reducedMotion) {
      this.progress = this.targetProgress;
    } else {
      const factor = 1 - Math.exp(-9.5 * Math.min(dtSec, 0.05));
      this.progress += (this.targetProgress - this.progress) * factor;
    }
    this.render();
  }

  render() {
    const { ctx, width: w, height: h, progress: p } = this;
    ctx.clearRect(0, 0, w, h);

    // Transition fluide extérieur (0.00..0.41) -> intérieur du sanctuaire (0.33..1.00)
    const interiorBlend = smoothstep(0.32, 0.43, p);

    if (interiorBlend < 1) {
      this.drawExteriorScene(ctx, w, h, p, 1 - interiorBlend);
    }

    if (interiorBlend > 0) {
      ctx.save();
      ctx.globalAlpha = interiorBlend;
      this.drawInteriorSanctuary(ctx, w, h, p);
      ctx.restore();
    }

    // Halo doré chaleureux au moment précis où on franchit les grandes portes ouvertes
    const doorFlash = Math.sin(clamp01((p - 0.31) / 0.14) * Math.PI);
    if (doorFlash > 0.01 && p >= 0.31 && p <= 0.45) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.56);
      glow.addColorStop(0, `rgba(254, 243, 199, ${doorFlash * 0.48})`);
      glow.addColorStop(0.5, `rgba(245, 196, 81, ${doorFlash * 0.18})`);
      glow.addColorStop(1, "rgba(245, 196, 81, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  /* ================================================================
     ACTES 1 & 2 : EXTÉRIEUR — SERVICE D'ORDRE, AUTORISATION & MARCHE RÉELLE
     ================================================================ */
  drawExteriorScene(ctx, w, h, p, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // Travelling caméra doux qui s'approche des marches puis traverse les portes ouvertes
    const camZoom = 1 + smoothstep(0.14, 0.42, p) * 0.72;
    const horizonY = h * 0.56;
    const cx = w * 0.5;

    ctx.translate(cx, horizonY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-cx, -horizonY);

    // 1. Ciel doré du dimanche matin
    const sky = ctx.createLinearGradient(0, -h * 0.2, 0, horizonY + 30);
    sky.addColorStop(0, "#1A3766");
    sky.addColorStop(0.38, "#4A7BB8");
    sky.addColorStop(0.76, "#E3BD89");
    sky.addColorStop(1, "#FDECD2");
    ctx.fillStyle = sky;
    ctx.fillRect(-w * 0.5, -h * 0.5, w * 2, horizonY + h * 0.6);

    // Disque solaire chaud & rayons subtils
    const sunX = cx + w * 0.18;
    const sunY = h * 0.17;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, w * 0.4);
    sunGrad.addColorStop(0, "rgba(255, 251, 235, 0.96)");
    sunGrad.addColorStop(0.22, "rgba(253, 224, 152, 0.5)");
    sunGrad.addColorStop(0.6, "rgba(245, 190, 95, 0.14)");
    sunGrad.addColorStop(1, "rgba(245, 190, 95, 0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(-w * 0.3, -h * 0.3, w * 1.6, horizonY + 90);

    // Nuages réalistes qui dérivent lentement
    ctx.fillStyle = "rgba(255, 251, 245, 0.48)";
    const drift = this.reducedMotion ? 0 : (this.time * 7) % (w * 0.4);
    this.drawSoftCloud(ctx, w * 0.14 + drift * 0.25, h * 0.16, 78);
    this.drawSoftCloud(ctx, w * 0.78 - drift * 0.18, h * 0.13, 94);
    this.drawSoftCloud(ctx, w * 0.46 + drift * 0.12, h * 0.1, 62);

    // 2. Pelouse tropicale, haies taillées et allée pavée en pierre chaude
    const lawn = ctx.createLinearGradient(0, horizonY, 0, h * 1.25);
    lawn.addColorStop(0, "#3A6B49");
    lawn.addColorStop(0.45, "#2C563A");
    lawn.addColorStop(1, "#1B3825");
    ctx.fillStyle = lawn;
    ctx.fillRect(-w * 0.5, horizonY, w * 2, h * 1.1);

    const pathTopW = Math.min(w * 0.2, 180);
    const pathBotW = Math.min(w * 0.76, 820);
    const paveGrad = ctx.createLinearGradient(0, horizonY, 0, h * 1.15);
    paveGrad.addColorStop(0, "#EFE5D4");
    paveGrad.addColorStop(0.5, "#DECDB2");
    paveGrad.addColorStop(1, "#C3AE8E");
    ctx.fillStyle = paveGrad;
    ctx.beginPath();
    ctx.moveTo(cx - pathTopW * 0.5, horizonY + 4);
    ctx.lineTo(cx + pathTopW * 0.5, horizonY + 4);
    ctx.lineTo(cx + pathBotW * 0.5, h * 1.2);
    ctx.lineTo(cx - pathBotW * 0.5, h * 1.2);
    ctx.closePath();
    ctx.fill();

    // Bordures en pierre claire + joints de dallage réalistes en perspective
    ctx.strokeStyle = "rgba(130, 102, 70, 0.32)";
    ctx.lineWidth = 1.4;
    for (let i = 1; i <= 11; i += 1) {
      const t = Math.pow(i / 11, 1.55);
      const y = lerp(horizonY + 8, h * 1.1, t);
      const half = lerp(pathTopW * 0.5, pathBotW * 0.5, t);
      ctx.beginPath();
      ctx.moveTo(cx - half, y);
      ctx.lineTo(cx + half, y);
      ctx.stroke();
    }
    // Joints longitudinaux de l'allée
    for (const frac of [-0.65, -0.32, 0, 0.32, 0.65]) {
      ctx.beginPath();
      ctx.moveTo(cx + pathTopW * 0.5 * frac, horizonY + 6);
      ctx.lineTo(cx + pathBotW * 0.5 * frac, h * 1.15);
      ctx.stroke();
    }

    // Haies basses vertes bordant l'allée
    for (const side of [-1, 1]) {
      ctx.fillStyle = "#244C32";
      ctx.beginPath();
      ctx.moveTo(cx + side * pathTopW * 0.53, horizonY + 8);
      ctx.lineTo(cx + side * (pathTopW * 0.53 + 22), horizonY + 8);
      ctx.lineTo(cx + side * (pathBotW * 0.55 + 65), h * 1.15);
      ctx.lineTo(cx + side * pathBotW * 0.51, h * 1.15);
      ctx.closePath();
      ctx.fill();
    }

    // Palmiers royaux qui ondulent doucement dans la brise du matin
    const palmSpecs = [
      { x: cx - w * 0.37, y: horizonY + 20, s: Math.min(w, h) * 0.24, phase: 0.2 },
      { x: cx - w * 0.24, y: horizonY + 8, s: Math.min(w, h) * 0.18, phase: 1.4 },
      { x: cx + w * 0.24, y: horizonY + 8, s: Math.min(w, h) * 0.18, phase: 2.6 },
      { x: cx + w * 0.37, y: horizonY + 20, s: Math.min(w, h) * 0.24, phase: 3.8 },
    ];
    for (const ps of palmSpecs) {
      this.drawAnimatedPalm(ctx, ps.x, ps.y, ps.s, ps.phase);
    }

    // 3. FAÇADE ARCHITECTURALE MONUMENTALE DE L'ÉGLISE CEMA (pierre crème & bois acajou)
    const chW = Math.min(w * 0.46, 420);
    const chH = Math.min(h * 0.37, 265);
    const chX = cx - chW * 0.5;
    const chY = horizonY - chH + 8;

    // Ailes latérales architecturales
    ctx.fillStyle = "#EAE0CF";
    ctx.fillRect(chX - chW * 0.24, chY + chH * 0.24, chW * 1.48, chH * 0.76);
    ctx.fillStyle = "#D4C6B0";
    ctx.fillRect(chX + chW * 1.04, chY + chH * 0.24, chW * 0.2, chH * 0.76);

    // Ombre du bâtiment sur le parvis
    ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
    ctx.beginPath();
    ctx.ellipse(cx, horizonY + 8, chW * 0.74, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corps central pierre calcaire avec relief solaire (chaud à gauche, ombré à droite)
    const stoneGrad = ctx.createLinearGradient(chX, chY, chX + chW, chY);
    stoneGrad.addColorStop(0, "#FCF8F0");
    stoneGrad.addColorStop(0.68, "#F2E9DA");
    stoneGrad.addColorStop(1, "#D8CAB4");
    ctx.fillStyle = stoneGrad;
    ctx.fillRect(chX, chY, chW, chH);

    // Assises de pierre subtiles
    ctx.strokeStyle = "rgba(148, 128, 102, 0.2)";
    ctx.lineWidth = 1;
    for (let r = 1; r < 8; r += 1) {
      const sy = chY + (chH / 8) * r;
      ctx.beginPath();
      ctx.moveTo(chX, sy);
      ctx.lineTo(chX + chW, sy);
      ctx.stroke();
    }

    // Pilastres verticaux monumentaux encadrant le portail
    for (const px of [-0.46, -0.24, 0.24, 0.46]) {
      const xCol = cx + chW * px;
      ctx.fillStyle = "#F7F1E5";
      ctx.fillRect(xCol - 11, chY - 6, 22, chH + 6);
      ctx.fillStyle = "#D4C4AC";
      ctx.fillRect(xCol + 5, chY - 6, 6, chH + 6);
    }

    // Corniche supérieure + Croix dorée élancée rayonnante au sommet
    ctx.fillStyle = "#E7DAC5";
    ctx.fillRect(chX - 10, chY - 12, chW + 20, 14);
    const crossBaseY = chY - 12;
    const crossH = Math.min(54, chH * 0.23);
    ctx.save();
    ctx.shadowColor = "rgba(251, 191, 36, 0.65)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#EAB308";
    ctx.fillRect(cx - 3.5, crossBaseY - crossH, 7, crossH);
    ctx.fillRect(cx - crossH * 0.34, crossBaseY - crossH * 0.68, crossH * 0.68, 6.5);
    ctx.restore();

    // Enseigne officielle gravée « ÉGLISE CEMA » sur le fronton
    const signW = chW * 0.56;
    const signH = 30;
    const signY = chY + 14;
    ctx.fillStyle = "#10203E";
    ctx.fillRect(cx - signW * 0.5, signY, signW, signH);
    ctx.strokeStyle = "#E4B853";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(cx - signW * 0.5, signY, signW, signH);
    ctx.fillStyle = "#FFF8E7";
    ctx.font = `800 ${Math.max(12, Math.round(chW * 0.044))}px Georgia, "Times New Roman", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ÉGLISE CEMA", cx, signY + signH * 0.52);

    // Grandes baies vitrées verticales sur les côtés du portail
    for (const wx of [-0.35, 0.35]) {
      const bx = cx + chW * wx;
      const bw = chW * 0.09;
      const bh = chH * 0.56;
      const by = chY + chH * 0.34;
      const vg = ctx.createLinearGradient(bx, by, bx, by + bh);
      vg.addColorStop(0, "#1E3A5F");
      vg.addColorStop(0.55, "#B47D34");
      vg.addColorStop(1, "#FDE68A");
      ctx.fillStyle = vg;
      ctx.fillRect(bx - bw * 0.5, by, bw, bh);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx - bw * 0.5, by, bw, bh);
    }

    // Marches du parvis
    for (let s = 0; s < 3; s += 1) {
      const sw = chW * (0.42 + s * 0.07);
      ctx.fillStyle = s % 2 === 0 ? "#EAE0CE" : "#D7C9B2";
      ctx.fillRect(cx - sw * 0.5, horizonY - 4 + s * 5, sw, 5);
    }

    // === GRANDES PORTES DOUBLES EN ACAJOU QUI S'OUVRENT À L'AUTORISATION ===
    // Autorisation du Service d'Ordre : openT passe de 0 -> 1 entre p = 0.14 et p = 0.25 !
    const authT = smoothstep(0.13, 0.24, p);
    const doorOpenT = smoothstep(0.10, 0.26, p);

    const doorW = chW * 0.28;
    const doorH = chH * 0.52;
    const doorX = cx - doorW * 0.5;
    const doorY = horizonY - doorH + 2;

    // Intérieur lumineux visible à travers le portail (lustres chauds + croix au fond)
    const innerGrad = ctx.createLinearGradient(cx, doorY, cx, horizonY);
    innerGrad.addColorStop(0, "#3D2B1B");
    innerGrad.addColorStop(0.35, "#8E5E2A");
    innerGrad.addColorStop(0.75, "#F6C85F");
    innerGrad.addColorStop(1, "#FEF3C7");
    ctx.fillStyle = innerGrad;
    ctx.fillRect(doorX, doorY, doorW, doorH);
    // Petite silhouette lumineuse de croix au fond du sanctuaire
    ctx.fillStyle = "rgba(255, 248, 220, 0.85)";
    ctx.fillRect(cx - 1.5, doorY + doorH * 0.34, 3, doorH * 0.26);
    ctx.fillRect(cx - 7, doorY + doorH * 0.42, 14, 2.5);

    // Battants en acajou sculpté qui s'ouvrent vers les côtés
    const leafW = doorW * 0.5 * (1 - doorOpenT * 0.84);
    for (const [lx] of [[doorX], [doorX + doorW - leafW]]) {
      ctx.fillStyle = "#5B2C13";
      ctx.fillRect(lx, doorY, leafW, doorH);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(lx + 1, doorY + 1, Math.max(2, leafW - 2), doorH - 2);
    }

    // === DEUX AGENTS DU SERVICE D'ORDRE + CORDON DORÉ DEVANT LES MARCHES ===
    const officerY = horizonY + 18;
    const officerH = Math.min(82, chH * 0.32);
    const leftOffX = cx - doorW * lerp(0.64, 0.88, authT);
    const rightOffX = cx + doorW * lerp(0.64, 0.88, authT);

    // Potelets dorés + cordon bordeaux qui retient le passage AVANT autorisation puis s'ouvre !
    const postLeftX = cx - doorW * lerp(0.42, 0.68, authT);
    const postRightX = cx + doorW * lerp(0.42, 0.68, authT);
    const postH = officerH * 0.52;
    for (const px of [postLeftX, postRightX]) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.3)";
      ctx.beginPath();
      ctx.ellipse(px, officerY + 2, 7, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#D4AF37";
      ctx.fillRect(px - 2, officerY - postH, 4, postH);
      ctx.beginPath();
      ctx.arc(px, officerY - postH, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "#7B1E32";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    if (authT < 0.45) {
      const sag = 10 + authT * 14;
      ctx.beginPath();
      ctx.moveTo(postLeftX, officerY - postH + 4);
      ctx.quadraticCurveTo(cx, officerY - postH + sag, postRightX, officerY - postH + 4);
      ctx.stroke();
    } else {
      // Cordon décroché : pend proprement sur les côtés pour laisser entrer le groupe !
      for (const [px, dir] of [[postLeftX, -1], [postRightX, 1]]) {
        ctx.beginPath();
        ctx.moveTo(px, officerY - postH + 4);
        ctx.quadraticCurveTo(px + dir * 7, officerY - postH * 0.45, px + dir * 4, officerY - 7);
        ctx.stroke();
      }
    }

    // Dessiner les 2 agents du Service d'Ordre en poste (avec geste clair d'autorisation du bras !)
    this.drawServiceOrdreOfficer(ctx, leftOffX, officerY, officerH, { side: -1, authT });
    this.drawServiceOrdreOfficer(ctx, rightOffX, officerY, officerH, { side: 1, authT });

    // Badge discret au-dessus du portail montrant l'état d'autorisation du Service d'Ordre
    const isAuth = authT >= 0.45;
    const badgeLabel = isAuth
      ? "SERVICE D'ORDRE · ACCÈS AUTORISÉ — ENTREZ"
      : "SERVICE D'ORDRE · SURVEILLANCE DU TEMPLE";
    ctx.font = `700 ${Math.max(9.5, Math.round(chW * 0.027))}px "Segoe UI", system-ui, sans-serif`;
    const bwBadge = ctx.measureText(badgeLabel).width + 22;
    const byBadge = doorY - 16;
    ctx.fillStyle = isAuth ? "rgba(6, 78, 59, 0.88)" : "rgba(14, 26, 51, 0.86)";
    ctx.strokeStyle = isAuth ? "#34D399" : "#E4B853";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cx - bwBadge * 0.5, byBadge - 11, bwBadge, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeLabel, cx, byBadge + 0.5);

    // === 4. LE GROUPE DE FIDÈLES QUI MARCHE RÉELLEMENT VERS LE TEMPLE PUIS ENTRE ! ===
    // Phase A (p = 0.00 -> 0.14) : les fidèles marchent depuis le bas de l'allée jusqu'au cordon du Service d'Ordre (waitZ)
    // Phase B (p = 0.18 -> 0.37) : dès que les 2 agents autorisent et ouvrent le cordon, ils reprennent leur marche
    //                              et passent entre les deux agents pour ENTRER dans le temple (z -> 0) !
    const approachT = smoothstep(0.0, 0.14, p);
    const enterAfterAuthT = smoothstep(0.18, 0.38, p);

    const renderedPeople = GROUPE_FIDELES.map((m, idx) => {
      // Profondeur z ∈ [0, 1.3] : 1 = premier plan proche caméra, 0 = franchit les portes !
      const zBeforeAuth = lerp(m.startZ, m.waitZ, approachT);
      const z = lerp(zBeforeAuth, -0.18 + (idx % 4) * 0.03, enterAfterAuthT);
      // En mouvement si approachT ou enterAfterAuthT est actif (et ralenti poli pendant l'attente devant le cordon)
      const isMoving = p < 0.14 || p > 0.18;
      const distWalked = (m.startZ - z) * 28;
      const stride = this.reducedMotion
        ? 0
        : isMoving
          ? Math.sin(distWalked + idx * 1.45 + this.time * 2.8)
          : Math.sin(this.time * 1.2 + idx) * 0.08;
      return { ...m, idx, z, stride };
    })
      .filter((m) => m.z > 0.01 && m.z < 1.15)
      .sort((a, b) => a.z - b.z); // Painter's algorithm : les plus lointains d'abord

    for (const m of renderedPeople) {
      const depth = clamp01(m.z);
      const footY = lerp(horizonY + 8, h * 1.03, Math.pow(depth, 1.32));
      const halfPath = lerp(doorW * 0.36, pathBotW * 0.43, Math.pow(depth, 1.32));
      // Convergent vers le passage ouvert entre les 2 agents du Service d'Ordre
      const x = cx + m.lane * halfPath * (0.22 + 0.78 * depth);
      const figH = lerp(34, Math.min(168, h * 0.24), Math.pow(depth, 1.18)) * m.scale;
      const fadeAtDoor = smoothstep(0.01, 0.11, m.z);

      ctx.save();
      ctx.globalAlpha = alpha * fadeAtDoor;
      this.drawRealisticWalker(ctx, x, footY, figH, m.stride, m);
      ctx.restore();
    }

    ctx.restore();
  }

  drawSoftCloud(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.45, 0, Math.PI * 2);
    ctx.arc(x + r * 0.4, y - r * 0.12, r * 0.38, 0, Math.PI * 2);
    ctx.arc(x - r * 0.38, y + r * 0.05, r * 0.32, 0, Math.PI * 2);
    ctx.arc(x + r * 0.76, y + r * 0.05, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  drawAnimatedPalm(ctx, x, baseY, size, phase) {
    const sway = this.reducedMotion ? 0 : Math.sin(this.time * 1.2 + phase) * 5;
    const topX = x + sway;
    const topY = baseY - size * 0.92;

    // Tronc galbé
    ctx.strokeStyle = "#5C4028";
    ctx.lineWidth = Math.max(4, size * 0.075);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - size * 0.5, topX, topY);
    ctx.stroke();

    // Couronne de palmes tropicales
    const angles = [-2.6, -2.1, -1.5, -0.9, -0.4, 0.2, 0.7];
    for (let i = 0; i < angles.length; i += 1) {
      const a = angles[i] + sway * 0.008;
      const len = size * (0.48 + (i % 2) * 0.1);
      const ex = topX + Math.cos(a) * len;
      const ey = topY + Math.sin(a) * len * 0.65 + 14;
      ctx.strokeStyle = i % 2 === 0 ? "#1D5E38" : "#2D7A4B";
      ctx.lineWidth = Math.max(2.6, size * 0.045);
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo((topX + ex) * 0.5, Math.min(topY, ey) - 10, ex, ey);
      ctx.stroke();
    }
  }

  drawServiceOrdreOfficer(ctx, x, footY, h, { side, authT }) {
    const headR = h * 0.108;
    const torsoW = h * 0.28;
    const torsoH = h * 0.36;
    const hipY = footY - h * 0.44;
    const shoulderY = hipY - torsoH + h * 0.03;
    const headY = shoulderY - headR * 1.12;
    const inner = -side; // direction des portes

    // Ombre au sol
    ctx.fillStyle = "rgba(15, 23, 42, 0.34)";
    ctx.beginPath();
    ctx.ellipse(x - 3, footY + 1, h * 0.19, h * 0.04, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jambes & chaussures noires
    ctx.fillStyle = "#0F1D3A";
    ctx.fillRect(x - torsoW * 0.38, hipY, torsoW * 0.32, h * 0.42);
    ctx.fillRect(x + torsoW * 0.06, hipY, torsoW * 0.32, h * 0.42);
    ctx.fillStyle = "#090D16";
    ctx.beginPath();
    ctx.ellipse(x - torsoW * 0.22, footY, torsoW * 0.22, h * 0.03, 0, 0, Math.PI * 2);
    ctx.ellipse(x + torsoW * 0.22, footY, torsoW * 0.22, h * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bras extérieur le long du corps
    ctx.strokeStyle = "#162B54";
    ctx.lineWidth = Math.max(3, h * 0.068);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + side * torsoW * 0.5, shoulderY + 3);
    ctx.lineTo(x + side * torsoW * 0.56, hipY + 4);
    ctx.stroke();

    // Bras intérieur : contrôle poli (authT = 0) -> geste ample d'invitation vers la porte (authT = 1) !
    const elbowX = x + inner * lerp(torsoW * 0.5, torsoW * 0.88, authT);
    const elbowY = lerp(hipY - h * 0.05, shoulderY + h * 0.12, authT);
    const handX = x + inner * lerp(torsoW * 0.38, torsoW * 1.42, authT);
    const handY = lerp(hipY - h * 0.02, shoulderY + h * 0.01, authT);

    ctx.beginPath();
    ctx.moveTo(x + inner * torsoW * 0.46, shoulderY + 3);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.fillStyle = "#6F4329";
    ctx.beginPath();
    ctx.arc(handX, handY, h * 0.034, 0, Math.PI * 2);
    ctx.fill();

    // Veste bleu marine + chemise blanche + cravate bordeaux + écharpe protocole or
    ctx.fillStyle = "#13264B";
    ctx.beginPath();
    ctx.roundRect(x - torsoW * 0.5, shoulderY, torsoW, torsoH, [5, 5, 2, 2]);
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(x - torsoW * 0.16, shoulderY);
    ctx.lineTo(x + torsoW * 0.16, shoulderY);
    ctx.lineTo(x, shoulderY + torsoH * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#7B1E32";
    ctx.fillRect(x - torsoW * 0.045, shoulderY + 2, torsoW * 0.09, torsoH * 0.35);

    // Écharpe dorée/bordeaux Protocole
    ctx.strokeStyle = "#E4B853";
    ctx.lineWidth = Math.max(2, h * 0.038);
    ctx.beginPath();
    ctx.moveTo(x + side * torsoW * 0.38, shoulderY + 2);
    ctx.lineTo(x + inner * torsoW * 0.34, hipY - 3);
    ctx.stroke();

    // Tête + coiffure + oreillette
    ctx.fillStyle = "#6F4329";
    ctx.beginPath();
    ctx.arc(x, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(x, headY - headR * 0.15, headR * 1.02, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.arc(x + side * headR * 0.9, headY + 1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Personne articulée réaliste en marche (vue de dos / trois-quarts) :
   * cuisses + genoux + pieds qui se lèvent en alternance, hanches qui ondulent,
   * bras balancés, vêtement ombré par la lumière solaire et Bible en main.
   */
  drawRealisticWalker(ctx, x, footY, figH, stride, m) {
    const headR = figH * 0.098;
    const bounce = Math.abs(stride) * figH * 0.024;
    const y = footY - bounce;
    const hipY = y - figH * 0.44;
    const shoulderY = y - figH * 0.74;
    const torsoW = figH * 0.25;

    // Ombre réaliste portée vers la gauche (cohérente avec le soleil à droite)
    ctx.fillStyle = "rgba(15, 23, 42, 0.26)";
    ctx.beginPath();
    ctx.ellipse(x - figH * 0.05, footY + 1, figH * 0.17, figH * 0.038, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jambes articulées (pas gauche / droit avec genou qui avance et pied qui décolle)
    const leftLift = Math.max(0, stride) * figH * 0.065;
    const rightLift = Math.max(0, -stride) * figH * 0.065;
    const leftFootY = footY - leftLift;
    const rightFootY = footY - rightLift;
    const leftKneeX = x - torsoW * 0.24 - stride * figH * 0.025;
    const rightKneeX = x + torsoW * 0.24 + stride * figH * 0.025;
    const kneeY = hipY + figH * 0.22;

    ctx.strokeStyle = m.dress ? m.skin : "#141D2E";
    ctx.lineWidth = Math.max(2.4, figH * 0.062);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x - torsoW * 0.24, hipY);
    ctx.lineTo(leftKneeX, kneeY - leftLift * 0.4);
    ctx.lineTo(x - torsoW * 0.24 - stride * figH * 0.015, leftFootY);
    ctx.moveTo(x + torsoW * 0.24, hipY);
    ctx.lineTo(rightKneeX, kneeY - rightLift * 0.4);
    ctx.lineTo(x + torsoW * 0.24 + stride * figH * 0.015, rightFootY);
    ctx.stroke();

    // Chaussures
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.ellipse(x - torsoW * 0.24, leftFootY, figH * 0.044, figH * 0.022, 0, 0, Math.PI * 2);
    ctx.ellipse(x + torsoW * 0.24, rightFootY, figH * 0.044, figH * 0.022, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bras qui balancent en opposition des jambes
    const armSwing = -stride * figH * 0.055;
    ctx.strokeStyle = m.suitDark;
    ctx.lineWidth = Math.max(2.2, figH * 0.056);
    ctx.beginPath();
    ctx.moveTo(x - torsoW * 0.5, shoulderY + figH * 0.03);
    ctx.lineTo(x - torsoW * 0.64, hipY + armSwing);
    ctx.moveTo(x + torsoW * 0.5, shoulderY + figH * 0.03);
    ctx.lineTo(x + torsoW * 0.64, hipY - armSwing);
    ctx.stroke();

    // Mains
    ctx.fillStyle = m.skin;
    ctx.beginPath();
    ctx.arc(x - torsoW * 0.64, hipY + armSwing + 2, figH * 0.028, 0, Math.PI * 2);
    ctx.arc(x + torsoW * 0.64, hipY - armSwing + 2, figH * 0.028, 0, Math.PI * 2);
    ctx.fill();

    // Bible tenue à la main droite
    if (m.bible) {
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(x + torsoW * 0.58, hipY - armSwing - figH * 0.02, figH * 0.072, figH * 0.095);
      ctx.fillStyle = "#E4B853";
      ctx.fillRect(x + torsoW * 0.6, hipY - armSwing, figH * 0.04, 1.5);
    }

    // Tenue ombrée par la lumière du soleil (robe/pagne ou costume)
    const bodyGrad = ctx.createLinearGradient(x - torsoW * 0.6, shoulderY, x + torsoW * 0.6, shoulderY);
    bodyGrad.addColorStop(0, m.suitDark);
    bodyGrad.addColorStop(0.65, m.suit);
    bodyGrad.addColorStop(1, m.suit);
    ctx.fillStyle = bodyGrad;

    if (m.dress) {
      const swayHem = stride * figH * 0.022;
      ctx.beginPath();
      ctx.moveTo(x - torsoW * 0.5, shoulderY);
      ctx.lineTo(x + torsoW * 0.5, shoulderY);
      ctx.lineTo(x + torsoW * 0.72 + swayHem, y - figH * 0.14);
      ctx.lineTo(x - torsoW * 0.72 + swayHem, y - figH * 0.14);
      ctx.closePath();
      ctx.fill();
      // Motif/ceinture dorée élégante
      ctx.fillStyle = m.accent;
      ctx.fillRect(x - torsoW * 0.44, hipY - figH * 0.05, torsoW * 0.88, Math.max(2, figH * 0.025));
    } else {
      ctx.beginPath();
      ctx.roundRect(x - torsoW * 0.52, shoulderY, torsoW * 1.04, figH * 0.34, [6, 6, 3, 3]);
      ctx.fill();
      // Col clair / écharpe
      ctx.fillStyle = m.accent;
      ctx.fillRect(x - torsoW * 0.16, shoulderY, torsoW * 0.32, figH * 0.045);
    }

    // Cou + Tête + Coiffure / Foulard élégant
    const headY = shoulderY - headR * 1.15;
    ctx.fillStyle = m.skin;
    ctx.fillRect(x - headR * 0.36, shoulderY - headR * 0.4, headR * 0.72, headR * 0.5);
    ctx.beginPath();
    ctx.arc(x, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(x, headY - headR * 0.06, headR * 1.03, 0, Math.PI * 2);
    ctx.fill();

    if (m.wrap) {
      ctx.fillStyle = m.accent;
      ctx.beginPath();
      ctx.ellipse(x, headY - headR * 0.32, headR * 1.12, headR * 0.62, 0, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
    }
  }

  /* ================================================================
     ACTES 3, 4 & 5 : INTÉRIEUR — MARCHE DANS L'ALLÉE, ASSISE & LA CHAIRE
     ================================================================ */
  drawInteriorSanctuary(ctx, w, h, p) {
    const walkAisleT = smoothstep(0.38, 0.86, p);
    const pulpitFocus = smoothstep(0.58, 0.88, p);
    const cx = w * 0.5;
    const vpY = lerp(h * 0.43, h * 0.48, walkAisleT);

    const zoom = lerp(1.0, 1.25, walkAisleT);
    ctx.save();
    ctx.translate(cx, vpY);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -vpY);

    // 1. Murs de la nef, plafond boisé voûté & ambiance lumineuse chaleureuse
    const bgWall = ctx.createLinearGradient(0, 0, 0, h);
    bgWall.addColorStop(0, "#101B34");
    bgWall.addColorStop(0.45, "#1E3156");
    bgWall.addColorStop(1, "#2A1B12");
    ctx.fillStyle = bgWall;
    ctx.fillRect(-w * 0.3, -h * 0.3, w * 1.6, h * 1.6);

    const backW = lerp(w * 0.38, w * 0.56, walkAisleT);
    const backH = lerp(h * 0.37, h * 0.49, walkAisleT);
    const backX = cx - backW * 0.5;
    const backY = vpY - backH * 0.58;
    const floorTopY = backY + backH;

    // Mur du chœur bleu nuit & pierre crème centrale
    ctx.fillStyle = "#172747";
    ctx.fillRect(backX, backY, backW, backH);
    const centerPanelW = backW * 0.38;
    const stoneCenter = ctx.createLinearGradient(cx - centerPanelW * 0.5, backY, cx + centerPanelW * 0.5, backY);
    stoneCenter.addColorStop(0, "#DDD2C0");
    stoneCenter.addColorStop(0.5, "#F6EFE3");
    stoneCenter.addColorStop(1, "#D8CAB4");
    ctx.fillStyle = stoneCenter;
    ctx.fillRect(cx - centerPanelW * 0.5, backY, centerPanelW, backH);

    // Sol bois poli + tapis royal bordeaux bordé or
    const floorGrad = ctx.createLinearGradient(0, floorTopY, 0, h * 1.15);
    floorGrad.addColorStop(0, "#4B301E");
    floorGrad.addColorStop(1, "#22140C");
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(backX, floorTopY);
    ctx.lineTo(backX + backW, floorTopY);
    ctx.lineTo(w * 1.35, h * 1.15);
    ctx.lineTo(-w * 0.35, h * 1.15);
    ctx.closePath();
    ctx.fill();

    const aisleTopW = backW * 0.24;
    const aisleBotW = Math.min(w * 0.28, 290);
    ctx.fillStyle = "#6F182C";
    ctx.beginPath();
    ctx.moveTo(cx - aisleTopW * 0.5, floorTopY);
    ctx.lineTo(cx + aisleTopW * 0.5, floorTopY);
    ctx.lineTo(cx + aisleBotW * 0.5, h * 1.15);
    ctx.lineTo(cx - aisleBotW * 0.5, h * 1.15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#E4B853";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - aisleTopW * 0.44, floorTopY);
    ctx.lineTo(cx - aisleBotW * 0.44, h * 1.15);
    ctx.moveTo(cx + aisleTopW * 0.44, floorTopY);
    ctx.lineTo(cx + aisleBotW * 0.44, h * 1.15);
    ctx.stroke();

    // 2. Colonnes pierre crème, arches et grands vitraux lumineux
    for (let i = 0; i < 4; i += 1) {
      const depth = i / 3;
      const archTopY = lerp(backY - 10, -h * 0.14, depth);
      const archLeftX = lerp(backX, -w * 0.06, depth);
      const archRightX = lerp(backX + backW, w * 1.06, depth);
      const archFootY = lerp(floorTopY, h * 1.05, depth);

      ctx.fillStyle = "rgba(241, 232, 217, 0.26)";
      ctx.fillRect(archLeftX - 7, archTopY, 14, archFootY - archTopY);
      ctx.fillRect(archRightX - 7, archTopY, 14, archFootY - archTopY);

      ctx.strokeStyle = "rgba(228, 184, 83, 0.28)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(archLeftX, archTopY + 34);
      ctx.quadraticCurveTo(cx, archTopY - 26, archRightX, archTopY + 34);
      ctx.stroke();

      if (i < 3) {
        const winY = lerp(backY + 22, h * 0.14, depth);
        const winH = lerp(64, 142, depth);
        const winW = lerp(18, 44, depth);
        for (const side of [-1, 1]) {
          const wx = side === -1 ? archLeftX - winW * 0.72 : archRightX + winW * 0.72;
          const vit = ctx.createLinearGradient(wx, winY, wx, winY + winH);
          vit.addColorStop(0, "#FEF3C7");
          vit.addColorStop(0.45, "#F59E0B");
          vit.addColorStop(1, "#2563EB");
          ctx.fillStyle = vit;
          ctx.beginPath();
          ctx.roundRect(wx - winW * 0.5, winY, winW, winH, [winW * 0.5, winW * 0.5, 2, 2]);
          ctx.fill();
        }
      }
    }

    // 3. CHŒUR, DRAPÉS, FLEURS, CROIX DORÉE ET LA CHAIRE EN BOIS SCULPTÉ
    this.drawChoirAndPulpit(ctx, cx, backX, backY, backW, backH, floorTopY, pulpitFocus);

    // 4. FIDÈLES QUI MARCHENT DANS L'ALLÉE PUIS S'ASSEYENT PROGRESSIVEMENT DANS LES BANCS !
    for (let row = 4; row >= 0; row -= 1) {
      const rowDepth = (4 - row) / 4.4;
      const y = lerp(floorTopY + 26, h * 0.94, Math.pow(rowDepth, 1.15));
      if (y > h * 1.14) continue;

      const aisleHalf = lerp(aisleTopW * 0.54, aisleBotW * 0.54, Math.pow(rowDepth, 1.15));
      const benchW = lerp(backW * 0.43, w * 0.45, Math.pow(rowDepth, 1.12));
      const benchH = lerp(18, 44, rowDepth);

      for (const side of [-1, 1]) {
        const bx = side === -1 ? cx - aisleHalf - benchW : cx + aisleHalf;

        // Ombre du banc
        ctx.fillStyle = "rgba(8, 5, 3, 0.4)";
        ctx.fillRect(bx, y + benchH * 0.42, benchW, benchH * 0.52);

        // Fidèles de cette rangée : marche dans l'allée -> glisse vers sa place -> S'ASSOIT !
        const peopleInRow = FIDELES_SANCTUAIRE.filter((f) => f.row === row && f.side === side);
        for (const f of peopleInRow) {
          const arriveT = smoothstep(f.enterAt - 0.08, f.sitAt - 0.01, p);
          const sitT = smoothstep(f.sitAt - 0.02, f.sitAt + 0.11, p);
          if (arriveT <= 0.02) continue;

          const seatFrac = (f.seat + 0.5) / 4;
          const targetX = side === -1 ? cx - aisleHalf - benchW * seatFrac : cx + aisleHalf + benchW * seatFrac;
          // Départ dans l'allée centrale, marche réelle vers sa place puis s'assoit
          const startX = cx + side * aisleHalf * 0.35;
          const px = lerp(startX, targetX, arriveT);
          const figScale = lerp(0.55, 1.2, rowDepth);
          const walkBob =
            !this.reducedMotion && arriveT < 0.96
              ? Math.abs(Math.sin(arriveT * 14 + f.id)) * 4.5 * figScale
              : 0;
          // Descente fluide debout -> assis (28px * scale)
          const standOffset = (1 - sitT) * 28 * figScale;
          const subtleBreath = !this.reducedMotion && sitT > 0.9 ? Math.sin(this.time * 1.4 + f.id) * 0.7 : 0;
          const headY = y - 18 * figScale - standOffset - walkBob + subtleBreath;
          const headR = 8.8 * figScale;

          ctx.save();
          ctx.globalAlpha = Math.min(1, arriveT * 1.4);

          // Torse/dos qui s'abaisse en s'asseyant
          const torsoGrad = ctx.createLinearGradient(px - 14 * figScale, headY, px + 14 * figScale, headY);
          torsoGrad.addColorStop(0, f.outfitDark);
          torsoGrad.addColorStop(0.65, f.outfit);
          torsoGrad.addColorStop(1, f.outfitDark);
          ctx.fillStyle = torsoGrad;
          ctx.beginPath();
          ctx.roundRect(
            px - 13.5 * figScale,
            headY + headR * 0.88,
            27 * figScale,
            (28 + (1 - sitT) * 20) * figScale,
            [9 * figScale, 9 * figScale, 3, 3]
          );
          ctx.fill();

          // Col / écharpe
          ctx.fillStyle = f.accent;
          ctx.fillRect(px - 4 * figScale, headY + headR * 0.88, 8 * figScale, 4 * figScale);

          // Tête + coiffure / foulard
          ctx.fillStyle = f.skin;
          ctx.beginPath();
          ctx.arc(px, headY, headR, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#111827";
          ctx.beginPath();
          ctx.arc(px, headY - headR * 0.06, headR * 1.02, 0, Math.PI * 2);
          ctx.fill();
          if (f.wrap) {
            ctx.fillStyle = f.accent;
            ctx.beginPath();
            ctx.ellipse(px, headY - headR * 0.3, headR * 1.08, headR * 0.56, 0, Math.PI, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Dossier du banc en chêne verni brillant (devant les fidèles assis)
        const wood = ctx.createLinearGradient(bx, y, bx, y + benchH);
        wood.addColorStop(0, "#8B5329");
        wood.addColorStop(0.35, "#65391B");
        wood.addColorStop(1, "#3B1E0D");
        ctx.fillStyle = wood;
        ctx.beginPath();
        ctx.roundRect(bx, y, benchW, benchH * 0.74, 4);
        ctx.fill();
        ctx.fillStyle = "rgba(254, 243, 199, 0.28)";
        ctx.fillRect(bx + 2, y + 1.5, benchW - 4, 2.4);
      }
    }

    // 5. Faisceaux de lumière dorée animés depuis les vitraux + poussières d'or flottantes
    if (!this.reducedMotion) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rayAlpha = 0.08 + pulpitFocus * 0.06;
      for (let r = 0; r < 3; r += 1) {
        const sway = Math.sin(this.time * 0.35 + r * 1.4) * 16;
        const rx = cx + (r - 1) * w * 0.22 + sway;
        const ray = ctx.createLinearGradient(rx - 35, 0, rx + 85, h * 0.88);
        ray.addColorStop(0, `rgba(254, 243, 199, ${rayAlpha * 1.4})`);
        ray.addColorStop(0.55, `rgba(228, 184, 83, ${rayAlpha * 0.55})`);
        ray.addColorStop(1, "rgba(228, 184, 83, 0)");
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(rx - 32, 0);
        ctx.lineTo(rx + 28, 0);
        ctx.lineTo(rx + 135, h);
        ctx.lineTo(rx + 14, h);
        ctx.closePath();
        ctx.fill();
      }
      for (const pt of this.particles) {
        const px = (pt.x + Math.sin(this.time * 0.32 + pt.phase) * 0.022) * w;
        const py = (((pt.y - this.time * pt.speed) % 1) + 1) % 1 * h * 0.88;
        const twinkle = 0.2 + 0.55 * Math.abs(Math.sin(this.time * 1.4 + pt.phase));
        ctx.fillStyle = `rgba(254, 243, 199, ${twinkle * 0.52})`;
        ctx.beginPath();
        ctx.arc(px, py, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  drawChoirAndPulpit(ctx, cx, backX, backY, backW, backH, floorTopY, pulpitFocus) {
    // Halo lumineux doré autour de la croix
    const crossY = backY + backH * 0.30;
    const halo = ctx.createRadialGradient(cx, crossY, 6, cx, crossY, backW * 0.44);
    halo.addColorStop(0, `rgba(254, 243, 199, ${0.46 + pulpitFocus * 0.24})`);
    halo.addColorStop(0.42, `rgba(228, 184, 83, ${0.18 + pulpitFocus * 0.1})`);
    halo.addColorStop(1, "rgba(228, 184, 83, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(backX, backY, backW, backH);

    // Grande croix dorée rétro-éclairée
    const crossH = backH * 0.42;
    const crossW = crossH * 0.58;
    ctx.save();
    ctx.shadowColor = "rgba(251, 191, 36, 0.8)";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#F5C451";
    ctx.fillRect(cx - 5, crossY - crossH * 0.44, 10, crossH);
    ctx.fillRect(cx - crossW * 0.5, crossY - crossH * 0.15, crossW, 9);
    ctx.restore();

    // Drapés bordeaux nobles sur les côtés du chœur
    for (const side of [-1, 1]) {
      const dx = side === -1 ? backX : backX + backW;
      ctx.fillStyle = "#6B182C";
      ctx.beginPath();
      ctx.moveTo(dx, backY);
      ctx.lineTo(dx - side * backW * 0.18, backY);
      ctx.quadraticCurveTo(dx - side * backW * 0.1, backY + backH * 0.34, dx, backY + backH * 0.56);
      ctx.closePath();
      ctx.fill();
    }

    // Estrade en chêne poli à 2 marches
    const stageH = 20;
    const stageY = floorTopY - stageH;
    ctx.fillStyle = "#5D361C";
    ctx.fillRect(backX + 8, stageY, backW - 16, stageH);
    ctx.fillStyle = "#7D4C29";
    ctx.fillRect(backX + 8, stageY, backW - 16, 4);
    ctx.fillStyle = "#3E2210";
    ctx.fillRect(backX, floorTopY - 7, backW, 7);

    // Deux riches bouquets blancs & or
    for (const side of [-1, 1]) {
      const fx = cx + side * backW * 0.27;
      const fy = stageY + 2;
      ctx.fillStyle = "#D6C8B4";
      ctx.fillRect(fx - 6, fy - 12, 12, 12);
      ctx.fillStyle = "#166534";
      ctx.beginPath();
      ctx.arc(fx, fy - 16, 13, Math.PI, Math.PI * 2);
      ctx.fill();
      for (const [ox, oy] of [[-7, -18], [-2, -23], [4, -22], [8, -17], [0, -16], [-5, -13], [5, -13]]) {
        ctx.fillStyle = oy < -21 ? "#FDE68A" : "#FFFDF7";
        ctx.beginPath();
        ctx.arc(fx + ox, fy + oy, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // === LA GRANDE CHAIRE EN BOIS SCULPTÉ ===
    const pW = Math.max(52, backW * 0.17);
    const pH = Math.max(58, backH * 0.32);
    const px = cx - pW * 0.5;
    const py = stageY - pH + 4;

    ctx.fillStyle = "#3B200F";
    ctx.fillRect(px - 7, stageY - 5, pW + 14, 9);

    const pulpGrad = ctx.createLinearGradient(px, py, px + pW, py);
    pulpGrad.addColorStop(0, "#4A2713");
    pulpGrad.addColorStop(0.5, "#824C26");
    pulpGrad.addColorStop(1, "#3F210F");
    ctx.fillStyle = pulpGrad;
    ctx.beginPath();
    ctx.moveTo(px + 4, py + 12);
    ctx.lineTo(px + pW - 4, py + 12);
    ctx.lineTo(px + pW - 8, stageY - 4);
    ctx.lineTo(px + 8, stageY - 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#E4B853";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(px + 10, py + 18, pW - 20, pH - 28);
    ctx.fillStyle = "#F5C451";
    ctx.fillRect(cx - 1.5, py + 24, 3, 14);
    ctx.fillRect(cx - 5, py + 28, 10, 2.5);

    ctx.fillStyle = "#6B3A1D";
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 4, pW + 16, 11, 3);
    ctx.fill();
    ctx.strokeStyle = "#E4B853";
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Bible ouverte aux pages lumineuses
    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.moveTo(cx, py + 5);
    ctx.lineTo(cx - 13, py + 1.5);
    ctx.lineTo(cx - 13, py + 9);
    ctx.lineTo(cx, py + 10.5);
    ctx.lineTo(cx + 13, py + 9);
    ctx.lineTo(cx + 13, py + 1.5);
    ctx.closePath();
    ctx.fill();

    // Micro col-de-cygne
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + pW * 0.28, py + 6);
    ctx.quadraticCurveTo(cx + pW * 0.26, py - 11, cx + pW * 0.08, py - 13);
    ctx.stroke();
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(cx + pW * 0.06, py - 13, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
