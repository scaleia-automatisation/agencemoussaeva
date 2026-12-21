# Informations à fournir par ACP

Rien n'a été inventé. Tant que ces éléments sont vides, ils sont masqués sur le site, ou signalés « À renseigner » sur les pages légales.

| Élément | Où | Effet tant qu'il est vide |
|---|---|---|
| Logo officiel ACP (SVG) | `public/` puis paramètres | Logotype provisoire « L'Horizon » |
| Email, téléphone, numéro WhatsApp | `.env.local` → `NEXT_PUBLIC_CONTACT_*`, `NEXT_PUBLIC_WHATSAPP_NUMBER` | Bouton WhatsApp flottant masqué, page contact signale l'absence |
| Adresse, ville, horaires | `NEXT_PUBLIC_ADDRESS_*`, `NEXT_PUBLIC_OPENING_HOURS` | Masqués (footer, JSON-LD) |
| Réseaux sociaux | `NEXT_PUBLIC_SOCIAL_*` | Masqués |
| Raison sociale, forme, RCCM, NINEA, directeur de publication, hébergeur | `NEXT_PUBLIC_LEGAL_*` | « À renseigner » dans les mentions légales |
| Déclaration CDP, durées de conservation, sous-traitants | Politique de confidentialité | « À renseigner » |
| CGV : paiement, TVA, délais, propriété intellectuelle, juridiction | Conditions générales | « À renseigner » |
| Tarifs « à partir de » | Admin, Bloc 3 | « Sur devis » |
| Projets réalisés (avec accord client) | Admin, Bloc 3 | Message honnête « études de cas en rédaction » |
| Témoignages réels et consentis | Admin | Section masquée |
| Équipe, histoire, date de création | Page À propos | Encadré « contenu à fournir » |
| Liste définitive des outils utilisés + logos | Admin, Bloc 3 | Monogrammes |
| Nom de domaine | `NEXT_PUBLIC_SITE_URL` | URL locale |
