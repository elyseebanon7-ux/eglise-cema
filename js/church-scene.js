/**
 * Moteur de travelling cinématique photoréaliste 60 FPS — Église CEMA.
 *
 * Chronologie pilotée par le défilement (progress ∈ [0, 1]) :
 *  0.00 -> 0.14 : Devant le temple — Deux agents du Service d'Ordre surveillent l'entrée
 *                 avec le cordon d'accueil doré devant les marches.
 *  0.14 -> 0.30 : Autorisation d'entrer — Les deux agents ouvrent le cordon, font le geste
 *                 d'autorisation vers les portes ouvertes et laissent passer le groupe.
 *  0.30 -> 0.62 : Entrée dans le sanctuaire — Passage des portes, nef baignée de lumière,
 *                 fidèles avançant et s'asseyant dans les bancs en bois verni.
 *  0.62 -> 0.82 : L'assemblée assise face à la chaire sculptée et la croix dorée.
 *  0.82 -> 1.00 : Affichage de la page « Bienvenue à l'église CEMA » dans le sanctuaire.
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

const SCENES = [
  { key: "marche", src: "./assets/cema-1-marche.jpg", focusX: 0.5, focusY: 0.57 },
  { key: "entree", src: "./assets/cema-2-entree.jpg", focusX: 0.5, focusY: 0.50 },
  { key: "chaire", src: "./assets/cema-3-chaire.jpg", focusX: 0.5, focusY: 0.47 },
];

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

    this.images = {};
    this.loadedCount = 0;
    for (const sc of SCENES) {
      const img = new Image();
      img.decoding = "async";
      img.src = sc.src;
      img.onload = () => {
        this.loadedCount += 1;
      };
      this.images[sc.key] = img;
    }

    this.particles = Array.from({ length: 36 }, (_, i) => ({
      x: (i * 0.173) % 1,
      y: (i * 0.271) % 1,
      r: 1.1 + (i % 3) * 0.85,
      speed: 0.011 + (i % 5) * 0.0035,
      phase: i * 1.17,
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

  /**
   * Calcule la boîte exacte de rendu d'une photo en mode cover + la dessine,
   * et retourne { dx, dy, drawW, drawH } afin d'ancrer au pixel près les 2 agents du Service d'Ordre.
   */
  drawPhotoLayer(img, { focusX, focusY, zoom, offsetY = 0, alpha = 1 }) {
    if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.002) return null;
    const { ctx, width: cw, height: ch } = this;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const baseScale = Math.max(cw / iw, ch / ih);
    const scale = baseScale * zoom;
    const drawW = iw * scale;
    const drawH = ih * scale;

    let dx = cw * 0.5 - drawW * focusX;
    let dy = ch * 0.5 - drawH * focusY + offsetY;
    dx = Math.min(0, Math.max(cw - drawW, dx));
    dy = Math.min(0, Math.max(ch - drawH, dy));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
    return { dx, dy, drawW, drawH };
  }

  /**
   * Dessine les 2 agents du Service d'Ordre / Protocole devant les grandes portes du temple :
   * - Positionnés symétriquement sur les pavés devant les marches (u = 0.405 et u = 0.595, v = 0.745)
   * - Cordon de velours bordeaux & or tendu entre 2 potelets dorés à p < 0.12
   * - À partir de p = 0.12 -> 0.25 : les 2 agents ouvrent le passage, décrochent le cordon
   *   et font un geste respectueux de la main vers l'intérieur pour autoriser le groupe à entrer.
   */
  drawServiceOrdreOverlay(ctx, rect, p, alpha) {
    if (!rect || alpha <= 0.02) return;
    const { dx, dy, drawW, drawH } = rect;
    const toX = (u) => dx + u * drawW;
    const toY = (v) => dy + v * drawH;

    // 0 = contrôle / garde devant le temple, 1 = autorisation donnée & passage grand ouvert !
    const openT = smoothstep(0.11, 0.23, p);

    const leftU = lerp(0.422, 0.398, openT);
    const rightU = lerp(0.578, 0.602, openT);
    const groundV = 0.742;
    const figH = drawH * 0.148;

    const lx = toX(leftU);
    const rx = toX(rightU);
    const gy = toY(groundV);

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Potelets dorés & cordon de velours bordeaux devant les marches
    const postLeftX = toX(lerp(0.448, 0.425, openT));
    const postRightX = toX(lerp(0.552, 0.575, openT));
    const postH = figH * 0.54;
    const postTopY = gy - postH;

    for (const px of [postLeftX, postRightX]) {
      // Ombre du potelet
      ctx.fillStyle = "rgba(15, 23, 42, 0.32)";
      ctx.beginPath();
      ctx.ellipse(px - 3, gy + 1, figH * 0.075, figH * 0.022, 0, 0, Math.PI * 2);
      ctx.fill();

      // Base & fût doré
      const metal = ctx.createLinearGradient(px - 4, postTopY, px + 4, postTopY);
      metal.addColorStop(0, "#9A6F1C");
      metal.addColorStop(0.5, "#FDE68A");
      metal.addColorStop(1, "#8A6014");
      ctx.fillStyle = metal;
      ctx.beginPath();
      ctx.ellipse(px, gy, figH * 0.068, figH * 0.02, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(px - Math.max(2, figH * 0.017), postTopY, Math.max(4, figH * 0.034), postH);
      ctx.beginPath();
      ctx.arc(px, postTopY, Math.max(3.5, figH * 0.032), 0, Math.PI * 2);
      ctx.fill();
    }

    // Cordon bordeaux qui se détache au centre et pend proprement sur les côtés quand l'autorisation est donnée
    ctx.strokeStyle = "#7B1E32";
    ctx.lineWidth = Math.max(3, figH * 0.036);
    ctx.lineCap = "round";
    if (openT < 0.45) {
      const sag = figH * (0.14 + openT * 0.22);
      ctx.beginPath();
      ctx.moveTo(postLeftX, postTopY + 4);
      ctx.quadraticCurveTo((postLeftX + postRightX) * 0.5, postTopY + sag, postRightX, postTopY + 4);
      ctx.stroke();
      // Reflet doré sur le velours
      ctx.strokeStyle = "rgba(253, 230, 138, 0.35)";
      ctx.lineWidth = Math.max(1, figH * 0.01);
      ctx.stroke();
    } else {
      // Passage grand ouvert : les deux demi-cordons pendent élégamment le long des potelets
      const drop = smoothstep(0.45, 0.9, openT);
      for (const [px, dir] of [[postLeftX, -1], [postRightX, 1]]) {
        ctx.beginPath();
        ctx.moveTo(px, postTopY + 4);
        ctx.quadraticCurveTo(px + dir * figH * 0.09 * (1 - drop * 0.5), postTopY + postH * 0.5, px + dir * figH * 0.05, gy - postH * 0.16);
        ctx.stroke();
      }
    }

    // 2. Les deux agents du Service d'Ordre (gauche & droite)
    this.drawProtocolOfficer(ctx, lx, gy, figH, { side: -1, openT });
    this.drawProtocolOfficer(ctx, rx, gy, figH, { side: 1, openT });

    // 3. Discret bandeau flottant d'état du Service d'Ordre juste au-dessus du linteau
    const badgeY = toY(0.435);
    const badgeX = toX(0.5);
    const authorized = openT >= 0.42;
    const text = authorized
      ? "SERVICE D'ORDRE · ACCÈS AUTORISÉ — BIENVENUE"
      : "SERVICE D'ORDRE · ACCUEIL & CONTRÔLE DU TEMPLE";
    ctx.font = `700 ${Math.max(10, Math.round(drawH * 0.0145))}px "Segoe UI", system-ui, sans-serif`;
    const tw = ctx.measureText(text).width + 26;
    const bh = Math.max(22, Math.round(drawH * 0.032));

    ctx.fillStyle = authorized ? "rgba(6, 78, 59, 0.86)" : "rgba(14, 26, 51, 0.84)";
    ctx.strokeStyle = authorized ? "#34D399" : "#E4B853";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(badgeX - tw / 2, badgeY - bh / 2, tw, bh, bh / 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#F8FAFC";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, badgeX, badgeY + 0.5);

    ctx.restore();
  }

  /**
   * Agent du Service d'Ordre proportionné à l'échelle de la photo :
   * - Costume bleu nuit ajusté, chemise blanche, cravate bordeaux, écharpe protocole or/bordeaux
   * - Geste réaliste du bras intérieur qui invite respectueusement le groupe à entrer quand openT -> 1.
   */
  drawProtocolOfficer(ctx, x, footY, h, { side, openT }) {
    const headR = h * 0.105;
    const torsoW = h * 0.27;
    const torsoH = h * 0.36;
    const hipY = footY - h * 0.44;
    const shoulderY = hipY - torsoH + h * 0.04;
    const headY = shoulderY - headR * 1.15;

    // Ombre portée cohérente avec la lumière du soleil couchant/levant de la photo
    ctx.fillStyle = "rgba(15, 23, 42, 0.38)";
    ctx.beginPath();
    ctx.ellipse(x - h * 0.06, footY + 1.5, h * 0.18, h * 0.04, -0.06, 0, Math.PI * 2);
    ctx.fill();

    // Pantalon & chaussures cirées
    ctx.fillStyle = "#0F1D3A";
    ctx.fillRect(x - torsoW * 0.38, hipY, torsoW * 0.32, h * 0.42);
    ctx.fillRect(x + torsoW * 0.06, hipY, torsoW * 0.32, h * 0.42);
    ctx.fillStyle = "#090D16";
    ctx.beginPath();
    ctx.ellipse(x - torsoW * 0.22, footY, torsoW * 0.22, h * 0.028, 0, 0, Math.PI * 2);
    ctx.ellipse(x + torsoW * 0.22, footY, torsoW * 0.22, h * 0.028, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bras extérieur (posé dignement le long du corps ou main sur le cordon)
    const outerSide = side; // -1 gauche, +1 droite
    const innerSide = -side; // vers les portes ouvertes
    ctx.strokeStyle = "#13264B";
    ctx.lineWidth = Math.max(3.5, h * 0.068);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + outerSide * torsoW * 0.52, shoulderY + h * 0.03);
    ctx.lineTo(x + outerSide * torsoW * 0.58, hipY + h * 0.06);
    ctx.stroke();
    ctx.fillStyle = "#6F4329";
    ctx.beginPath();
    ctx.arc(x + outerSide * torsoW * 0.58, hipY + h * 0.08, h * 0.032, 0, Math.PI * 2);
    ctx.fill();

    // Bras intérieur (vers les portes) :
    // - Avant autorisation (openT = 0) : légèrement avancé en signe d'accueil/arrêt poli
    // - Autorisation donnée (openT -> 1) : bras ouvert gracieusement vers les portes ouvertes (« Entrez ! »)
    const elbowX = x + innerSide * lerp(torsoW * 0.52, torsoW * 0.82, openT);
    const elbowY = lerp(hipY - h * 0.06, shoulderY + h * 0.14, openT);
    const handX = x + innerSide * lerp(torsoW * 0.42, torsoW * 1.28, openT);
    const handY = lerp(hipY - h * 0.02, shoulderY + h * 0.03, openT);

    ctx.strokeStyle = "#13264B";
    ctx.lineWidth = Math.max(3.5, h * 0.068);
    ctx.beginPath();
    ctx.moveTo(x + innerSide * torsoW * 0.48, shoulderY + h * 0.03);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    // Main ouverte invitant à entrer
    ctx.fillStyle = "#6F4329";
    ctx.beginPath();
    ctx.arc(handX, handY, h * 0.033, 0, Math.PI * 2);
    ctx.fill();

    // Veste de costume bleu marine + lumière latérale dorée réaliste
    const suitGrad = ctx.createLinearGradient(x - torsoW * 0.5, shoulderY, x + torsoW * 0.5, shoulderY);
    suitGrad.addColorStop(0, "#0F1E3C");
    suitGrad.addColorStop(0.55, "#1A3260");
    suitGrad.addColorStop(1, "#2A4578");
    ctx.fillStyle = suitGrad;
    ctx.beginPath();
    ctx.roundRect(x - torsoW * 0.5, shoulderY, torsoW, torsoH, [h * 0.05, h * 0.05, 3, 3]);
    ctx.fill();

    // Chemise blanche + cravate bordeaux
    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.moveTo(x - torsoW * 0.16, shoulderY);
    ctx.lineTo(x + torsoW * 0.16, shoulderY);
    ctx.lineTo(x, shoulderY + torsoH * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#7B1E32";
    ctx.fillRect(x - torsoW * 0.045, shoulderY + 2, torsoW * 0.09, torsoH * 0.36);

    // Écharpe / baudrier officiel Protocole (bordeaux bordé or) + badge doré sur la poitrine
    ctx.strokeStyle = "#E4B853";
    ctx.lineWidth = Math.max(2, h * 0.036);
    ctx.beginPath();
    ctx.moveTo(x + outerSide * torsoW * 0.36, shoulderY + 2);
    ctx.lineTo(x + innerSide * torsoW * 0.34, hipY - 3);
    ctx.stroke();
    ctx.strokeStyle = "#7B1E32";
    ctx.lineWidth = Math.max(1.2, h * 0.02);
    ctx.stroke();

    // Badge d'identification Service d'Ordre
    ctx.fillStyle = "#FDE68A";
    ctx.fillRect(x + innerSide * torsoW * 0.16 - 4, shoulderY + torsoH * 0.28, Math.max(6, h * 0.055), Math.max(4, h * 0.036));

    // Cou & Tête avec léger mouvement accueillant vers le groupe
    ctx.fillStyle = "#6F4329";
    ctx.fillRect(x - headR * 0.38, shoulderY - headR * 0.45, headR * 0.76, headR * 0.55);
    ctx.beginPath();
    ctx.arc(x, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    // Coiffure soignée + oreillette discrète de sécurité
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(x, headY - headR * 0.16, headR * 1.02, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.fillStyle = "#E2E8F0";
    ctx.beginPath();
    ctx.arc(x + outerSide * headR * 0.92, headY + headR * 0.08, Math.max(1.4, headR * 0.16), 0, Math.PI * 2);
    ctx.fill();
  }

  render() {
    const { ctx, width: w, height: h, progress: p } = this;

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0E1A33");
    bg.addColorStop(1, "#1F2937");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const breathe = this.reducedMotion ? 0 : Math.sin(this.time * 0.65) * 0.007;

    // === ACTE 1 (0.00 -> 0.38) : Service d'Ordre devant le temple, autorisation & marche ===
    const alpha1 = 1 - smoothstep(0.27, 0.39, p);
    if (alpha1 > 0.002) {
      const t1 = clamp01(p / 0.39);
      const zoom1 = lerp(1.0, 1.56, smoothstep(0, 1, t1)) + breathe;
      const rect1 = this.drawPhotoLayer(this.images.marche, {
        focusX: 0.5,
        focusY: lerp(0.58, 0.52, t1),
        zoom: zoom1,
        alpha: alpha1,
      });
      this.drawServiceOrdreOverlay(ctx, rect1, p, alpha1);
    }

    // === ACTE 2 (0.27 -> 0.68) : Entrée dans le sanctuaire & fidèles qui s'asseyent ===
    const enterIn = smoothstep(0.27, 0.39, p);
    const enterOut = 1 - smoothstep(0.57, 0.69, p);
    const alpha2 = enterIn * enterOut;
    if (alpha2 > 0.002) {
      const t2 = clamp01((p - 0.27) / 0.42);
      const zoom2 = lerp(1.0, 1.56, smoothstep(0, 1, t2)) + breathe;
      this.drawPhotoLayer(this.images.entree, {
        focusX: 0.5,
        focusY: lerp(0.52, 0.47, t2),
        zoom: zoom2,
        alpha: alpha2,
      });
    }

    // === ACTE 3 & 4 (0.57 -> 1.00) : Assemblée assise & Révélation de la Chaire + Bienvenue CEMA ===
    const alpha3 = smoothstep(0.57, 0.69, p);
    if (alpha3 > 0.002) {
      const t3 = clamp01((p - 0.57) / 0.43);
      const zoom3 = lerp(1.02, 1.15, smoothstep(0, 1, t3)) + breathe * 0.7;
      this.drawPhotoLayer(this.images.chaire, {
        focusX: 0.5,
        focusY: lerp(0.52, 0.45, t3),
        zoom: zoom3,
        alpha: alpha3,
      });
    }

    // Halo doré chaleureux au franchissement des portes ouvertes (0.26 -> 0.39)
    const doorPulse = Math.sin(clamp01((p - 0.26) / 0.14) * Math.PI);
    if (doorPulse > 0.01 && p >= 0.26 && p <= 0.40) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.55);
      glow.addColorStop(0, `rgba(254, 240, 199, ${doorPulse * 0.36})`);
      glow.addColorStop(0.5, `rgba(245, 196, 81, ${doorPulse * 0.14})`);
      glow.addColorStop(1, "rgba(245, 196, 81, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Lumière volumétrique & poussières dorées dans le sanctuaire
    const sanctuaryFactor = smoothstep(0.31, 0.46, p);
    if (sanctuaryFactor > 0.01 && !this.reducedMotion) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i += 1) {
        const sway = Math.sin(this.time * 0.32 + i * 1.4) * 18;
        const rx = w * (0.28 + i * 0.22) + sway;
        const ray = ctx.createLinearGradient(rx - 30, 0, rx + 90, h * 0.9);
        ray.addColorStop(0, `rgba(254, 243, 199, ${0.09 * sanctuaryFactor})`);
        ray.addColorStop(0.55, `rgba(228, 184, 83, ${0.045 * sanctuaryFactor})`);
        ray.addColorStop(1, "rgba(228, 184, 83, 0)");
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(rx - 36, 0);
        ctx.lineTo(rx + 28, 0);
        ctx.lineTo(rx + 150, h);
        ctx.lineTo(rx + 18, h);
        ctx.closePath();
        ctx.fill();
      }
      for (const pt of this.particles) {
        const px = (pt.x + Math.sin(this.time * 0.28 + pt.phase) * 0.02) * w;
        const py = (((pt.y - this.time * pt.speed) % 1) + 1) % 1 * h * 0.88;
        const twinkle = 0.2 + 0.55 * Math.abs(Math.sin(this.time * 1.3 + pt.phase));
        ctx.fillStyle = `rgba(254, 243, 199, ${twinkle * 0.45 * sanctuaryFactor})`;
        ctx.beginPath();
        ctx.arc(px, py, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Vignettage & lisibilité
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, "rgba(10, 18, 36, 0)");
    vig.addColorStop(1, `rgba(8, 14, 28, ${lerp(0.30, 0.52, smoothstep(0.75, 0.92, p))})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    const topShade = ctx.createLinearGradient(0, 0, 0, 130);
    topShade.addColorStop(0, "rgba(8, 15, 32, 0.55)");
    topShade.addColorStop(1, "rgba(8, 15, 32, 0)");
    ctx.fillStyle = topShade;
    ctx.fillRect(0, 0, w, 130);

    const botShade = ctx.createLinearGradient(0, h - 120, 0, h);
    botShade.addColorStop(0, "rgba(8, 15, 32, 0)");
    botShade.addColorStop(1, "rgba(8, 15, 32, 0.68)");
    ctx.fillStyle = botShade;
    ctx.fillRect(0, h - 120, w, 120);
  }
}
