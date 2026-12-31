import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { CEMA_AFFICHES, CEMA_CONFIG, CEMA_MESSAGES, CEMA_MINISTERES, CEMA_PROGRAMMES } from "../js/cema-data.js";
import { creerServeurCema } from "../server.js";

const ROOT = path.resolve(import.meta.dirname, "..");

test("Contenu officiel Église CEMA présent et complet", () => {
  assert.equal(CEMA_CONFIG.welcomeTitle, "Bienvenue à l'église CEMA");
  assert.ok(CEMA_AFFICHES.length >= 4);
  assert.ok(CEMA_PROGRAMMES.length >= 4);
  assert.ok(CEMA_MINISTERES.length >= 6);
  assert.ok(CEMA_MESSAGES.length >= 3);
});

test("Cohérence front-end : tous les IDs DOM existent et zéro script inline", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const app = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");

  assert.ok(html.includes("Bienvenue à l'église CEMA"));

  // Aucun script inline dans index.html
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length, 1);
  assert.match(scripts[0][1], /src="\.\/js\/app\.js"/);
  assert.equal(scripts[0][2].trim(), "");

  // Tous les getElementById utilisés dans app.js existent dans index.html
  const ids = [...app.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map((m) => m[1]);
  assert.ok(ids.length >= 20);
  const manquants = ids.filter((id) => !html.includes(`id="${id}"`));
  assert.deepEqual(manquants, [], `IDs DOM manquants : ${manquants.join(", ")}`);
});

test("Serveur local Église CEMA : sert le site et bloque l'accès aux fichiers hors liste blanche", async () => {
  const server = creerServeurCema(ROOT);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    for (const route of [
      "/",
      "/styles.css",
      "/favicon.svg",
      "/js/app.js",
      "/js/cema-data.js",
      "/js/church-scene.js",
      "/assets/cema-1-marche.jpg",
      "/assets/cema-2-entree.jpg",
      "/assets/cema-3-chaire.jpg",
    ]) {
      const r = await fetch(`${base}${route}`);
      assert.equal(r.status, 200, `Échec HTTP sur ${route}`);
    }
    const html = await (await fetch(`${base}/`)).text();
    assert.ok(html.includes("Bienvenue à l'église CEMA"));

    // Sécurité : fichiers sensibles et path traversal refusés (404)
    for (const interdit of ["/server.js", "/package.json", "/..%2Fpackage.json", "/Lancer-Eglise-CEMA.bat"]) {
      const r = await fetch(`${base}${interdit}`);
      assert.equal(r.status, 404, `Accès non bloqué sur ${interdit}`);
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
