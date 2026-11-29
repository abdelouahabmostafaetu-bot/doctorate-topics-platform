/**
 * Small, manually reviewed exact aliases. These are not inferred classifications:
 * a broader subject and a subtopic (or two related concepts) must remain distinct.
 * Unknown labels remain visible instead of being assigned to a category.
 */
const aliases = [
  ["Algèbre linéaire", "linear algebra", "الجبر الخطي"],
  ["Analyse réelle", "real analysis", "التحليل الحقيقي"],
  ["Analyse complexe", "complex analysis", "التحليل المركب"],
  ["Analyse fonctionnelle", "functional analysis", "التحليل الدالي"],
  ["Topologie", "topology", "الطوبولوجيا"],
  ["Probabilités", "probability", "probabilities", "الاحتمالات"],
  ["Statistiques", "statistics", "الإحصاء"],
  ["Analyse numérique", "numerical analysis", "التحليل العددي"],
  ["Optimisation", "optimization", "optimisation", "التحسين"],
  ["Équations différentielles ordinaires", "ordinary differential equations", "المعادلات التفاضلية العادية"],
  ["Équations aux dérivées partielles", "partial differential equations", "المعادلات التفاضلية الجزئية"],
  ["Espaces vectoriels", "espace vectoriel", "vector spaces", "vector space", "الفضاءات الشعاعية"],
  ["Matrices", "matrix", "matrice", "المصفوفات"],
  ["Déterminants", "déterminant", "determinants", "determinant", "المحددات"],
  ["Valeurs propres", "valeur propre", "eigenvalues", "eigenvalue", "القيم الذاتية"],
  ["Vecteurs propres", "vecteur propre", "eigenvectors", "eigenvector", "المتجهات الذاتية"],
  ["Diagonalisation", "diagonalization", "diagonalisation"],
  ["Espaces de Banach", "espace de banach", "banach spaces", "banach space", "فضاءات باناخ"],
  ["Espaces de Hilbert", "espace de hilbert", "hilbert spaces", "hilbert space", "فضاءات هيلبرت"],
  ["Transformée de Fourier", "fourier transform", "تحويل فورييه"],
] as const;

function normalizedKey(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ")
    .toLocaleLowerCase("en").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const aliasIndex = new Map<string, { key: string; label: string }>();
for (const [canonical, ...forms] of aliases) {
  const topic = { key: normalizedKey(canonical), label: canonical };
  for (const form of [canonical, ...forms]) {
    const key = normalizedKey(form);
    const existing = aliasIndex.get(key);
    if (existing && existing.key !== topic.key) throw new Error(`Conflicting review topic alias: ${form}`);
    aliasIndex.set(key, topic);
  }
}

export function normalizeReviewTopic(raw: string) {
  const label = raw.normalize("NFKC").trim().replace(/\s+/g, " ");
  const key = normalizedKey(label);
  return aliasIndex.get(key) ?? { key, label };
}
