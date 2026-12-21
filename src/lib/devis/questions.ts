/** Questions de l'étape 3 du configurateur, affichées selon les prestations cochées (clé = code de prestation). */

export type Question =
  | { id: string; label: string; type: "text" | "textarea" | "number"; hint?: string }
  | { id: string; label: string; type: "select" | "multi"; options: string[] };

const ouiNon = ["Oui", "Non", "À discuter"];

export const questionsParPrestation: Record<string, Question[]> = {
  "site-web": [
    { id: "type", label: "Type de site", type: "select", options: ["Site vitrine", "Landing page", "Site avec blog", "Refonte d'un site existant", "Autre"] },
    { id: "pages", label: "Nombre de pages estimé", type: "number" },
    { id: "contenus", label: "Vos textes et photos sont-ils prêts ?", type: "select", options: ["Oui", "En partie", "Non, à créer"] },
    { id: "langues", label: "Langues du site", type: "multi", options: ["Français", "Anglais", "Wolof", "Autre"] },
  ],
  "ecommerce-reservation": [
    { id: "produits", label: "Nombre de produits ou de services", type: "number" },
    { id: "categories", label: "Nombre de catégories", type: "number" },
    { id: "paiement", label: "Paiement en ligne souhaité", type: "multi", options: ["Wave", "Orange Money", "Carte bancaire", "Paiement à la livraison", "Pas de paiement en ligne"] },
    { id: "livraison", label: "Livraison", type: "select", options: ["Oui, à Dakar", "Oui, partout au Sénégal", "Oui, à l'international", "Non, retrait sur place"] },
    { id: "stocks", label: "Gestion des stocks", type: "select", options: ouiNon },
    { id: "fonctionnalites", label: "Fonctionnalités particulières", type: "textarea" },
  ],
  "applications-saas": [
    { id: "type", label: "Type d'application", type: "multi", options: ["Application mobile", "Application web SaaS", "Outil interne", "Plateforme de réservation"] },
    { id: "utilisateurs", label: "Nombre d'utilisateurs prévu", type: "number" },
    { id: "fonctionnalites", label: "Fonctionnalités principales", type: "textarea" },
  ],
  "social-media": [
    { id: "reseaux", label: "Réseaux sociaux concernés", type: "multi", options: ["Facebook", "Instagram", "TikTok", "LinkedIn", "YouTube", "X"] },
    { id: "publications", label: "Publications souhaitées par mois", type: "number" },
    { id: "videos", label: "Vidéos souhaitées par mois", type: "number" },
    { id: "messages", label: "Gestion des messages et commentaires", type: "select", options: ouiNon },
    { id: "creation", label: "Création des contenus (visuels, textes)", type: "select", options: ouiNon },
  ],
  "branding-design": [
    { id: "elements", label: "Éléments souhaités", type: "multi", options: ["Logo", "Charte graphique", "Cartes de visite", "Supports imprimés", "Modèles pour les réseaux"] },
    { id: "existant", label: "Avez-vous déjà un logo ou une charte ?", type: "select", options: ["Oui, à moderniser", "Oui, à conserver", "Non"] },
  ],
  "acquisition-conversion": [
    { id: "objectif", label: "Objectif principal", type: "select", options: ["Plus de demandes de devis", "Plus de ventes en ligne", "Plus de rendez-vous", "Fidéliser les clients"] },
    { id: "canaux", label: "Canaux utilisés aujourd'hui", type: "multi", options: ["Site web", "Réseaux sociaux", "WhatsApp", "Publicité", "Bouche-à-oreille", "Aucun"] },
    { id: "volume", label: "Nombre de nouveaux clients visés par mois", type: "number" },
  ],
  "seo-geo": [
    { id: "zone", label: "Zone visée", type: "select", options: ["Dakar", "Sénégal", "Afrique de l'Ouest", "International"] },
    { id: "mots_cles", label: "Recherches sur lesquelles vous voulez apparaître", type: "textarea" },
  ],
  "publicite-digitale": [
    { id: "plateformes", label: "Plateformes", type: "multi", options: ["Facebook et Instagram", "Google", "TikTok", "LinkedIn"] },
    { id: "budget_media", label: "Budget publicitaire mensuel envisagé", type: "select", options: ["Moins de 100 000 FCFA", "100 000 à 300 000 FCFA", "Plus de 300 000 FCFA", "À définir"] },
    { id: "objectif", label: "Objectif des campagnes", type: "text" },
  ],
  "automatisation-ia": [
    { id: "processus", label: "Processus à automatiser", type: "textarea" },
    { id: "outils", label: "Outils utilisés aujourd'hui", type: "text", hint: "Ex. Excel, Google Sheets, WhatsApp Business, un CRM…" },
    { id: "volume", label: "Volume de tâches", type: "select", options: ["Quelques dizaines par mois", "Quelques centaines par mois", "Plus de mille par mois"] },
    { id: "utilisateurs", label: "Nombre d'utilisateurs concernés", type: "number" },
    { id: "resultat", label: "Résultat attendu", type: "textarea" },
  ],
  "agents-assistants-ia": [
    { id: "type", label: "Type d'assistant", type: "multi", options: ["Chatbot sur le site", "Assistant WhatsApp", "Assistant vocal", "Agent IA interne"] },
    { id: "volume", label: "Conversations estimées par mois", type: "number" },
    { id: "taches", label: "Ce que l'assistant doit faire", type: "textarea" },
  ],
  "audit-conseil": [
    { id: "domaines", label: "Domaines à analyser", type: "multi", options: ["Marketing et ventes", "Organisation interne", "Outils numériques", "Données et reporting"] },
    { id: "enjeu", label: "Votre enjeu principal", type: "textarea" },
  ],
  "transformation-digitale-ia": [
    { id: "perimetre", label: "Périmètre de la transformation", type: "textarea" },
    { id: "collaborateurs", label: "Nombre de collaborateurs concernés", type: "number" },
  ],
  "formation-accompagnement": [
    { id: "sujets", label: "Sujets de formation", type: "multi", options: ["Outils IA", "Réseaux sociaux", "Outils de gestion", "Automatisation"] },
    { id: "participants", label: "Nombre de participants", type: "number" },
    { id: "format", label: "Format", type: "select", options: ["Présentiel à Dakar", "À distance", "Mixte"] },
  ],
};

export const questionsGeneriques: Question[] = [{ id: "precisions", label: "Précisez votre besoin", type: "textarea" }];
export const questionsPour = (code: string) => questionsParPrestation[code] ?? questionsGeneriques;
