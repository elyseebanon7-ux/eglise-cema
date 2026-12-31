/**
 * Moteur de travelling cinématique photoréaliste 60 FPS — Église CEMA.
 * Combine les 3 photographies haute définition du sanctuaire avec :
 *  - Travelling avant fluide synchronisé au défilement (progress ∈ [0, 1])
 *  - Transition lumineuse dorée au passage des grandes portes ouvertes
 *  - Faisceaux de lumière volumétrique & particules dorées flottantes en 60 FPS
 *  - Recadrage focal intelligent (`cover` sans déformation du 360px mobile au 1920px desktop)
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
   * Dessine une photo en mode `cover` parfaitement centrée sur un point focal (focusX, focusY)
   * avec zoom cinématique progressif et micro-respiration caméra.
   */
  drawPhotoLayer(img, { focusX, focusY, zoom, offsetY = 0, alpha = 1 }) {
    if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.002) return;
    const { ctx, width: cw, height: ch } = this;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const baseScale = Math.max(cw / iw, ch / ih);
    const scale = baseScale * zoom;
    const drawW = iw * scale;
    const drawH = ih * scale;

    // Position centrée sur le point focal, bornée pour ne jamais laisser de bande noire
    let dx = cw * 0.5 - drawW * focusX;
    let dy = ch * 0.5 - drawH * focusY + offsetY;
    dx = Math.min(0, Math.max(cw - drawW, dx));
    dy = Math.min(0, Math.max(ch - drawH, dy));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  }

  render() {
    const { ctx, width: w, height: h, progress: p } = this;

    // Fond de transition chaleureux bleu nuit / or si une image charge encore
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#0E1A33");
    bg.addColorStop(1, "#1F2937");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Micro-respiration caméra quasi imperceptible (rend la photo vivante)
    const breathe = this.reducedMotion ? 0 : Math.sin(this.time * 0.65) * 0.008;

    // === ACTE 1 (0.00 -> 0.36) : Marche extérieure vers les grandes portes ouvertes ===
    const alpha1 = 1 - smoothstep(0.24, 0.36, p);
    if (alpha1 > 0.002) {
      const t1 = clamp01(p / 0.36);
      const zoom1 = lerp(1.0, 1.54, smoothstep(0, 1, t1)) + breathe;
      this.drawPhotoLayer(this.images.marche, {
        focusX: 0.5,
        focusY: lerp(0.58, 0.52, t1),
        zoom: zoom1,
        alpha: alpha1,
      });
    }

    // === ACTE 2 (0.24 -> 0.68) : Passage des portes & fidèles qui s'asseyent dans les bancs ===
    const enterIn = smoothstep(0.24, 0.36, p);
    const enterOut = 1 - smoothstep(0.56, 0.68, p);
    const alpha2 = enterIn * enterOut;
    if (alpha2 > 0.002) {
      const t2 = clamp01((p - 0.24) / 0.44);
      const zoom2 = lerp(1.0, 1.56, smoothstep(0, 1, t2)) + breathe;
      this.drawPhotoLayer(this.images.entree, {
        focusX: 0.5,
        focusY: lerp(0.52, 0.47, t2),
        zoom: zoom2,
        alpha: alpha2,
      });
    }

    // === ACTE 3 & 4 (0.56 -> 1.00) : Assemblée assise & Révélation de la Chaire + Bienvenue CEMA ===
    const alpha3 = smoothstep(0.56, 0.68, p);
    if (alpha3 > 0.002) {
      const t3 = clamp01((p - 0.56) / 0.44);
      const zoom3 = lerp(1.02, 1.15, smoothstep(0, 1, t3)) + breathe * 0.7;
      this.drawPhotoLayer(this.images.chaire, {
        focusX: 0.5,
        focusY: lerp(0.52, 0.45, t3),
        zoom: zoom3,
        alpha: alpha3,
      });
    }

    // === PASSAGE DU SEUIL DES PORTES : halo doré chaleureux très doux (0.25 -> 0.35) ===
    const doorPulse = Math.sin(clamp01((p - 0.23) / 0.14) * Math.PI);
    if (doorPulse > 0.01 && p >= 0.23 && p <= 0.37) {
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

    // === LUMIÈRE VOLUMÉTRIQUE & POUSSIÈRES DORÉES DANS LE SANCTUAIRE (Actes 2, 3, 4) ===
    const sanctuaryFactor = smoothstep(0.28, 0.44, p);
    if (sanctuaryFactor > 0.01 && !this.reducedMotion) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";

      // Faisceaux lumineux doux depuis les hauts vitraux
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

      // Poussières de lumière flottantes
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

    // === VIGNETTAGE CINÉMATIQUE SUBTIL (contraste optimal des textes & profondeur) ===
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.28, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, "rgba(10, 18, 36, 0)");
    vig.addColorStop(1, `rgba(8, 14, 28, ${lerp(0.32, 0.52, smoothstep(0.74, 0.92, p))})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Voile subtil en bas et en haut pour lisibilité de la barre d'étapes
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
