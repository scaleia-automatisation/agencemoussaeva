# Direction artistique ACP — « L'Horizon »

**Idée** : Dakar est le point le plus à l'ouest du continent ; l'horizon de l'Atlantique y est une image de calme et de perspective. Le site est construit autour d'**un filet d'horizon** et d'**une courbe de croissance** qui s'en élève jusqu'à **un point cyan, le signal**. Sérénité (l'horizon, l'espace), confiance (la rigueur, la transparence), performance (la courbe).

- **Hero** : la signature se lit de part et d'autre de l'horizon : « Développez votre activité. » au-dessus, « Accélérez votre croissance. » en dessous, plus discret, comme un reflet. Une seule animation : la courbe se trace, le point se pose. Coordonnées GPS de Dakar en note technique.
- **Récurrence** : l'horizon revient sous chaque titre de page (avec le point signal), dans le footer, dans le CTA final (la courbe est plus haute), dans le logotype provisoire.
- **Couleurs** (cahier des charges) : nuit `#080B12` (chapitres sombres), encre `#18202D`, brume `#F4F6F9` (lecture), blanc, bleu `#2563EB` réservé aux **actions**, cyan `#00B8D9` réservé au **signal** (un usage par écran). Pas de dégradés décoratifs, pas de halos.
- **Typographie** : Manrope seule, graisses 400/500/600, approche serrée sur les titres (−0,045 em), échelle tierce majeure sur base 17 px, chiffres tabulaires pour les index.
- **Rythme** : alternance nuit / brume / blanc ; contenu aligné à gauche ; grilles 5/7.
- **Mouvement** : une animation d'ouverture, un tracé de la ligne de méthode au scroll, micro-interactions au survol (flèches, bordures). `prefers-reduced-motion` respecté.
- **Accessibilité** : contrastes AA (ardoise `#4A5466` sur brume, sable `#A3ADBD` sur nuit), focus visible, lien d'évitement, cibles ≥ 44 px, navigation clavier du menu (Échap).

## Refonte « Les Touches » (inspirée de la DA Growth Room, sans reprise de ses textes, images ni code)

Palette chaude choisie par le client (décision du 21/12/2026) : fond crème #FFF5EF, action brique #C8381F, accent orangé #FF7A45, halos pêche, rose et abricot. Les noms de jetons (`bleu`, `signal`…) sont conservés pour ne pas toucher au code.

- Fond clair `brume` avec halos flous (`.bloom` : ciel, lagon, lilas) et un grain léger sur toute la page.
- Titres en Bricolage Grotesque (700 à 800), texte courant en Manrope.
- Boutons pilules à bordure `nuit` et ombre décalée franche (`.btn-primary` dégradé bleu, `.btn-light` blanc) ; ils s'enfoncent au clic comme une touche. Sur fond sombre (`.on-dark`), l'ombre passe en `signal`.
- Cartes `.card-pop` : filet sombre et ombre décalée de 6 px.
- Touches de clavier isométriques en CSS pur (`components/Keys.tsx`) qui portent les leviers ACP (IA, WhatsApp, SEO, CRM…).
- Accueil : hero + plateau de touches, bandeau défilant des outils, quiz d'orientation en trois questions (aucune donnée envoyée), cinq grandes cartes services colorées en alternance.
- Témoignages : mise en page propre à ACP (une parole à la fois en grand, liste des clients à côté), affichée seulement s'il existe un témoignage réel et consenti.
- Le pied de page reste sur fond `nuit`.
