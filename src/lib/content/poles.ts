import type { Pole } from "./types";

export const poles: Pole[] = [
  {
    id: "marketing-acquisition",
    index: "01",
    name: "Marketing & Acquisition",
    promise: "Attirez plus de clients et développez votre chiffre d'affaires.",
    benefits: [
      "Des prospects qualifiés, chaque mois",
      "Une marque reconnaissable et crédible",
      "Une visibilité sur Google et les moteurs IA",
    ],
  },
  {
    id: "web-applications",
    index: "02",
    name: "Web & Applications",
    promise: "Digitalisez votre activité avec des solutions performantes et sur mesure.",
    benefits: [
      "Un site rapide qui transforme les visites en demandes",
      "La vente et la réservation en ligne, 24 h/24",
      "Des applications pensées pour vos équipes et vos clients",
    ],
  },
  {
    id: "ia-performance",
    index: "03",
    name: "IA & Performance",
    promise: "Gagnez du temps, réduisez vos coûts et améliorez votre productivité.",
    benefits: [
      "Moins de tâches répétitives",
      "Des réponses clients instantanées",
      "Des décisions appuyées sur vos données",
    ],
  },
];

export const poleById = (id: Pole["id"]) => poles.find((p) => p.id === id)!;
