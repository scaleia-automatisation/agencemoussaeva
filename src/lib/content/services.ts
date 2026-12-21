import type { ServicePage } from "./types";

/**
 * Pages de services. Les tarifs sont tous « sur devis » tant qu'ACP
 * ne les a pas définis dans l'administration : aucun prix n'est inventé.
 */
export const services: ServicePage[] = [
  {
    slug: "acquisition-developpement-commercial",
    pole: "marketing-acquisition",
    navLabel: "Acquisition et développement commercial",
    title: "Acquisition et développement commercial",
    seoTitle: "Génération de leads et acquisition client au Sénégal",
    seoDescription:
      "Tunnels de vente, génération de leads, publicité digitale, SEO et GEO : ACP attire des prospects qualifiés pour les entreprises au Sénégal et en Afrique de l'Ouest.",
    intro:
      "Nous mettons en place un système qui attire des prospects qualifiés, les convertit en clients et les fait revenir. Chaque action est mesurée pour investir là où elle rapporte.",
    problem:
      "Beaucoup d'entreprises dépendent du bouche-à-oreille. Les demandes arrivent par vagues, les campagnes publicitaires coûtent cher sans que l'on sache ce qu'elles rapportent, et le site ne génère presque aucun contact.",
    benefits: [
      "Un flux régulier de demandes, plutôt que des vagues imprévisibles",
      "Un coût d'acquisition connu et maîtrisé",
      "Une présence sur Google et dans les réponses des moteurs IA",
      "Des clients qui reviennent grâce à la fidélisation",
    ],
    deliverables: [
      "Stratégie d'acquisition et choix des canaux",
      "Landing pages et tunnels de vente",
      "Campagnes Facebook, Instagram et Google Ads",
      "Référencement SEO local et optimisation GEO",
      "Séquences de relance et de fidélisation",
      "Tableau de suivi des résultats",
    ],
    audience: [
      "PME qui veulent sortir de la dépendance au bouche-à-oreille",
      "Entrepreneurs qui lancent une offre",
      "Entreprises de services qui veulent plus de rendez-vous",
    ],
    process: [
      { title: "Diagnostic", text: "Analyse de votre offre, de vos clients actuels et de vos canaux existants." },
      { title: "Plan d'acquisition", text: "Choix des canaux, des messages et des objectifs mesurables." },
      { title: "Mise en place", text: "Pages, campagnes, suivi des conversions et automatisations." },
      { title: "Pilotage", text: "Lecture des résultats et ajustements réguliers." },
    ],
    prestations: [
      { id: "acquisition-conversion", name: "Acquisition & Conversion", summary: "Génération de leads, tunnels de vente, fidélisation.", pricing: { mode: "quote" }, active: true },
      { id: "seo-geo", name: "SEO & GEO", summary: "Référencement Google et moteurs de recherche IA.", pricing: { mode: "quote" }, active: true },
      { id: "publicite-digitale", name: "Publicité digitale", summary: "Campagnes Meta Ads et Google Ads pilotées par les données.", pricing: { mode: "quote" }, active: true },
    ],
    faq: [
      { q: "Combien de temps avant les premiers résultats ?", a: "La publicité produit des contacts dès son lancement. Le référencement naturel demande plusieurs mois. Nous fixons ensemble des objectifs réalistes au moment du diagnostic." },
      { q: "Qu'est-ce que le GEO ?", a: "Le GEO (Generative Engine Optimization) consiste à rendre vos contenus clairs et vérifiables pour que les moteurs de réponse IA comme ChatGPT ou Perplexity puissent les comprendre. Aucune citation ne peut être garantie." },
    ],
    active: true,
  },
  {
    slug: "communication-digitale-visibilite",
    pole: "marketing-acquisition",
    navLabel: "Communication digitale et visibilité",
    title: "Communication digitale et visibilité",
    seoTitle: "Community management et identité visuelle à Dakar",
    seoDescription:
      "Gestion des réseaux sociaux, création de contenus, identité visuelle, logos et supports imprimés : ACP construit une image de marque professionnelle à Dakar et au Sénégal.",
    intro:
      "Une marque claire et une présence régulière sur les réseaux sociaux inspirent confiance avant même le premier échange. Nous créons votre identité et nous la faisons vivre.",
    problem:
      "Des publications irrégulières, une image qui change d'un support à l'autre, des messages sans réponse : vos prospects hésitent et se tournent vers un concurrent qui paraît plus solide.",
    benefits: [
      "Une image cohérente sur tous vos supports",
      "Une communauté qui grandit et interagit",
      "Des contenus qui donnent envie de vous contacter",
      "Du temps libéré pour vous concentrer sur votre métier",
    ],
    deliverables: [
      "Identité visuelle : logo, couleurs, typographies",
      "Charte graphique",
      "Cartes de visite, flyers et dépliants",
      "Calendrier éditorial",
      "Création de visuels et de vidéos courtes",
      "Animation des pages et gestion des messages",
    ],
    audience: [
      "Entreprises qui lancent ou modernisent leur marque",
      "Commerces et services de proximité",
      "Dirigeants qui manquent de temps pour publier",
    ],
    process: [
      { title: "Immersion", text: "Compréhension de votre activité, de vos clients et de votre ton." },
      { title: "Création", text: "Identité, charte et premières maquettes soumises à validation." },
      { title: "Production", text: "Contenus planifiés selon un calendrier validé." },
      { title: "Animation", text: "Publication, réponses et suivi des statistiques." },
    ],
    prestations: [
      { id: "social-media", name: "Social Media", summary: "Création et gestion des réseaux sociaux, community management.", pricing: { mode: "quote" }, active: true },
      { id: "branding-design", name: "Branding & Design", summary: "Identité visuelle, logos, flyers, dépliants, cartes de visite.", pricing: { mode: "quote" }, active: true },
    ],
    faq: [
      { q: "Sur quels réseaux intervenez-vous ?", a: "Facebook, Instagram, LinkedIn, TikTok et WhatsApp Business, selon l'endroit où se trouvent vos clients." },
      { q: "Est-ce que je valide les publications ?", a: "Oui. Le calendrier et les contenus sont soumis à votre validation avant publication." },
    ],
    active: true,
  },
  {
    slug: "creation-web-solutions-digitales",
    pole: "web-applications",
    navLabel: "Création web et solutions digitales",
    title: "Création web et solutions digitales",
    seoTitle: "Création de site web, e-commerce et application au Sénégal",
    seoDescription:
      "Sites vitrines, landing pages, boutiques en ligne, plateformes de réservation, applications web et mobiles iOS et Android : ACP conçoit des solutions sur mesure au Sénégal.",
    intro:
      "Nous concevons des sites et des applications rapides, sécurisés et simples à utiliser, pensés pour vos clients sur mobile et pour vos équipes au quotidien.",
    problem:
      "Un site lent, difficile à mettre à jour ou absent de Google fait perdre des clients chaque jour. Sans vente ni réservation en ligne, chaque commande dépend d'un appel ou d'un message.",
    benefits: [
      "Un site rapide, même sur une connexion mobile limitée",
      "La vente ou la réservation en ligne, à toute heure",
      "Des paiements adaptés : mobile money, carte bancaire",
      "Une solution que vous pouvez faire évoluer",
    ],
    deliverables: [
      "Sites vitrines et landing pages",
      "Boutiques en ligne",
      "Plateformes de réservation",
      "Applications web et SaaS",
      "Applications mobiles iOS et Android",
      "Hébergement, maintenance et formation à l'administration",
    ],
    audience: [
      "Entreprises sans site ou avec un site vieillissant",
      "Commerçants qui veulent vendre en ligne",
      "Porteurs de projets d'applications",
    ],
    process: [
      { title: "Cadrage", text: "Objectifs, fonctionnalités, contenus et budget." },
      { title: "Conception", text: "Parcours, maquettes et validation du design." },
      { title: "Développement", text: "Réalisation, intégration des paiements et tests." },
      { title: "Mise en ligne", text: "Référencement de base, formation et suivi." },
    ],
    prestations: [
      { id: "site-web", name: "Création de sites web", summary: "Sites vitrines, landing pages.", pricing: { mode: "quote" }, active: true },
      { id: "ecommerce-reservation", name: "E-commerce & Réservation", summary: "Boutiques en ligne, plateformes de réservation.", pricing: { mode: "quote" }, active: true },
      { id: "applications-saas", name: "Applications & SaaS", summary: "Applications web et mobiles iOS et Android.", pricing: { mode: "quote" }, active: true },
    ],
    faq: [
      { q: "Pourrai-je modifier mon site moi-même ?", a: "Oui. Chaque site est livré avec un espace d'administration et une formation à son utilisation." },
      { q: "Quels moyens de paiement peut-on intégrer ?", a: "Selon votre besoin et la disponibilité des services : mobile money, carte bancaire ou paiement à la livraison." },
    ],
    active: true,
  },
  {
    slug: "automatisation-intelligence-artificielle",
    pole: "ia-performance",
    navLabel: "Automatisation et intelligence artificielle",
    title: "Automatisation et intelligence artificielle",
    seoTitle: "Automatisation et agents IA pour entreprises au Sénégal",
    seoDescription:
      "Automatisation des processus, chatbots WhatsApp, agents et assistants IA : ACP fait gagner du temps aux entreprises du Sénégal et d'Afrique de l'Ouest.",
    intro:
      "Nous confions aux machines ce qu'elles font mieux que nous : les tâches répétitives, les réponses aux questions fréquentes, la saisie et le suivi. Vos équipes se concentrent sur ce qui crée de la valeur.",
    problem:
      "Ressaisie de données, relances manuelles, messages sans réponse le soir et le week-end : ces tâches coûtent des heures chaque semaine et ralentissent toute l'organisation.",
    benefits: [
      "Des heures de travail récupérées chaque semaine",
      "Moins d'erreurs de saisie",
      "Des clients qui obtiennent une réponse immédiate",
      "Des processus qui suivent la croissance sans recruter au même rythme",
    ],
    deliverables: [
      "Cartographie des tâches automatisables",
      "Workflows automatisés (Make, n8n)",
      "Chatbots et assistants sur WhatsApp et sur votre site",
      "Agents IA connectés à vos outils",
      "Assistants vocaux",
      "Documentation et formation de vos équipes",
    ],
    audience: [
      "Équipes qui passent trop de temps sur l'administratif",
      "Services client très sollicités",
      "Entreprises qui veulent intégrer l'IA concrètement",
    ],
    process: [
      { title: "Observation", text: "Nous listons vos tâches répétitives et le temps qu'elles prennent." },
      { title: "Priorisation", text: "Nous retenons les automatisations les plus rentables." },
      { title: "Construction", text: "Mise en place, tests sur vos cas réels, sécurisation des données." },
      { title: "Accompagnement", text: "Formation, suivi et amélioration continue." },
    ],
    prestations: [
      { id: "automatisation-ia", name: "Automatisation IA", summary: "Workflows et automatisation des processus métiers.", pricing: { mode: "quote" }, active: true },
      { id: "agents-assistants-ia", name: "Agents & Assistants IA", summary: "Agents intelligents, chatbots, assistants vocaux.", pricing: { mode: "quote" }, active: true },
    ],
    faq: [
      { q: "Mes données sont-elles en sécurité ?", a: "Nous limitons les accès au strict nécessaire, chiffrons les échanges et documentons chaque flux de données. Les choix techniques sont validés avec vous." },
      { q: "Faut-il changer nos outils actuels ?", a: "Rarement. Nous connectons en priorité les outils que vous utilisez déjà." },
    ],
    active: true,
  },
  {
    slug: "conseil-transformation-entreprises",
    pole: "ia-performance",
    navLabel: "Conseil et transformation des entreprises",
    title: "Conseil et transformation des entreprises",
    seoTitle: "Audit digital et transformation digitale au Sénégal",
    seoDescription:
      "Audit digital, optimisation des processus, stratégie de croissance, intégration de l'IA et formation des dirigeants : ACP accompagne la transformation des entreprises au Sénégal.",
    intro:
      "Avant d'investir, il faut savoir où agir. Nous analysons votre organisation, identifions les leviers de croissance et vous accompagnons jusqu'à leur mise en œuvre.",
    problem:
      "Le digital et l'IA promettent beaucoup, mais par où commencer ? Sans feuille de route, les investissements se dispersent et les équipes décrochent.",
    benefits: [
      "Une vision claire des priorités",
      "Des investissements concentrés sur ce qui rapporte",
      "Des équipes formées et autonomes",
      "Un accompagnement jusqu'aux résultats",
    ],
    deliverables: [
      "Audit digital et rapport de recommandations",
      "Cartographie et optimisation des processus",
      "Stratégie de croissance et feuille de route",
      "Plan d'intégration de l'IA",
      "Formations en acquisition digitale",
      "Accompagnement des dirigeants",
    ],
    audience: [
      "Dirigeants qui veulent structurer leur croissance",
      "Organisations en transformation",
      "Équipes à former au digital et à l'IA",
    ],
    process: [
      { title: "Écoute", text: "Entretiens avec la direction et les équipes clés." },
      { title: "Analyse", text: "Audit de vos outils, processus et présence digitale." },
      { title: "Feuille de route", text: "Actions priorisées, budget et calendrier." },
      { title: "Mise en œuvre", text: "Accompagnement, formation et points de suivi." },
    ],
    prestations: [
      { id: "audit-conseil", name: "Audit & Conseil", summary: "Audit digital, optimisation des processus, stratégie de croissance.", pricing: { mode: "quote" }, active: true },
      { id: "transformation-digitale-ia", name: "Transformation digitale & IA", summary: "Intégration de l'IA et digitalisation des entreprises.", pricing: { mode: "quote" }, active: true },
      { id: "formation-accompagnement", name: "Formation & Accompagnement", summary: "Formation en acquisition digitale et accompagnement des dirigeants.", pricing: { mode: "quote" }, active: true },
    ],
    faq: [
      { q: "L'audit est-il vraiment gratuit ?", a: "Le pré-audit en ligne est gratuit. Un audit approfondi de votre organisation fait l'objet d'un devis." },
      { q: "Intervenez-vous hors du Sénégal ?", a: "Oui, en Afrique de l'Ouest et en Afrique francophone, à distance ou sur place selon le projet." },
    ],
    active: true,
  },
];

export const activeServices = services.filter((s) => s.active);
export const serviceBySlug = (slug: string) => activeServices.find((s) => s.slug === slug);
export const servicesByPole = (pole: ServicePage["pole"]) => activeServices.filter((s) => s.pole === pole);
