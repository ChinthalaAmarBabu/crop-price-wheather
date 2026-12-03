const ICONS = [
  [/chilli|chili|mirchi/i, '🌶️'], [/tomato/i, '🍅'], [/cotton|kapas/i, '🌿'],
  [/maize|corn/i, '🌽'], [/tobacco/i, '🍂'], [/gram|chana|chickpea|kabuli|dal/i, '🫘'],
  [/paddy|rice|dhan/i, '🌾'], [/wheat/i, '🌾'], [/onion/i, '🧅'], [/potato/i, '🥔'],
  [/groundnut|peanut/i, '🥜'], [/banana/i, '🍌'], [/mango/i, '🥭'], [/lemon/i, '🍋'],
  [/brinjal/i, '🍆'], [/carrot/i, '🥕'], [/turmeric/i, '🟡'],
];
export const cropIcon = (name) => (ICONS.find(([re]) => re.test(name)) || [null, '🌱'])[1];
