// Alle Inhalte, die sich öfter ändern: Preise, Zutaten, Getränke.
// Stand: Daten von pitbowl.de, Dezember 2026
const DRESSINGS = [
  { id: 'honig-senf', name: 'Honig Senf', protein: 0.006 },
  { id: 'mango-curry', name: 'Mango Curry', protein: 0.022 },
  { id: 'sesam', name: 'Sesam', protein: 0.023 },
  { id: 'kokos-erdnuss', name: 'Kokos Erdnuss', protein: 0.064 }
];

const BOWLS = [
  { id: 'chicken', name: 'Chicken Bowl', klein: 11.5, gross: 15.5, pk: 35.118, pg: 47.349,
    zutaten: ['Chicken', 'Quinoa', 'Avocado', 'Cashew', 'Rote Zwiebel', 'Paprika', 'Mais', 'Tomate'],
    allergene: ['Sesamsamen', 'Schalenfrüchte'] },
  { id: 'lachs', name: 'Lachs Bowl', klein: 11.5, gross: 16.5, pk: 24.875, pg: 37.935,
    zutaten: ['Lachs', 'Basmatireis', 'Avocado', 'Edamame', 'Rettich', 'Frühlingszwiebeln', 'Kidneybohnen', 'Erdnüsse'],
    allergene: ['Fisch', 'Sojabohnen', 'Sesamsamen', 'Erdnüsse'] },
  { id: 'falafel', name: 'Falafel Bowl', klein: 11.5, gross: 14.5, pk: 8.66, pg: 13.99,
    zutaten: ['Falafel', 'Hummus', 'Gurke', 'Rote Zwiebel', 'Granatapfel', 'Cashew'],
    allergene: ['Gluten', 'Sesamsamen', 'Hülsenfrüchte', 'Schalenfrüchte'] },
  { id: 'kichererbsen', name: 'Kichererbsen Bowl', klein: 11.5, gross: 14.5, pk: 19.095, pg: 28.255,
    zutaten: ['Kichererbse', 'Couscous', 'Hummus', 'Schafskäse', 'Möhren', 'Gurke', 'Tomate', 'Rote Zwiebel'],
    allergene: ['Sesamsamen', 'Gluten', 'Milch'] },
  { id: 'tofu', name: 'Tofu Bowl', klein: 11.5, gross: 14.5, pk: 18.86, pg: 29.025,
    zutaten: ['Tofu', 'Basmatireis', 'Avocado', 'Edamame', 'Rettich', 'Gurke', 'Frühlingszwiebeln', 'Cashew'],
    allergene: ['Sojabohnen', 'Sesamsamen', 'Schalenfrüchte'] },
  { id: 'salat', name: 'Salatbowl', klein: 11.5, gross: 12.5, pk: 2.023, pg: 3.009,
    zutaten: ['Salatmix', 'Möhren', 'Mais', 'Gurke', 'Granatapfel', 'Frühlingszwiebeln'],
    allergene: ['Sesamsamen'] }
];

const DRINKS = [
  { id: 'eistee', name: 'Elephant Bay Eistee', info: '0,33 l', sorten: [
    ['Peach', 'peach', 4], ['Cherry', 'cherry', 4], ['Watermelon', 'watermelon', 4], ['Blueberry', 'blueberry', 4],
    ['Lemon', 'lemon', 4], ['Mango Pineapple', 'mango', 4], ['Pomegranate', 'pomegranate', 4], ['Passionfruit', 'passionfruit', 4],
    ['Exotic', 'exotic', 4], ['Pink Grapefruit', 'grapefruit', 4], ['Lime Mint', 'lime', 4]] },
  { id: 'hiesige', name: 'd’Hiesige', info: '0,33 l, Allgäuer Alpenwasser', sorten: [
    ['Bäne, Cola', 'baene', 3.5], ['Fini, Apfel naturtrüb und Zirbe', 'fini', 3.5], ['Fanni, Orange', 'fanni', 3.5],
    ['Thade, Cola-Mix', 'thade', 3.5], ['Magda, Orange und Hagebutte', 'magda', 3.5],
    ['Theres, Rhabarber und Zitronenmelisse', 'theres', 3.5], ['Xaver, Zitrone naturtrüb und Fichte', 'xaver', 3.5]] },
  { id: 'wasser', name: 'Allgäuer Alpenwasser', info: 'Mineralwasser', sorten: [
    ['s’middlere Medium, 0,5 l', 'w05m', 4], ['s’bludde Naturell (still), 0,5 l', 'w05s', 4],
    ['s’middlere Medium, 0,25 l', 'w025m', 2.5], ['s’bludde Naturell (still), 0,25 l', 'w025s', 2.5]] }
];

// Baukasten: frei = so viele sind im Grundpreis drin, extra = Preis für jede weitere
const GRUPPEN = [
  { id: 'basis', name: 'Basis', hinweis: 'Eine Basis ist dabei', einzeln: true, items: [
    ['Basmatireis', 'basmatireis', .027, 90, 110], ['Quinoa', 'quinoa', .041, 90, 110],
    ['Couscous', 'couscous', .038, 90, 110], ['Salatmix', 'salatmix', .018, 40, 60]] },
  { id: 'protein', name: 'Protein', hinweis: 'Eins ist dabei, jedes weitere 2,50 €', frei: 1, extra: 2.5, items: [
    ['Chicken', 'chicken', .31, 90, 120, 15.5], ['Lachs', 'lachs', .22, 40, 70, 16.5], ['Falafel', 'falafel', .13, 3, 3, 14.5],
    ['Tofu', 'tofu', .19, 40, 70, 14.5], ['Kichererbse', 'kichererbse', .089, 40, 70, 14.5]] },
  { id: 'mixtur', name: 'Mixtur', hinweis: 'Vier sind dabei, jede weitere 1,50 €', frei: 4, extra: 1.5, items: [
    ['Edamame', 'edamame', .119, 45, 60], ['Gurke', 'gurke', .006, 45, 60], ['Tomate', 'tomate', .009, 45, 60],
    ['Paprika', 'paprika', .001, 45, 60], ['Mais', 'mais', .0034, 45, 60], ['Kidneybohnen', 'kidneybohnen', .087, 45, 60],
    ['Schafskäse', 'schafskaese', .14, 45, 60], ['Rettich', 'rettich', .007, 20, 30],
    ['Rote Zwiebel', 'rote-zwiebel', .011, 20, 30], ['Frühlingszwiebeln', 'fruehlingszwiebeln', .018, 20, 30]] },
  { id: 'topping', name: 'Toppings', hinweis: 'Zwei sind dabei, jedes weitere 1,50 €', frei: 2, extra: 1.5, items: [
    ['Avocado', 'avocado', .02, .25, .25], ['Hummus', 'hummus', .079, 60, 100], ['Möhren', 'moehren', .009, 20, 35],
    ['Granatapfel', 'granatapfel', .017, 20, 30], ['Cashew', 'cashew', .18, 15, 25], ['Erdnüsse', 'erdnuesse', .258, 15, 25]] },
  { id: 'dressing', name: 'Dressing', hinweis: 'Ein Dressing ist dabei', einzeln: true, items:
    DRESSINGS.map(d => [d.name, null, d.protein, 90, 90]) }
];
const GRUNDPREIS = 11.5;
