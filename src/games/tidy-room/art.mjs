// Placeholder drawings until the final art exists. Whatever matters for sorting
// (height, label, shade, dots, sock pattern) is also in the item's name.
const blue = ['#69afff', '#3567d1'];
const yellow = ['#ffd577', '#9a6a1f'];
const green = ['#62d8ae', '#1f7564'];
const pink = ['#ff9ec9', '#ba4e83'];
const violet = ['#b28aff', '#6b3fc4'];

const tee = 'M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3c-1 3-7 3-8 0Z';
const blob = 'M7 5l5-2 3 3 5 1-1 6 2 4-6 4-5-2-5 1-1-6 1-3-1-4Z';
const ball = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z';
const sockShape = 'M8 3h7v9l3 3c2 3-1 7-4 6l-6-6Z';

const path = (d, [fill, stroke], extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>${extra}`;
const lines = (d, stroke, width = 1.6) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;

const byId = {
  sheet: path('M3 7h18v12H3Z', ['#f4f4fb', '#6b6f8a']),
  duvet: path('M3 6h18v14H3Z', violet, lines('M9 6v14M15 6v14M3 13h18', violet[1], 1)),
  throw: path('M4 6h16v11H4Z', yellow, lines('M6 17v4M10 17v4M14 17v4M18 17v4', yellow[1])),
  'pillow-a': path('M3 7c6 2 12 2 18 0-2 4-2 6 0 10-6-2-12-2-18 0 2-4 2-6 0-10Z', ['#ffffff', '#6b6f8a']),
  'pillow-b': path('M3 7c6 2 12 2 18 0-2 4-2 6 0 10-6-2-12-2-18 0 2-4 2-6 0-10Z', blue),
  'cushion-a': path(ball, pink),
  'cushion-b': path('M5 5h14v14H5Z', green),
  plush: path('M7 3a3 3 0 0 1 3 3h4a3 3 0 1 1 3 4c1 2 0 4-2 5l3 5H6l3-5c-2-1-3-3-2-5a3 3 0 0 1 0-7Z', ['#d9a066', '#7c4a1c']),
  lamp: path('M8 3h8l3 8H5Z', yellow, lines('M12 11v9M8 21h8', yellow[1])),
  headphones: lines('M4 15v-3a8 8 0 0 1 16 0v3', violet[0], 2.2) + path('M3 14h4v7H3ZM17 14h4v7h-4Z', violet),
  trophy: path('M7 3h10v5a5 5 0 0 1-10 0ZM10 13h4v5h3v3H7v-3h3Z', yellow),
  globe: path('M12 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z', blue, lines('M12 17v4M8 21h8M5 10h14', blue[1])),
  piggy: path('M5 9c2-4 12-4 14 1l2 1v4h-2l-2 5h-3v-2h-4v2H7l-1-4c-3-2-3-5-1-7Z', pink),
  cargo: path('M7 3h10l1 18h-5l-1-11-1 11H6Z', green, lines('M7 12h3M14 12h3', green[1])),
  joggers: path('M7 3h10l1 18h-5l-1-11-1 11H6Z', blue, lines('M7 18h4M13 18h4', blue[1])),
};

const shades = { white: '#ffffff', light: '#c9c9d2', dark: '#6d6d7a', black: '#23232b' };
const patterns = {
  striped: lines('M8 6h7M8 9h7M10 15l5 5', blue[1], 1.8),
  dotted: lines('M10 7h.1M13 10h.1M11 13h.1M14 16h.1M16 18h.1', violet[1], 2.4),
  plain: '',
};

function shirt(item) {
  const dots = Array.from({ length: item.rank }, (_, index) => 12 + (index - (item.rank - 1) / 2) * 1.9);
  const ink = item.rank > 2 ? '#ffffff' : '#23232b';
  return path(tee, [shades[item.id], '#8a8a99'], lines(dots.map(x => `M${x} 14h.1`).join(''), ink, 1.4));
}

const byKind = {
  clothes: () => path(tee, blue),
  trash: () => path(blob, yellow),
  sports: () => path(ball, green),
  pen: () => path('M16 3l5 5L9 20l-6 1 1-6Z', yellow),
  notebook: () => path('M5 3h14v18H5Z', green, lines('M9 3v18', green[1])),
  photo: () => path('M4 4h16v16H4Z', ['#ffffff', '#6b6f8a'], path('M6 16l4-6 3 4 2-2 3 4Z', green)),
  // Taller books have a lower rank; all of them stand on the same base line.
  story: ({ rank }) => path(`M8 ${[1, 5, 9, 13][rank - 1]}h8V23H8Z`, [pink, violet, green, yellow][rank - 1]),
  school: () => path('M7 3h11v18H7Z', blue, path('M9 6h7v5H9Z', ['#ffffff', '#6b6f8a'])),
  game: () => path('M5 4h14v16H5Z', violet, path('M10 9l5 3-5 3Z', ['#ffffff', '#ffffff'])),
  shirt,
  pair: ({ pattern }) => path(sockShape, ['#f4f4fb', '#6b6f8a'], patterns[pattern]),
};

export function icon(item) {
  const drawing = byId[item.id] ?? byKind[item.kind](item);
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${drawing}</svg>`;
}
