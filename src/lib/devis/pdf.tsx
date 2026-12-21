import { Document, Page, Path, Circle, StyleSheet, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { fcfa, montantLigne, type LigneCalculee } from "@/lib/devis/engine";

/** Document PDF d'un devis ACP. Polices standard (Helvetica) : aucun téléchargement de police au rendu. */

export interface DonneesPdf {
  reference: string;
  version: number;
  date: Date;
  estimatif: boolean;
  client: { entreprise: string | null; contact: string; email: string | null; telephone: string | null; ville: string | null; pays: string | null };
  lignes: LigneCalculee[];
  total_unique: number;
  total_mensuel: number;
  hypotheses: string[];
  a_confirmer: string[];
  conditions: string | null;
  validiteJours: number | null;
  acp: { nom: string; nomComplet: string; email: string | null; telephone: string | null; adresse: string | null; legal: string | null };
}

const brique = "#C8381F", nuit = "#080B12", ardoise = "#5C4C45", trait = "#F0DDD2", creme = "#FFF5EF";

const s = StyleSheet.create({
  page: { padding: 44, fontSize: 9.5, fontFamily: "Helvetica", color: nuit, lineHeight: 1.45 },
  entete: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  marque: { flexDirection: "row", alignItems: "flex-end" },
  nom: { fontSize: 20, fontFamily: "Helvetica-Bold", marginLeft: 6, letterSpacing: -0.5 },
  petit: { fontSize: 8.5, color: ardoise },
  titre: { fontSize: 22, fontFamily: "Helvetica-Bold", marginTop: 26, letterSpacing: -0.4 },
  bandeau: { marginTop: 10, padding: 10, backgroundColor: creme, borderLeftWidth: 3, borderLeftColor: brique, fontSize: 9 },
  blocs: { flexDirection: "row", marginTop: 18, gap: 16 },
  bloc: { flex: 1, padding: 12, borderWidth: 1, borderColor: trait, borderRadius: 6 },
  label: { fontSize: 7.5, color: ardoise, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4 },
  gras: { fontFamily: "Helvetica-Bold" },
  table: { marginTop: 20 },
  ligneTete: { flexDirection: "row", borderBottomWidth: 1.2, borderBottomColor: nuit, paddingBottom: 5, fontFamily: "Helvetica-Bold", fontSize: 8.5 },
  ligne: { flexDirection: "row", borderBottomWidth: 0.6, borderBottomColor: trait, paddingVertical: 6 },
  cLib: { flex: 1, paddingRight: 8 },
  cQte: { width: 40, textAlign: "right" },
  cPu: { width: 90, textAlign: "right" },
  cRem: { width: 45, textAlign: "right" },
  cTot: { width: 95, textAlign: "right" },
  totaux: { marginTop: 12, alignSelf: "flex-end", width: 260 },
  totalLigne: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  totalFort: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 7, marginTop: 4, borderTopWidth: 1.2, borderTopColor: nuit, fontFamily: "Helvetica-Bold", fontSize: 11 },
  section: { marginTop: 18 },
  h: { fontSize: 11, fontFamily: "Helvetica-Bold", marginBottom: 5 },
  puce: { flexDirection: "row", marginBottom: 2 },
  pied: { position: "absolute", bottom: 26, left: 44, right: 44, borderTopWidth: 0.6, borderTopColor: trait, paddingTop: 6, fontSize: 7.5, color: ardoise, flexDirection: "row", justifyContent: "space-between" },
});

const frais = { unique: "Unique", installation: "Mise en place", mensuel: "Mensuel" } as const;

function Puces({ items }: { items: string[] }) {
  return <>{items.map((t, i) => <View key={i} style={s.puce}><Text style={{ width: 10, color: brique }}>•</Text><Text style={{ flex: 1 }}>{t}</Text></View>)}</>;
}

function DevisPdf({ d }: { d: DonneesPdf }) {
  const date = d.date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Dakar" });
  const fin = d.validiteJours ? new Date(d.date.getTime() + d.validiteJours * 86400000).toLocaleDateString("fr-FR", { timeZone: "Africa/Dakar" }) : null;
  const chiffre = d.lignes.some((l) => l.chiffree);
  return (
    <Document title={`Devis ${d.reference}`} author={d.acp.nomComplet} creator={d.acp.nom} language="fr">
      <Page size="A4" style={s.page}>
        <View style={s.entete}>
          <View>
            <View style={s.marque}>
              <Svg width={30} height={22} viewBox="0 0 30 22">
                <Path d="M1 20.5 H29" stroke={nuit} strokeWidth={1.4} opacity={0.45} />
                <Path d="M3 20.5 C 12 20.5, 16 14, 22.5 6.5" stroke={nuit} strokeWidth={2} fill="none" />
                <Circle cx={24.5} cy={4.2} r={3} fill="#FF7A45" />
              </Svg>
              <Text style={s.nom}>{d.acp.nom}</Text>
            </View>
            <Text style={[s.petit, { marginTop: 6 }]}>{d.acp.nomComplet}</Text>
            {d.acp.adresse && <Text style={s.petit}>{d.acp.adresse}</Text>}
            {(d.acp.email || d.acp.telephone) && <Text style={s.petit}>{[d.acp.email, d.acp.telephone].filter(Boolean).join("  |  ")}</Text>}
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[s.gras, { fontSize: 12 }]}>{d.reference}</Text>
            <Text style={s.petit}>Version {d.version}</Text>
            <Text style={s.petit}>{date}</Text>
            {fin && <Text style={s.petit}>Valable jusqu'au {fin}</Text>}
          </View>
        </View>

        <Text style={s.titre}>{d.estimatif ? "Proposition estimative" : "Devis"}</Text>
        {d.estimatif && (
          <Text style={s.bandeau}>
            Cette proposition est une estimation indicative établie à partir de vos réponses. Elle ne constitue pas un engagement contractuel : le devis définitif est validé par un conseiller ACP.
          </Text>
        )}

        <View style={s.blocs}>
          <View style={s.bloc}>
            <Text style={s.label}>Client</Text>
            {d.client.entreprise && <Text style={s.gras}>{d.client.entreprise}</Text>}
            <Text>{d.client.contact}</Text>
            {d.client.email && <Text>{d.client.email}</Text>}
            {d.client.telephone && <Text>{d.client.telephone}</Text>}
            {(d.client.ville || d.client.pays) && <Text>{[d.client.ville, d.client.pays].filter(Boolean).join(", ")}</Text>}
          </View>
          <View style={s.bloc}>
            <Text style={s.label}>Récapitulatif</Text>
            <Text>{d.lignes.length} ligne{d.lignes.length > 1 ? "s" : ""}</Text>
            <Text>Mise en place : {chiffre ? fcfa(d.total_unique) : "sur devis"}</Text>
            {d.total_mensuel > 0 && <Text>Mensuel : {fcfa(d.total_mensuel)}</Text>}
            {d.lignes.some((l) => !l.chiffree) && <Text style={{ color: brique }}>{d.lignes.filter((l) => !l.chiffree).length} ligne{d.lignes.filter((l) => !l.chiffree).length > 1 ? "s" : ""} à chiffrer</Text>}
          </View>
        </View>

        <View style={s.table}>
          <View style={s.ligneTete}>
            <Text style={s.cLib}>Prestation</Text><Text style={s.cQte}>Qté</Text><Text style={s.cPu}>Prix unitaire</Text><Text style={s.cRem}>Remise</Text><Text style={s.cTot}>Montant</Text>
          </View>
          {d.lignes.map((l, i) => (
            <View key={i} style={s.ligne} wrap={false}>
              <View style={s.cLib}><Text>{l.libelle}</Text><Text style={s.petit}>{frais[l.type_frais]}{l.minimum ? ", montant minimum" : ""}</Text></View>
              <Text style={s.cQte}>{String(l.quantite)}</Text>
              <Text style={s.cPu}>{l.chiffree ? fcfa(l.prix_unitaire) : "Sur devis"}</Text>
              <Text style={s.cRem}>{l.remise_pct ? `${l.remise_pct} %` : "-"}</Text>
              <Text style={s.cTot}>{l.chiffree ? fcfa(montantLigne(l)) + (l.type_frais === "mensuel" ? " /mois" : "") : "À chiffrer"}</Text>
            </View>
          ))}
        </View>

        {chiffre && (
          <View style={s.totaux}>
            <View style={s.totalFort}><Text>Total mise en place</Text><Text>{fcfa(d.total_unique)}</Text></View>
            {d.total_mensuel > 0 && <View style={s.totalLigne}><Text style={s.gras}>Total mensuel</Text><Text style={s.gras}>{fcfa(d.total_mensuel)} /mois</Text></View>}
            <Text style={s.petit}>Montants en francs CFA (XOF).</Text>
          </View>
        )}

        {d.hypotheses.length > 0 && <View style={s.section}><Text style={s.h}>Hypothèses retenues</Text><Puces items={d.hypotheses} /></View>}
        {d.a_confirmer.length > 0 && <View style={s.section}><Text style={s.h}>Éléments restant à confirmer</Text><Puces items={d.a_confirmer} /></View>}
        {d.conditions && <View style={s.section}><Text style={s.h}>Conditions</Text><Text>{d.conditions}</Text></View>}

        <View style={s.pied} fixed>
          <Text>{d.acp.legal ?? d.acp.nomComplet}</Text>
          <Text render={({ pageNumber, totalPages }) => `${d.reference}  |  page ${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export async function genererPdf(d: DonneesPdf): Promise<Buffer> {
  return renderToBuffer(<DevisPdf d={d} />);
}
