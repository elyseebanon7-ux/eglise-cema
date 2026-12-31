import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 4200);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

const FICHIERS_AUTORISES = new Set([
  "index.html",
  "styles.css",
  "favicon.svg",
  "js/app.js",
  "js/cema-data.js",
  "js/church-scene.js",
  "assets/cema-1-marche.jpg",
  "assets/cema-2-entree.jpg",
  "assets/cema-3-chaire.jpg",
]);

export function creerServeurCema(racine = __dirname) {
  return http.createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Méthode non autorisée");
    }

    const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
    let cible = decodeURIComponent(url.pathname).replace(/^\/+/, "");
    if (!cible) cible = "index.html";

    // Liste blanche stricte : impossible d'accéder à server.js, package.json ou hors du dossier
    if (!FICHIERS_AUTORISES.has(cible)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff" });
      return res.end("Ressource introuvable");
    }

    const chemin = path.resolve(racine, cible);
    if (!fs.existsSync(chemin)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Introuvable");
    }

    const ext = path.extname(chemin).toLowerCase();
    const contenu = fs.readFileSync(chemin);
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Content-Length": contenu.length,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'",
      "Cache-Control": "no-store",
    });
    return req.method === "HEAD" ? res.end() : res.end(contenu);
  });
}

const estPointEntree =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (estPointEntree) {
  const server = creerServeurCema();
  server.listen(PORT, HOST, () => {
    console.log(`Site Église CEMA actif sur http://${HOST}:${PORT}`);
  });
}
