// Tests unitaires du moteur de devis : node --test scripts/test-devis-engine.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { estimer, lireOptions, montantLigne, totaux, fcfa, type PrestationMoteur } from "../src/lib/devis/engine.ts";

const cat: PrestationMoteur[] = [
  { id: "p1", code: "site", nom: "Site vitrine", tarifs: [{ id: "t1", libelle: "Tarif de base", mode: "fixe", montant: 300000, type_frais: "unique", unite: null, remise_max_pct: 10,
    options: [{ code: "blog", libelle: "Blog", montant: 50000, type_frais: "unique" }, { code: "maint", libelle: "Maintenance", montant: 15000, type_frais: "mensuel" }] }] },
  { id: "p2", code: "cm", nom: "Community management", tarifs: [
    { id: "t2", libelle: "Mise en place", mode: "fixe", montant: 100000, type_frais: "installation", unite: null, remise_max_pct: 0, options: [] },
    { id: "t3", libelle: "Publications", mode: "a_partir_de", montant: 10000, type_frais: "mensuel", unite: "publication", remise_max_pct: 0, options: [] }] },
  { id: "p3", code: "ia", nom: "Agent IA", tarifs: [{ id: "t4", libelle: "Tarif de base", mode: "devis", montant: null, type_frais: "unique", unite: null, remise_max_pct: 0, options: [] }] },
  { id: "p4", code: "vide", nom: "Sans tarif", tarifs: [] },
];

test("additionne les prestations et sépare unique / mensuel", () => {
  const e = estimer(cat, [{ code: "site" }, { code: "cm", quantite: 8 }]);
  assert.equal(e.total_unique, 300000 + 100000);
  assert.equal(e.total_mensuel, 80000);
  assert.equal(e.complete, false); // « à partir de » impose une validation
  assert.ok(e.hypotheses.some((h) => h.includes("8 publications")));
  assert.ok(e.hypotheses.some((h) => h.includes("frais mensuels")));
});

test("applique les options choisies, ignore les inconnues", () => {
  const e = estimer(cat, [{ code: "site", options: ["blog", "maint", "inconnue"] }]);
  assert.equal(e.total_unique, 350000);
  assert.equal(e.total_mensuel, 15000);
  assert.equal(e.lignes.length, 3);
  assert.equal(e.complete, true);
});

test("sur devis : jamais chiffré, ajouté à « à confirmer »", () => {
  const e = estimer(cat, [{ code: "ia" }, { code: "vide" }]);
  assert.equal(e.total_unique, 0);
  assert.equal(e.a_confirmer.length, 2);
  assert.equal(e.complete, false);
  assert.ok(e.lignes.every((l) => !l.chiffree));
});

test("remise plafonnée par le tarif", () => {
  assert.equal(estimer(cat, [{ code: "site" }], { site: 50 }).total_unique, 270000); // plafond 10 %
  assert.equal(estimer(cat, [{ code: "cm", quantite: 1 }], { cm: 20 }).total_unique, 100000); // remise non autorisée
});

test("quantités bornées, doublons et codes inconnus ignorés", () => {
  const e = estimer(cat, [{ code: "cm", quantite: -5 }, { code: "cm", quantite: 3 }, { code: "nope" }]);
  assert.equal(e.total_mensuel, 10000);
});

test("utilitaires", () => {
  assert.equal(montantLigne({ quantite: 3, prix_unitaire: 1000, remise_pct: 10 }), 2700);
  assert.deepEqual(totaux([]), { total_unique: 0, total_mensuel: 0 });
  assert.equal(lireOptions([{ libelle: "A", montant: "5000" }, { montant: 3 }, "x"]).length, 1);
  assert.equal(fcfa(1250000), "1 250 000 FCFA");
});
