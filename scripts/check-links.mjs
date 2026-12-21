// Parcourt le site depuis l'accueil et vérifie que chaque lien interne répond 200.
// Usage : BASE=http://localhost:3000 npm run check:links
const base = process.env.BASE ?? "http://localhost:3000";
const seen = new Set(), queue = ["/"], errors = [];
while (queue.length) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  seen.add(path);
  const res = await fetch(base + path);
  if (res.status !== 200) { errors.push(`${res.status} ${path}`); continue; }
  if (!res.headers.get("content-type")?.includes("text/html")) continue;
  const html = await res.text();
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) errors.push(`${path} : ${h1} balises h1`);
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) if (!href.startsWith("/_next") && !seen.has(href)) queue.push(href);
}
for (const extra of ["/sitemap.xml", "/robots.txt", "/llms.txt"]) { const r = await fetch(base + extra); if (r.status !== 200) errors.push(`${r.status} ${extra}`); }
const r404 = await fetch(base + "/page-inexistante"); if (r404.status !== 404) errors.push(`404 attendu, reçu ${r404.status}`);
console.log(`${seen.size} pages parcourues.`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); } else console.log("Aucune erreur : liens internes OK, une seule h1 par page, sitemap/robots/llms.txt OK, 404 OK.");
