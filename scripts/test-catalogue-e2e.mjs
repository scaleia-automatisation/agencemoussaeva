// Recette navigateur du Bloc 3 : services, tarifs, portfolio, témoignages, outils, médias.
// Usage : BASE=http://localhost:3000 RECETTE_EDITEUR_PWD=… RECETTE_COMMERCIAL_PWD=… node scripts/test-catalogue-e2e.mjs LOGO_PNG FAUX_PNG
import { chromium } from "playwright-core";
const B = process.env.BASE ?? "http://localhost:3000";
const [logo, faux] = process.argv.slice(2);
let fail = 0; const ok = (c, l) => { console.log(`${c ? "✓" : "✗"} ${l}`); if (!c) fail = 1; };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
async function login(ctx, role) {
  const page = await ctx.newPage();
  await page.goto(`${B}/admin/connexion`);
  await page.fill("#email", `recette-${role}@acp-test.dev`);
  await page.fill("#password", process.env[`RECETTE_${role.toUpperCase()}_PWD`]);
  await page.click("button[type=submit]"); await page.waitForURL(`${B}/admin`);
  return page;
}
const status = (scope) => scope.locator("p[role=status][aria-live]").first();
const save = async (scope, name) => { await scope.getByRole("button", { name }).first().click(); await new Promise((r) => setTimeout(r, 1800)); };

const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await login(ctx, "editeur");
const pub = await ctx.newPage();

// ── Tarifs ──
await page.goto(`${B}/admin/services`);
await page.getByRole("link", { name: "Automatisation et intelligence artificielle" }).click();
await page.waitForLoadState("networkidle");
const art = page.locator("article").first();
await art.locator("summary", { hasText: "Ajouter un tarif" }).click();
const add = art.locator("details").last();
await add.locator("select[name=mode]").selectOption("fixe");
await save(add, "Ajouter le tarif");
ok((await add.locator("#f-montant-d").textContent()).includes("montant obligatoire"), "tarif fixe sans montant refusé");
await add.locator("select[name=mode]").selectOption("a_partir_de");
await add.locator("input[name=montant]").fill("150000");
await save(add, "Ajouter le tarif");
await pub.goto(`${B}/services/automatisation-intelligence-artificielle`);
ok(await pub.getByText(/À partir de 150\s000 FCFA/).count() > 0, "tarif « à partir de 150 000 FCFA » visible immédiatement sur la page du service");
await page.reload(); await page.waitForLoadState("networkidle");
await page.locator("article").first().getByRole("button", { name: "Supprimer ce tarif" }).last().click(); await page.waitForTimeout(1800);
await pub.reload();
ok(await pub.getByText(/150\s000/).count() === 0, "tarif supprimé : retour à « Sur devis »");

// ── Service : création désactivée, puis visibilité ──
await page.goto(`${B}/admin/services/nouveau`);
await page.fill("#f-titre", "Service recette"); await page.fill("#f-nav_label", "Service recette");
await page.fill("#f-seo_titre", "Service recette"); await page.fill("#f-seo_description", "Description de recette.");
await page.fill("#f-intro", "Intro."); await page.fill("#f-probleme", "Problème.");
await save(page, "Créer le service");
ok(/\/admin\/services\/[0-9a-f-]{36}$/.test(page.url()), "service créé (désactivé par défaut)");
const res404 = await pub.goto(`${B}/services/service-recette`);
ok(res404.status() === 404, "service désactivé invisible sur le site (404)");
await page.check("input[name=actif]"); await save(page, "Enregistrer la fiche");
const res200 = await pub.goto(`${B}/services/service-recette`);
ok(res200.status() === 200, "service activé : page publique générée à la demande");

// ── Projet ──
await page.goto(`${B}/admin/projets/nouveau`);
await page.fill("#f-nom", "Projet recette"); await page.check("input[name=publie]");
await save(page, "Créer le projet");
ok((await status(page).textContent()).includes("accord"), "projet publié sans accord client refusé");
await page.check("input[name=accord_client]"); await page.check("input[value=ia]");
await page.fill("#f-resultats_verifies", "Résultat vérifié de test");
await save(page, "Créer le projet");
await pub.goto(`${B}/projets`);
ok(await pub.getByText("Projet recette").count() > 0, "projet avec accord publié dans le portfolio, filtres affichés");
ok(await pub.getByRole("button", { name: "IA" }).count() === 1, "filtre par catégorie présent");
await page.check("input[name=confirmer]"); await save(page, "Supprimer définitivement");
await pub.reload();
ok(await pub.getByText("Projet recette").count() === 0, "projet supprimé");

// ── Témoignage ──
await page.goto(`${B}/admin/projets`);
await page.locator("summary", { hasText: "Ajouter un témoignage" }).click();
const t = page.locator("details").last();
await t.locator("#f-auteur").fill("Auteur recette"); await t.locator("#f-citation").fill("Citation de recette.");
await t.locator("input[name=publie]").check();
await save(t, "Ajouter");
ok((await t.locator("p[role=status][aria-live]").textContent()).includes("consentement"), "témoignage publié sans consentement refusé");

// ── Outil + médias ──
await page.goto(`${B}/admin/outils/nouveau`);
await page.fill("#f-nom", "Outil recette"); await page.fill("#f-description", "Description."); await page.fill("#f-usage", "Usage.");
await page.setInputFiles("#f-logo_url", faux); await page.waitForTimeout(2000);
ok((await page.locator("p[role=status]").first().textContent()).includes("Format non accepté") || (await page.locator("p[role=status]").first().textContent()).includes("ne correspond"), "faux PNG refusé par le contrôle serveur");
await page.setInputFiles("#f-logo_url", logo); await page.waitForTimeout(3000);
const logoUrl = await page.locator("input[type=hidden][name=logo_url]").inputValue();
ok(logoUrl.startsWith("https://") && logoUrl.includes("/medias/"), "logo PNG téléversé dans la médiathèque");
await save(page, "Créer l'outil");
await pub.goto(`${B}/outils`);
ok(await pub.locator(`img[src="${logoUrl}"]`).count() === 1, "outil et logo visibles sur la page Nos outils");
await page.goto(`${B}/admin/outils`); await page.getByRole("link", { name: "Outil recette" }).click(); await page.waitForLoadState("networkidle");
await page.check("input[name=confirmer]"); await save(page, "Supprimer définitivement");

// ── Commercial ──
const c2 = await browser.newContext(); const pc = await login(c2, "commercial");
await pc.goto(`${B}/admin/services`); await pc.waitForLoadState("networkidle");
ok(pc.url().includes("refus=1"), "commercial n'accède pas aux services et tarifs");
await page.screenshot({ path: "/tmp/shots/admin-outils.png" });
await browser.close();
process.exit(fail);
