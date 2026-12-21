export function JsonLd({ data }: { data: object }) {
  // Le contenu est construit côté serveur à partir de données maîtrisées ; « < » est échappé.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
