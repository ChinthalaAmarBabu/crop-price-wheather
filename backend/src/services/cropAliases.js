// Different markets spell the same crop differently. Each group lists words
// that should find each other. Matching is case-insensitive "contains".
const GROUPS = [
  ['chilli', 'chili', 'chillies', 'chilies', 'mirchi', 'mirapa'],
  ['kabuli', 'chickpea', 'chickpeas', 'kabuli senagalu', 'kabuli chana'],
  ['bengal gram', 'chana', 'senagalu', 'chickpea'],
  ['tobacco', 'tobacco(unmanufactured)', 'pogaaku'],
  ['tomato', 'tamata'],
  ['maize', 'corn', 'mokkajonna'],
  ['cotton', 'pathi', 'kapas'],
  ['paddy', 'rice', 'dhan', 'vari'],
  ['groundnut', 'peanut', 'verusenaga'],
  ['onion', 'ullipaya'],
  ['turmeric', 'pasupu'],
  ['red gram', 'pigeon pea', 'tur', 'arhar', 'kandulu'],
  ['green gram', 'moong', 'pesalu'],
  ['black gram', 'urad', 'minumulu'],
];

const escapeLike = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

// Returns SQL ILIKE patterns for a user typed crop name.
export function cropPatterns(input) {
  const q = String(input || '').trim().toLowerCase();
  if (!q) return [];
  const terms = new Set([q]);
  for (const group of GROUPS) {
    if (group.some((w) => q === w || q.includes(w) || w === q)) {
      group.forEach((w) => terms.add(w));
    }
  }
  return [...terms].map((t) => `%${escapeLike(t)}%`);
}
