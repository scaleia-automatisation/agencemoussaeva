export type Role = "admin" | "commercial" | "editeur";

export interface AdminSection {
  slug: string; // "" = tableau de bord
  label: string;
  roles: Role[];
  bloc?: number; // bloc du plan qui livre la rubrique (absent = disponible)
  contenu?: string[];
}

const ALL: Role[] = ["admin", "commercial", "editeur"];
const VENTE: Role[] = ["admin", "commercial"];
const EDITION: Role[] = ["admin", "editeur"];

export const adminSections: AdminSection[] = [
  { slug: "", label: "Tableau de bord", roles: ALL },
  { slug: "prospects", label: "Prospects / CRM", roles: VENTE, bloc: 6, contenu: ["Vue liste et vue pipeline", "Recherche, filtres, tri, export", "Notes, responsable, historique des interactions", "Déduplication par email et téléphone"] },
  { slug: "devis", label: "Demandes de devis", roles: VENTE, bloc: 4, contenu: ["Tableau des demandes et statuts", "Lignes, quantités, remises, conditions", "Versions et PDF", "Envoi email et partage WhatsApp"] },
  { slug: "audits", label: "Audits", roles: VENTE, bloc: 5, contenu: ["Liste des audits", "Rapport IA modifiable et validation", "PDF et renvoi"] },
  { slug: "rendez-vous", label: "Rendez-vous", roles: VENTE, bloc: 7, contenu: ["Agenda synchronisé Google Calendar", "Disponibilités, annulations, rappels"] },
  { slug: "tunnel", label: "Tunnel de conversion", roles: ALL, bloc: 8, contenu: ["Étapes et abandons par formulaire", "Conversions par source et campagne"] },
  { slug: "analytics", label: "Analytics", roles: ALL, bloc: 8, contenu: ["Visiteurs, sessions, sources", "Pages d'entrée et pages consultées", "Événements de conversion"] },
  { slug: "blog", label: "Blog", roles: EDITION, bloc: 10, contenu: ["Générateur d'articles SEO/GEO", "Brouillons, vérification, programmation", "Calendrier éditorial"] },
  { slug: "services", label: "Services et tarifs", roles: EDITION, bloc: 3, contenu: ["Services et prestations", "Tarifs : fixe, à partir de, sur devis", "Activation, images et documents"] },
  { slug: "projets", label: "Projets", roles: EDITION, bloc: 3, contenu: ["Portfolio avec accord client obligatoire", "Résultats vérifiés uniquement"] },
  { slug: "outils", label: "Outils", roles: EDITION, bloc: 3, contenu: ["Logos, catégories, descriptions"] },
  { slug: "emails", label: "Emails et automatisations", roles: VENTE, bloc: 7, contenu: ["Séquences et campagnes", "Variables dynamiques, délais, historique", "Désabonnements et consentements"] },
  { slug: "parametres", label: "Paramètres", roles: ["admin"] },
  { slug: "seo", label: "SEO", roles: EDITION, bloc: 10, contenu: ["Pages indexables, erreurs, métadonnées", "Redirections 301"] },
  { slug: "utilisateurs", label: "Utilisateurs et sécurité", roles: ["admin"] },
];

export const upcomingSections = adminSections.filter((s) => s.bloc);
