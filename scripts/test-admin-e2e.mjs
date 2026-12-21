// Recette navigateur de l'administration (comptes recette-*@acp-test.dev créés avec npm run admin:create).
// Usage : BASE=http://localhost:3000 RECETTE_ADMIN_PWD=… RECETTE_COMMERCIAL_PWD=… RECETTE_EDITEUR_PWD=… node scripts/test-admin-e2e.mjs
import { chromium } from "playwright-core";
const B = process.env.BASE ?? "http://localhost:3000";
const pw = (r) => process.env[`RECETTE_${r.toUpperCase()}_PWD`];
let fail = 0; const ok = (c, l) => { console.log(`${c ? "✓" : "✗"} ${l}`); if (!c) fail = 1; };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function login(page, role, pass) {
  await page.goto(`${B}/admin/connexion`);
  await page.fill("#email", `recette-${role}@acp-test.dev`);
  await page.fill("#password", pass);
  await page.click("button[type=submit]");
  await page.waitForLoadState("networkidle");
}

// Admin
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await login(page, "admin", "mauvais-mot-de-passe");
ok(await page.locator("p[role=alert]").textContent().then((t) => t.includes("incorrect")), "mauvais mot de passe : message d'erreur, pas d'accès");
await login(page, "admin", pw("admin"));
ok(page.url() === `${B}/admin`, "connexion admin → tableau de bord");
ok((await page.locator("nav[aria-label=Administration] a").count()) === 15, "admin voit les 15 rubriques");
await page.screenshot({ path: "docs/apercu/admin-dashboard.png", fullPage: true });
await page.goto(`${B}/admin/parametres`);
await page.fill("#f-whatsapp", "22177abc");
await page.getByRole("button", { name: "Enregistrer les coordonnées" }).click();
await page.waitForTimeout(1500);
ok((await page.locator("#f-whatsapp-d").textContent()).includes("chiffres"), "validation serveur : numéro WhatsApp invalide refusé");
await page.fill("#f-whatsapp", "221700000099");
await page.getByRole("button", { name: "Enregistrer les coordonnées" }).click();
await page.getByText("Enregistré.").first().waitFor();
const pub = await ctx.newPage(); await pub.goto(`${B}/`);
ok((await pub.locator('a[href^="https://wa.me/221700000099"]').count()) === 1, "paramètre enregistré → bouton WhatsApp visible immédiatement sur le site");
await page.screenshot({ path: "docs/apercu/admin-parametres.png", fullPage: true });
await page.fill("#f-whatsapp", "");
await page.getByRole("button", { name: "Enregistrer les coordonnées" }).click();
await page.waitForTimeout(1500);
await pub.goto(`${B}/`);
ok((await pub.locator('a[href^="https://wa.me/"]').count()) === 0, "valeur vidée → bouton WhatsApp masqué");
await page.goto(`${B}/admin/utilisateurs`);
ok((await page.locator("table tbody tr").count()) > 0, "journal d'activité affiché");
await page.screenshot({ path: "docs/apercu/admin-utilisateurs.png", fullPage: true });
await page.getByRole("button", { name: "Se déconnecter" }).first().click();
await page.waitForURL(/connexion/);
await page.goto(`${B}/admin`); await page.waitForLoadState("networkidle");
ok(page.url().includes("/admin/connexion"), "après déconnexion, /admin redirige vers la connexion");

// Commercial
const c2 = await browser.newContext(); const pc = await c2.newPage();
await login(pc, "commercial", pw("commercial"));
ok((await pc.locator("nav[aria-label=Administration] a").count()) < 15, "commercial voit un menu restreint");
await pc.goto(`${B}/admin/parametres`); await pc.waitForLoadState("networkidle");
ok(pc.url().includes("refus=1"), "commercial redirigé hors des paramètres");

// Mobile
const m = await browser.newContext({ viewport: { width: 390, height: 844 } }); const pm = await m.newPage();
await login(pm, "editeur", pw("editeur"));
await pm.screenshot({ path: "docs/apercu/admin-mobile.png" });
await browser.close();
process.exit(fail);
