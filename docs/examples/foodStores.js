// Small drawings stand in for photos, so the example needs no image files.
const dishes = {
  burger:
    '<path d="M275 205q8-100 125-100t125 100z" fill="#dc9444"/><path d="M345 150h12m40-18h12m36 26h12m-66 14h12" stroke="#fbe6b8" stroke-width="8" stroke-linecap="round"/><path d="M262 215q23 26 46 0t46 0 46 0 46 0 46 0 46 0v18H262z" fill="#6da850"/><path d="M280 232h240l-60 30-40-26-60 34z" fill="#f5c044"/><rect x="270" y="244" width="260" height="42" rx="20" fill="#6e4029"/><path d="M280 292h240v14q0 36-36 36H316q-36 0-36-36z" fill="#dc9444"/>',
  pizza:
    '<circle cx="400" cy="225" r="132" fill="#d48b3f"/><circle cx="400" cy="225" r="112" fill="#f6cb63"/><g fill="#c4472f"><circle cx="350" cy="180" r="21"/><circle cx="435" cy="165" r="21"/><circle cx="465" cy="240" r="21"/><circle cx="395" cy="235" r="21"/><circle cx="335" cy="260" r="21"/><circle cx="415" cy="300" r="21"/></g><path d="M385 195q18-20 30 0-14 14-30 0zM350 300q18-20 30 0-14 14-30 0zM440 205q18-20 30 0-14 14-30 0z" fill="#4f8a48"/>',
  sushi:
    '<g fill="#25372e"><circle cx="315" cy="190" r="54"/><circle cx="435" cy="180" r="54"/><circle cx="370" cy="290" r="54"/><circle cx="490" cy="275" r="54"/></g><g fill="#fffaf0"><circle cx="315" cy="190" r="43"/><circle cx="435" cy="180" r="43"/><circle cx="370" cy="290" r="43"/><circle cx="490" cy="275" r="43"/></g><g fill="#f08355"><circle cx="315" cy="190" r="18"/><circle cx="370" cy="290" r="18"/></g><g fill="#7fb25d"><circle cx="435" cy="180" r="18"/><circle cx="490" cy="275" r="18"/></g>',
  salad:
    '<g fill="#6da850"><circle cx="325" cy="200" r="48"/><circle cx="395" cy="172" r="54"/><circle cx="470" cy="196" r="50"/></g><g fill="#94c86c"><circle cx="360" cy="205" r="36"/><circle cx="435" cy="205" r="38"/></g><g fill="#d9503c"><circle cx="318" cy="205" r="18"/><circle cx="402" cy="172" r="18"/><circle cx="482" cy="200" r="18"/></g><path d="M265 220h270q-6 120-100 120h-70q-94 0-100-120z" fill="#3f6f8f"/>',
  bakery:
    '<path d="M265 260q0-105 135-105t135 105q0 50-40 50H305q-40 0-40-50z" fill="#c98443"/><path d="M285 250q8-75 115-75t115 75" fill="none" stroke="#e8b272" stroke-width="16" stroke-linecap="round"/><path d="m335 200 24 50m30-62 20 60m42-56 14 54" stroke="#f3d3a0" stroke-width="12" stroke-linecap="round"/>',
  drink:
    '<path d="m440 60-30 90" stroke="#d9503c" stroke-width="12" stroke-linecap="round"/><path d="M320 125h160l-20 225H340z" fill="#fff" opacity=".7"/><path d="M325 180h150l-16 162H341z" fill="#f2a03d"/><path d="M350 205h40v40h-40zM405 235h40v40h-40zM358 275h40v40h-40z" fill="#fff" opacity=".45"/><circle cx="478" cy="130" r="38" fill="#f7d14c"/><circle cx="478" cy="130" r="27" fill="#fdeb9a"/>',
};

export function drawDish(dish, background) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><path fill="${background}" d="M0 0h800v450H0z"/><path fill="#000" opacity=".06" d="M0 330h800v120H0z"/><ellipse cx="400" cy="250" rx="235" ry="165" fill="#fff" opacity=".75"/>${dishes[dish]}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const categories = [
  { label: 'Burgers', image: drawDish('burger', '#f3dcc0') },
  { label: 'Pizza', image: drawDish('pizza', '#f2c9b8') },
  { label: 'Sushi', image: drawDish('sushi', '#cfe0dc') },
  { label: 'Salads', image: drawDish('salad', '#dbe8c4') },
  { label: 'Bakery', image: drawDish('bakery', '#f0dfc6') },
  { label: 'Drinks', image: drawDish('drink', '#cfe3ee') },
];

const item = (id, name, description, price) => ({ id, name, description, price });

export const stores = [
  {
    id: 1,
    name: 'Corner Grill',
    category: 'Burgers',
    image: drawDish('burger', '#e9c39b'),
    rating: 4.8,
    fee: 3,
    minutes: 20,
    priceLevel: 2,
    deal: true,
    menu: [item('1a', 'House burger', 'Cheddar, pickles, soft bun', 11), item('1b', 'Mushroom burger', 'Grilled mushrooms and thyme', 12), item('1c', 'Crispy potatoes', 'With sea salt', 5)],
  },
  {
    id: 2,
    name: 'Stone Oven',
    category: 'Pizza',
    image: drawDish('pizza', '#e2a48e'),
    rating: 4.6,
    fee: 2,
    minutes: 30,
    priceLevel: 2,
    deal: false,
    menu: [item('2a', 'Tomato and basil', 'Mozzarella and olive oil', 13), item('2b', 'Four cheese', 'Rich and a little sharp', 15), item('2c', 'Green salad', 'Leaves and lemon', 7)],
  },
  {
    id: 3,
    name: 'Blue Lantern',
    category: 'Sushi',
    image: drawDish('sushi', '#a9c8c1'),
    rating: 4.9,
    fee: 4,
    minutes: 35,
    priceLevel: 4,
    deal: false,
    menu: [item('3a', 'Salmon rolls', 'Eight pieces', 16), item('3b', 'Cucumber rolls', 'Eight pieces', 9), item('3c', 'Miso soup', 'Tofu and spring onion', 5)],
  },
  {
    id: 4,
    name: 'Green Bowl',
    category: 'Salads',
    image: drawDish('salad', '#bcd39a'),
    rating: 4.5,
    fee: 0,
    minutes: 15,
    priceLevel: 1,
    deal: true,
    menu: [item('4a', 'Garden bowl', 'Tomato, cucumber, herbs', 9), item('4b', 'Grain bowl', 'Barley and roasted squash', 11), item('4c', 'Fruit cup', 'Cut every morning', 5)],
  },
  {
    id: 5,
    name: 'Morning Loaf',
    category: 'Bakery',
    image: drawDish('bakery', '#e3c79b'),
    rating: 4.7,
    fee: 2,
    minutes: 10,
    priceLevel: 1,
    deal: false,
    menu: [item('5a', 'Country loaf', 'Slow dough, dark crust', 7), item('5b', 'Butter bun', 'Soft and slightly sweet', 3), item('5c', 'Cheese scone', 'Best warm', 4)],
  },
  {
    id: 6,
    name: 'Citrus Bar',
    category: 'Drinks',
    image: drawDish('drink', '#a9cde0'),
    rating: 4.4,
    fee: 1,
    minutes: 12,
    priceLevel: 3,
    deal: true,
    menu: [item('6a', 'Orange cooler', 'Pressed to order', 6), item('6b', 'Ginger lemonade', 'A sharp one', 5), item('6c', 'Iced tea', 'Peach and mint', 4)],
  },
];
