// Small drawn scenes stand in for photos, so the example needs no image files.
const light = {
  day: { sky: ['#8fd0e8', '#e8f4ef'], sun: '#fff3c4', shade: 0 },
  sunset: { sky: ['#f08a6b', '#fbd9a0'], sun: '#fff0c9', shade: 0.12 },
  night: { sky: ['#1b2a4e', '#5a6a9c'], sun: '#f4f1de', shade: 0.42 },
};
const ground = {
  beach: '<path d="M0 300h800v110H0z" fill="#2f9fae"/><path d="M0 330q200-24 400 0t400 0v90H0z" fill="#55bcc0"/><path d="M0 420q260-70 520-30t280-10v220H0z" fill="#efdcb0"/>',
  hills: '<path d="M0 330q160-120 320-40t480-60v370H0z" fill="#7fae8a"/><path d="M0 420q220-90 460-30t340-30v240H0z" fill="#4f8a68"/>',
  mountains:
    '<path d="M0 400 190 150l130 170 150-220 330 300z" fill="#7d8fa8"/><path d="m190 150-52 68 40 14 24-16 34 24zM470 100l-62 90 44 20 26-22 48 26z" fill="#f4f7fa"/><path d="M0 410q240-60 480-20t320-10v220H0z" fill="#3f6f5a"/>',
  lake: '<path d="M0 330q180-90 380-40t420-30v90H0z" fill="#56826b"/><path d="M0 350h800v130H0z" fill="#4d93b3"/><path d="M60 385h180M380 410h240M160 440h140" stroke="#a9d5e2" stroke-width="6" stroke-linecap="round"/><path d="M0 470q300-40 800 0v130H0z" fill="#86a86b"/>',
  city: '<path d="M0 260h90v-60h80v90h70V150h100v120h80v-70h90v110h80V180h110v90h100v330H0z" fill="#8a97b1"/><path d="M0 430h800v170H0z" fill="#b9b3a7"/>',
  desert:
    '<path d="M0 360q200-110 420-20t380-40v300H0z" fill="#dc9f6a"/><path d="M0 450q260-80 520-20t280-20v190H0z" fill="#c67f4e"/><path d="M110 470v-110m0 60h-34v-36m34 14h34v-34" fill="none" stroke="#4e7d5b" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>',
};
const house = {
  villa:
    '<path d="M330 370h300v130H330z" fill="#fbf7ef"/><path d="M310 350h340v24H310z" fill="#d8cfc0"/><path d="M360 400h110v60H360z" fill="#4a6b7c"/><path d="M520 400h60v100h-60z" fill="#8a5a3c"/>',
  cabin:
    '<path d="M360 390h230v120H360z" fill="#a4693f"/><path d="m330 400 145-120 145 120z" fill="#5a3b2a"/><path d="M450 430h50v80h-50z" fill="#3d2a20"/><path d="M385 425h40v40h-40zM525 425h40v40h-40z" fill="#ffe2a0"/>',
  barn: '<path d="M350 380h250v130H350z" fill="#b24a3c"/><path d="m335 385 50-70 90-35 90 35 50 70z" fill="#7a2f29"/><path d="M430 420h90v90h-90z" fill="#f5ead9"/><path d="m430 420 90 90m0-90-90 90" stroke="#b24a3c" stroke-width="8"/>',
  loft: '<path d="M360 230h210v280H360z" fill="#c9765a"/><path d="M385 260h60v50h-60zM485 260h60v50h-60zM385 340h60v50h-60zM485 340h60v50h-60z" fill="#ffe9bd"/><path d="M435 430h60v80h-60z" fill="#4b342b"/>',
};

function scene(place, building, time) {
  const { sky, sun, shade } = light[time];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><path fill="url(#s)" d="M0 0h800v600H0z"/><circle cx="110" cy="100" r="46" fill="${sun}"/>${ground[place]}${house[building]}<path fill="#101a3a" opacity="${shade}" d="M0 0h800v600H0z"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const listing = (id, category, name, place, description, price, rating, sleeps, art, state = {}) => ({
  id,
  category,
  name,
  place,
  description,
  price,
  rating,
  sleeps,
  freeCancellation: false,
  image: scene(...art, 'day'),
  photos: ['day', 'sunset', 'night'].map((time) => ({
    id: time,
    label: { day: 'By day', sunset: 'At sunset', night: 'At night' }[time],
    image: scene(...art, time),
    alt: `Illustration of ${name} ${time === 'day' ? 'by day' : `at ${time}`}`,
  })),
  ...state,
});

export const categories = [
  { label: 'All', icon: 'travel_explore' },
  { label: 'Beachfront', icon: 'beach_access' },
  { label: 'Mountains', icon: 'landscape' },
  { label: 'Cabins', icon: 'cottage' },
  { label: 'Farms', icon: 'agriculture' },
  { label: 'Lakes', icon: 'kayaking' },
  { label: 'Cities', icon: 'location_city' },
  { label: 'Desert', icon: 'sunny' },
];

export const listings = [
  listing(1, 'Beachfront', 'White Sand Villa', 'Palm Bay', 'Steps from the water, with a shaded terrace for slow breakfasts.', 184, 4.9, 6, ['beach', 'villa'], { freeCancellation: true }),
  listing(2, 'Mountains', 'Ridge View Cabin', 'Pine Valley', 'Wake up above the clouds and walk straight onto the trail.', 132, 4.8, 4, ['mountains', 'cabin']),
  listing(3, 'Farms', 'Red Barn Stay', 'Meadow Hills', 'A converted barn with fresh eggs and a long table outside.', 96, 4.7, 8, ['hills', 'barn'], { freeCancellation: true }),
  listing(4, 'Cities', 'Old Town Loft', 'Harbor City', 'Tall windows over a quiet square, close to the night market.', 118, 4.6, 2, ['city', 'loft'], { freeCancellation: true }),
  listing(5, 'Lakes', 'Boathouse Cabin', 'Mirror Lake', 'Two kayaks, a wood stove, and nothing else on the schedule.', 145, 4.9, 4, ['lake', 'cabin']),
  listing(6, 'Desert', 'Dune House', 'Copper Flats', 'Thick walls keep it cool, and the roof is made for stargazing.', 160, 4.8, 4, ['desert', 'villa'], { freeCancellation: true }),
  listing(7, 'Cabins', 'Green Hill Hut', 'Meadow Hills', 'A one-room hut at the end of a grass path.', 74, 4.5, 2, ['hills', 'cabin'], { freeCancellation: true }),
  listing(8, 'Beachfront', 'Driftwood Cabin', 'Shell Point', 'Simple, sandy, and close enough to hear the tide.', 109, 4.7, 3, ['beach', 'cabin']),
];
