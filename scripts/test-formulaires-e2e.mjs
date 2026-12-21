// Recette navigateur du Bloc 4 : formulaire de contact, configurateur de devis, PDF, administration des devis.
// Usage : BASE=http://localhost:3000 RECETTE_COMMERCIAL_PWD=… node scripts/test-formulaires-e2e.mjs
import { chromium } from "playwright-core";
const B = process.env.BASE ?? "http://localhost:3000";
let fail = 0; const ok = (c, l) => { console.log(`${c ? "✓" : "✗"} ${l}`); if (!c) fail = 1; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
const page = await ctx.newPage();
const errs = []; page.on("pageerror", (e) => errs.push(e.message));
const stamp = Date.now();

// ── Contact ──
await page.goto(`${B}/contact`, { waitUntil: "networkidle" });
await wait(2800);
await page.getByRole("button", { name: "Envoyer le message" }).click();
await page.waitForSelector("text=Certains champs sont à corriger");
ok(await page.locator("#c-email-err").count() === 1 && await page.locator("#c-nom-err").count() === 1, "contact : champs obligatoires signalés et reliés aux champs");
await page.fill("#c-nom", "Recette Contact");
await page.fill("#c-email", `contact-${stamp}@acp-test.dev`);
await page.check("input[name=canal][value=whatsapp]");
await page.selectOption("#c-sujet", "Autre");
await page.fill("#c-message", "Message de recette automatique, à supprimer.");
await page.getByRole("button", { name: "Envoyer le message" }).click();
await page.waitForSelector("#c-telephone-err");
ok(true, "contact : numéro exigé quand on choisit WhatsApp");
await page.fill("#c-telephone", "+221 70 000 00 01");
await page.getByRole("button", { name: "Envoyer le message" }).click();
await page.waitForSelector("text=Message bien reçu", { timeout: 15000 });
ok(true, "contact : message enregistré");

// Champ piège rempli → refus
await page.goto(`${B}/contact`, { waitUntil: "networkidle" });
await page.evaluate(() => { document.querySelector("#site_web_confirmation").value = "http://spam"; });
await wait(2800);
await page.fill("#c-nom", "Robot"); await page.fill("#c-email", "robot@acp-test.dev"); await page.selectOption("#c-sujet", "Autre"); await page.fill("#c-message", "Bonjour je suis un robot");
await page.getByRole("button", { name: "Envoyer le message" }).click();
await page.waitForSelector("text=Envoi refusé");
ok(true, "contact : champ piège rempli, envoi refusé");

// ── Configurateur ──
await page.goto(`${B}/devis`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Continuer" }).click();
ok(await page.locator("#c-entreprise-err").count() === 1, "devis : étape 1 bloquée tant que les champs obligatoires sont vides");
await page.fill("#c-entreprise", "Entreprise Recette");
await page.fill("#c-nom", "Responsable Recette");
await page.fill("#c-email", `devis-${stamp}@acp-test.dev`);
await page.fill("#c-telephone", "+221 70 000 00 02");
await page.fill("#c-ville", "Dakar");
await page.fill("#c-secteur", "Commerce");
await page.selectOption("#c-taille", "2 à 10 personnes");
await page.getByRole("button", { name: "Continuer" }).click();
await page.getByRole("heading", { name: "Vos besoins" }).waitFor();
await page.getByRole("button", { name: "Continuer" }).click();
ok(await page.getByText("Choisissez au moins une prestation").count() > 0, "devis : au moins un besoin exigé");
await page.getByLabel(/E-commerce & Réservation/).check();
await page.getByLabel(/Social Media/).check();
await page.getByRole("button", { name: "Continuer" }).click();
await page.getByRole("heading", { name: "Les précisions" }).waitFor();
ok(await page.getByText("Nombre de produits ou de services").count() === 1 && await page.getByText("Réseaux sociaux concernés").count() === 1, "devis : questions dynamiques selon les prestations choisies");
ok(await page.getByText("Processus à automatiser").count() === 0, "devis : aucune question pour une prestation non choisie");
await page.fill("[name='q.ecommerce-reservation.produits']", "40");
await page.getByLabel("Wave").check();
await page.getByLabel("Instagram").check();
await page.getByRole("button", { name: "Continuer" }).click();
await page.getByRole("heading", { name: "Budget et calendrier" }).waitFor();
await page.selectOption("#c-budget", { index: 2 });
await page.selectOption("#c-delai", "1 à 3 mois");
await page.getByRole("button", { name: "Continuer" }).click();
await page.getByRole("heading", { name: "Votre estimation" }).waitFor();
await page.waitForSelector("text=Calcul en cours", { state: "detached", timeout: 15000 });
ok(await page.getByText("E-commerce & Réservation").count() > 0 && await page.getByText("Sur devis").count() >= 2, "devis : estimation affichée, prestations « sur devis » jamais chiffrées");
await wait(8500); // délai minimal anti-robot
await page.getByRole("button", { name: "Envoyer ma demande" }).click();
await page.waitForSelector("text=/Référence DEV-/", { timeout: 30000 });
const ref = (await page.getByText(/Référence DEV-/).textContent()).replace("Référence ", "").trim();
ok(/^DEV-\d{4}-\d{5}$/.test(ref), `devis : demande enregistrée (${ref})`);
const pdfHref = await page.getByRole("link", { name: "Télécharger le PDF" }).getAttribute("href");
const pdf = await (await fetch(pdfHref)).arrayBuffer();
ok(new TextDecoder().decode(pdf.slice(0, 5)) === "%PDF-" && pdf.byteLength > 2000, `devis : PDF généré (${Math.round(pdf.byteLength / 1024)} ko)`);
ok(errs.length === 0, `aucune erreur JavaScript côté visiteur${errs.length ? " : " + errs.join(" | ") : ""}`);

// ── Administration ──
const admin = await ctx.newPage();
await admin.goto(`${B}/admin/connexion`);
await admin.fill("#email", "recette-commercial@acp-test.dev");
await admin.fill("#password", process.env.RECETTE_COMMERCIAL_PWD);
await admin.click("button[type=submit]"); await admin.waitForURL(`${B}/admin`);
await admin.goto(`${B}/admin/devis`, { waitUntil: "networkidle" });
ok(await admin.getByRole("link", { name: ref }).count() === 1, "admin : la demande apparaît dans le tableau");
ok(await admin.getByText("Entreprise Recette").count() > 0, "admin : entreprise affichée");
await admin.getByRole("link", { name: ref }).click();
await admin.waitForURL(/\/admin\/devis\/[0-9a-f-]{36}/);
await admin.getByRole("heading", { name: `Devis ${ref}` }).waitFor();
ok(await admin.getByText("Wave").count() > 0, "admin : réponses du configurateur consultables");

// Chiffrer la première ligne
const first = admin.locator("section[aria-labelledby=t-lignes] li").first();
await first.locator("input[name=prix_unitaire]").fill("450000");
await first.locator("input[name=remise_pct]").fill("15");
await first.getByRole("button", { name: "Mettre à jour" }).click(); await wait(2000);
ok((await first.textContent()).includes("% maximum") || (await admin.getByText(/Remise limitée/).count()) > 0, "admin : remise refusée au-delà du plafond du tarif (commercial)");
await first.locator("input[name=remise_pct]").fill("0");
await first.getByRole("button", { name: "Mettre à jour" }).click(); await wait(2000);
await admin.reload(); await admin.waitForLoadState("load");
ok(await admin.getByText(/Total mise en place : 450 000 FCFA/).count() === 1, "admin : prix modifié et total recalculé");

// Ajouter une ligne mensuelle
const add = admin.locator("section[aria-labelledby=t-lignes] form").last();
await add.locator("input[name=libelle]").fill("Maintenance mensuelle");
await add.locator("input[name=prix_unitaire]").fill("25000");
await add.locator("select[name=type_frais]").selectOption("mensuel");
await add.getByRole("button", { name: "Ajouter la ligne" }).click(); await wait(2000);
await admin.reload(); await admin.waitForLoadState("load");
ok(await admin.getByText(/Total mensuel : 25 000 FCFA/).count() === 1, "admin : ligne ajoutée, frais mensuels distingués");

// Nouvelle version définitive
const vers = admin.locator("section[aria-labelledby=t-versions]");
await vers.getByLabel(/Devis définitif/).check();
await vers.getByRole("button", { name: "Générer une nouvelle version PDF" }).click(); await wait(5000);
await admin.reload(); await admin.waitForLoadState("load");
ok(await admin.getByText(/Version 2/).count() === 1 && await admin.getByText(/Version 1/).count() === 1, "admin : versions historisées (1 et 2)");
ok(await admin.getByRole("link", { name: "Partager par WhatsApp" }).count() >= 1, "admin : partage WhatsApp disponible");
const v2 = admin.locator("section[aria-labelledby=t-versions] li").first();
await v2.locator("select[name=canal]").selectOption("whatsapp");
await v2.getByRole("button", { name: "Enregistrer l'envoi" }).click(); await wait(2000);
await admin.reload(); await admin.waitForLoadState("load");
ok(await admin.getByText(/Envoyée le/).count() === 1 && await admin.getByText("Envoyé", { exact: true }).count() >= 1, "admin : envoi enregistré, statut passé à « Envoyé »");

console.log(`REF=${ref}`);
await browser.close();
process.exit(fail);
