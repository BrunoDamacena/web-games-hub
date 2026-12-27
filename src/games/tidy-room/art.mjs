// Drawings on a 24×24 grid, turned into solid things by `icon`. The only ids used are the
// shared gradients in page.html, since an icon can be on the page several times.
// Whatever matters for sorting is also in the item's name.
const ink = '#3b2a4f';
// Outlines are a darker shade of the fill, softer than plain ink.
const mix = (fill, channel) => `#${[1, 3, 5].map(at => Math.round(channel(parseInt(fill.slice(at, at + 2), 16))).toString(16).padStart(2, '0')).join('')}`;
const shade = fill => mix(fill, value => value * 0.55);
const tone = fill => mix(fill, value => value + (255 - value) * 0.45);
const shape = (d, fill, stroke = shade(fill)) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>`;
const line = (d, stroke = ink, width = 1.1) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const circle = (x, y, radius, fill, stroke = shade(fill)) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.1"/>`;

const white = '#f7f6fb';
const red = '#e8606a';
const orange = '#f29a4a';
const yellow = '#ffd25e';
const green = '#54c49a';
const teal = '#3fb4c4';
const blue = '#5a92e8';
const violet = '#a07ae8';
const pink = '#f596bd';
const brown = '#c58b55';
const gray = '#9b9aab';

// Light from the upper left: a shaded right flank and a gleam on the left.
const flank = d => `<path d="${d}" fill="#000000" opacity=".22"/>`;
const gleam = d => `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`;
const ball = radius => `<circle cx="12" cy="12" r="${radius}" fill="url(#tidy-ball)"/>`;
// A block seen from above and a little to the side: top, front and right faces.
const block = (top, front, side) => shape('M3 8 8 3h13l-5 5Z', top) + shape('M16 8l5-5v13l-5 5Z', side) + shape('M3 8h13v13H3Z', front);

const tee = 'M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3c-1 3-7 3-8 0Z';
const trousers = 'M7 3h10l1.5 18h-5L12 9l-1.5 12h-5Z';
const sockShape = 'M8 3h7v9l3 3c2 3-1 7-4 6l-6-6Z';
const pillow = 'M3 7c6 2 12 2 18 0-2 4-2 6 0 10-6-2-12-2-18 0 2-4 2-6 0-10Z';

const pen = body => shape('M15 3l6 6L9 21l-6 0 0-6Z', body) + shape('M3 15l6 6-6 0Z', white) + line('M13 5l6 6M16 8l-8 8');
const notebook = (cover, symbol) => shape('M5 3h14v18H5Z', cover) + line('M8 3v18') + shape('M10 7h7v7h-7Z', white) + line(symbol);
const photo = scene => shape('M3 4h18v16H3Z', white) + shape('M5 6h14v10H5Z', '#bfe3f5') + scene + circle(12, 3.5, 1.3, red);
const schoolBook = (cover, mark) => shape('M6 3h12v18H6Z', cover) + line('M8.5 3v18') + shape('M10 6h6.5v5H10Z', white) + line(mark);
const shirt = (fill, dots, dot) => shape(tee, fill, gray) + line(Array.from({ length: dots }, (_, index) => `M${12 + (index - (dots - 1) / 2) * 2} 14h.1`).join(''), dot, 1.5);
const sock = pattern => shape(sockShape, white) + pattern;
const argyle = sock(shape('M11.5 5l2.5 3-2.5 3L9 8Z', red) + shape('M11.5 11l2.5 3-2.5 3L9 14Z', teal));
const striped = sock(line('M8.5 6h6M8.5 9h6M10.5 15.5l4.5 4.5', blue, 1.8));
const dotted = sock(line('M10 6.5h.1M13 9h.1M10.5 12h.1M13.5 15h.1M15.5 18h.1', violet, 2.5));
const plain = sock('');

const drawings = {
  // Floor
  't-shirt': shape(tee, red) + line('M10 12h4') + gleam('M8 6 5 8M9.500 16l-.200 3'),
  jeans: shape(trousers, blue) + line('M7.3 6h9.4M9 6c0 2-1 2.5-2 2.5M15 6c0 2 1 2.5 2 2.5', yellow) + gleam('M9 9l-1.500 10'),
  hoodie: shape('M8 5 3 8l1 10h3l.5-7V21h9V11l.5 7h3l1-10-5-3Z', violet) + shape('M8 5c0-4 8-4 8 0-1 3-7 3-8 0Z', violet) + line('M9 16h6l1 3H8ZM11 8v3M13 8v3') + gleam('M6 10l.500 6M10 13l1 2'),
  sock: shape(sockShape, '#d9d3c3') + line('M9 6h5M12 16l2 1', brown) + line('M18 3c-1.5 1.5 1.5 2.5 0 4.5M21 5c-1.5 1.5 1.5 2.5 0 4.5', green),
  shorts: shape('M5 6h14l2 12h-7l-2-6-2 6H3Z', green) + line('M5.3 9h13.4M11 9v2.5M13 9v2.5') + gleam('M7 11l-1.500 5'),
  paper: shape('M7 5l5-2 3 3 5 1-1 6 2 4-6 4-5-2-5 1-1-6 1-3-1-4Z', white) + line('M7 8l5 3 4-3M12 11l-2 6M12 11l6 3', gray),
  can: shape('M7 5v14c0 3 10 3 10 0V5Z', red) + shape('M7 5c0-3 10-3 10 0s-10 3-10 0Z', '#d7d7e0') + line('M7 10c3 2 7 2 10 0M7 15c3 2 7 2 10 0', white) + flank('M13.500 5.500h3.500V19c0 1.500-1.500 2-3.500 2.200Z') + gleam('M9 9v9'),
  chips: shape('M5 3l2 1 2-1 2 1 2-1 2 1 2-1 2 1-1 8 1 9-2-1-2 1-2-1-2 1-2-1-2 1-2-1 1-9Z', orange) + circle(12, 12, 4, yellow) + line('M10.5 11.5l3 1.5'),
  banana: shape('M12 4v5c-1 4-5 6-9 6 2 4 7 3 9-1 0 4 0 6-1 8 4 0 5-4 4-8 2 3 4 4 7 3-1-3-4-3-5-8l-1-5Z', yellow) + line('M12 4l2-1', brown, 2),
  juice: shape('M6 8h12v14H6Z', green) + shape('M6 8l2-3h8l2 3Z', white) + line('M13 6l2-4h4', red, 1.4) + circle(12, 15, 3.5, orange) + flank('M14 8h4v14h-4Z') + gleam('M8 10v9'),
  ball: circle(12, 12, 9, white) + shape('M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4Z', ink) + line('M12 8V3M15.5 10.5 20 9M14.2 14.5l2.8 4M9.8 14.5 7 18.5M8.5 10.5 4 9') + ball(9),
  skateboard: shape('M2 9c3 4 3 4 6 4h8c3 0 3 0 6-4 0 5-2 7-6 7H8c-4 0-6-2-6-7Z', teal) + circle(7.5, 18.5, 2, yellow) + circle(16.5, 18.5, 2, yellow),
  racket: line('M11 13 4 21', brown, 3) + `<ellipse cx="15" cy="9" rx="5.5" ry="7" transform="rotate(42 15 9)" fill="${white}" stroke="${red}" stroke-width="2"/>` + line('M12 6l6 6M14 5l5 5M11 9l5 4M18 6l-6 6M17 4l-6 6', gray, .6),
  sneakers: shape('M3 5h5l2 3 6 2c2 0 2 3 0 3H3Z', blue) + shape('M6 13h5l2 3 6 2c2 0 2 3 0 3H6Z', blue) + line('M3 11h13M6 19h13', white, 1.3),
  // Bed
  sheet: shape('M3 6h18v13H3Z', white) + line('M3 10h18M7 6v4M11 6v4M15 6v4M19 6v4', blue),
  duvet: shape('M3 6h18v14H3Z', violet) + line('M9 6v14M15 6v14M3 13h18', white) + gleam('M5 8h2.500M11 8h2M5 15h2.500'),
  throw: shape('M4 6h16v11H4Z', orange) + line('M4 10h16M4 13h16', yellow) + line('M6 17v4M10 17v4M14 17v4M18 17v4', orange),
  'pillow-a': shape(pillow, white) + gleam('M6 10c3-1.500 6-1.500 9-.800'),
  'pillow-b': shape(pillow, blue) + gleam('M6 10c3-1.500 6-1.500 9-.800'),
  'cushion-a': circle(12, 12, 9, pink) + circle(12, 12, 2, white) + line('M12 3v7M12 14v7M3 12h7M14 12h7') + ball(9),
  'cushion-b': shape('M4 4c5 2 11 2 16 0-2 5-2 11 0 16-5-2-11-2-16 0 2-5 2-11 0-16Z', teal) + line('M8 8l8 8M16 8l-8 8', white) + gleam('M7 7c3 1 6 1 8 .500'),
  plush: circle(6.5, 6, 3, brown) + circle(17.5, 6, 3, brown) + circle(12, 13, 8, brown) + circle(12, 16, 3.5, '#f3d9b4') + line('M9 11h.1M15 11h.1M12 15h.1', ink, 2) + gleam('M6.500 11c.500-2 2-3.500 3.500-4'),
  // Desk
  pencil: pen(yellow),
  'blue-pen': pen(blue),
  'black-pen': pen('#4a4956'),
  marker: shape('M14 2l8 8-10 10-8-8Z', green) + shape('M4 12l8 8-5 1-4-4Z', yellow) + line('M11 5l8 8'),
  mechanical: shape('M17 3l4 4-12 12-4-4Z', teal) + line('M5 15l-2 6 6-2M19 3l3-1M14 6l4 4'),
  math: notebook(red, 'M13.5 8.5v4M11.5 10.5h4'),
  science: notebook(green, 'M12.5 8h2M13.5 8v2l-2 3h4l-2-3'),
  history: notebook(yellow, 'M11.5 9h4M11.5 12h4M12 9v3M15 9v3'),
  lamp: shape('M8 3h8l3 8H5Z', yellow) + line('M12 11v9M7 21h10', ink, 1.6),
  headphones: line('M4 15v-3a8 8 0 0 1 16 0v3', ink, 2.2) + shape('M3 13h5v8H3ZM16 13h5v8h-5Z', violet),
  'photo-class': photo(circle(9, 10, 1.7, brown) + circle(15, 10, 1.7, brown) + shape('M6 16c0-5 6-5 6 0ZM12 16c0-5 6-5 6 0Z', red)),
  'photo-show': photo(line('M11 13V8l5-1v5', ink, 1.3) + circle(9.8, 13, 1.4, ink) + circle(14.8, 12, 1.4, ink)),
  // Bookshelf
  portuguese: schoolBook(blue, 'M11.5 8.5h3.5'),
  english: schoolBook(red, 'M11.5 7.5h3.5M11.5 9.5h3.5'),
  geography: schoolBook(green, 'M11.5 8.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0'),
  physics: schoolBook(orange, 'M11.5 9.5l1.7-2.5 1.8 2.5Z'),
  trophy: shape('M7 3h10v5a5 5 0 0 1-10 0ZM10 13h4v4h3v4H7v-4h3Z', yellow) + line('M7 5H4c0 4 2 5 4 5M17 5h3c0 4-2 5-4 5'),
  globe: circle(12, 10, 7, blue) + shape('M8 6l4-1 1 3-3 2 1 3-2 1-3-4ZM15 10l3 1-2 4-2-2Z', green) + line('M5 17c5 3 11 2 14-2M12 18v3M8 21h8') + '<circle cx="12" cy="10" r="7" fill="url(#tidy-ball)"/>',
  piggy: shape('M5 9c2-4 12-4 14 1l3 1v4h-3l-2 5h-3v-2h-4v2H7l-1-4c-3-2-3-5-1-7Z', pink) + line('M9 8h5M16 11h.1M5 11c-3 0-3-3-1-3', ink, 1.3) + gleam('M7 9c2-2 5-2.500 8-1.500'),
  // Wardrobe
  light: shirt('#c9c9d2', 2, '#23232b'),
  black: shirt('#23232b', 4, '#ffffff'),
  cargo: shape(trousers, brown) + line('M7 12h3v4H6.500ZM14 12h3l.5 4H14Z') + gleam('M9 9l-1.500 10'),
  joggers: shape(trousers, gray) + line('M6 18h4.500M13.500 18H18M11 3v4M13 3v4', white) + gleam('M9 9l-1.500 10'),
  // Socks
  striped,
  dotted,
  plain,
  argyle,
  // Trash
  apple: shape('M8 4c3 2 5 2 8 0-1 3-3 3-3 8s2 5 3 8c-3-2-5-2-8 0 1-3 3-3 3-8S9 7 8 4Z', '#f7e7b4') + shape('M7 4c3-3 7-3 10 0-3 3-7 3-10 0Z', red) + shape('M7 20c3-3 7-3 10 0-3 3-7 3-10 0Z', red) + line('M11 11v.1M13 13v.1', brown, 1.6) + gleam('M9 7c1 2 1 8 0 10'),
  pizza: shape('M3 8h18v12H3Z', '#d9ab72') + shape('M3 8l3-5h12l3 5Z', '#f2cf9c') + circle(12, 14, 4, yellow) + line('M11 13v.1M13.500 14v.1M12 16v.1', red, 2),
  // Sports
  basketball: circle(12, 12, 9, orange) + line('M3 12h18M12 3v18M6 5.500c4 4 4 9 0 13M18 5.500c-4 4-4 9 0 13') + ball(9),
  cap: shape('M4 15c0-12 14-12 14 0Z', blue) + shape('M11 15h11c0 3-6 3-11 0Z', red) + circle(11, 6, 1.5, red),
  // Stationery
  scissors: line('M8 16 18 3M16 16 6 3', gray, 2.6) + `<circle cx="7" cy="18" r="3.2" fill="none" stroke="${red}" stroke-width="2.4"/><circle cx="17" cy="18" r="3.2" fill="none" stroke="${red}" stroke-width="2.4"/>`,
  ruler: shape('M3 17 17 3l4 4L7 21Z', yellow) + line('M7 13l2 2M10 10l1.500 1.500M13 7l2 2M16 4.500l1 1'),
  // Toys
  cube: block('#4a3a60', '#3b2a4f', '#2a1d3a') + [[4.2, 9.2, red], [8.2, 9.2, blue], [12.2, 9.2, yellow], [4.2, 13.2, green], [8.2, 13.2, white], [12.2, 13.2, red], [4.2, 17.2, yellow], [8.2, 17.2, orange], [12.2, 17.2, blue]].map(([x, y, fill]) => `<rect x="${x}" y="${y}" width="2.8" height="2.8" fill="${fill}"/>`).join('') + line('M8 6.5l1.500-1.500M12 6.500l1.500-1.500', yellow, 1.8) + line('M17.500 10.500l2-2M17.500 15l2-2', green, 2),
  car: shape('M2 16v-4l4-1 3-5h7l3 5 3 1v4Z', red) + shape('M9.500 8h5.500l1.500 3h-8.500Z', '#bfe3f5') + circle(7, 17, 2.8, ink) + circle(17, 17, 2.8, ink),
  yoyo: line('M12 12V2.500h3', ink, 1.2) + circle(12, 14, 8, teal) + circle(12, 14, 4, yellow) + circle(12, 14, 1.2, ink) + '<circle cx="12" cy="14" r="8" fill="url(#tidy-ball)"/>',
  dice: block(white, '#e4e1ee', '#c4c0d6') + [[6.5, 11.5], [12.5, 17.5], [9.5, 14.5], [6.5, 17.5], [12.5, 11.5], [12, 5.5], [18.5, 12]].map(([x, y]) => circle(x, y, 1.3, ink)).join(''),
  robot: line('M12 7V3', ink, 1.4) + circle(12, 3, 1.3, red) + shape('M5 7h14v11H5Z', gray) + circle(9, 11.500, 1.8, yellow) + circle(15, 11.500, 1.8, yellow) + line('M9 15.500h6') + line('M7 18v3M17 18v3', ink, 2),
  // Electronics
  phone: shape('M7 2h10v20H7Z', ink) + shape('M8.500 5h7v13h-7Z', '#8fd0f0') + line('M11 20h2', white),
  controller: shape('M7 7h10c5 0 7 12 3 12-2 0-3-4-5-4H9c-2 0-3 4-5 4C0 19 2 7 7 7Z', violet) + line('M7 9.500v4M5 11.500h4', white, 1.5) + circle(16, 10, 1.2, yellow) + circle(18, 12.500, 1.2, red),
  charger: shape('M4 9h9v9H4Z', white) + line('M6 9V5M11 9V5', ink, 1.8) + line('M8.500 18c0 5 11 4 11-2V6', ink, 1.6) + shape('M17.500 3h4v4h-4Z', gray),
  camera: shape('M2 7h5l2-3h6l2 3h5v13H2Z', gray) + circle(12, 13, 5, ink) + circle(12, 13, 2.5, '#8fd0f0') + circle(19, 10, 1, red),
  speaker: shape('M6 2h12v20H6Z', teal) + circle(12, 15, 4.500, ink) + circle(12, 15, 1.6, gray) + circle(12, 6.500, 2, ink) + flank('M14 2h4v20h-4Z'),
  // Dishes
  mug: line('M16 9h3c3 0 3 7 0 7h-3', blue, 2.2) + shape('M5 6h11v11c0 5-11 5-11 0Z', blue) + line('M8 2c-1 1 1 2 0 3M12 2c-1 1 1 2 0 3', gray) + flank('M12.500 6H16v11c0 2-1.500 3.500-3.500 4Z') + gleam('M7.500 9v8') + '<ellipse cx="10.500" cy="6.200" rx="5.500" ry="2" fill="#6b3f2a" stroke="#dfe9ff" stroke-width="1"/>',
  plate: circle(12, 12, 10, white) + circle(12, 12, 6, '#e6f1fb') + line('M10 11l1 1M14 13l1 .5M11 15h.5', brown, 1.6),
  glass: shape('M6 3h12l-2 18H8Z', '#d5eefb') + shape('M7 11h10l-1.100 9H8.100Z', orange) + line('M13 2l-2 14', red, 1.3) + flank('M14.500 3H18l-2 18h-2.500Z') + gleam('M8.500 6l1 11'),
  bowl: shape('M3 11h18c0 6-4 9-9 9s-9-3-9-9Z', green) + shape('M3 11c2-4 16-4 18 0Z', '#f7e7b4') + line('M8 9.500h.1M12 8.500h.1M15 10h.1', orange, 2),
  cutlery: line('M7 3v6c0 3 4 3 4 0V3M9 3v18', gray, 1.8) + shape('M16 3c-3 3-3 9 0 10v8c0 1 2 1 2 0V3Z', gray),
  // Care
  toothbrush: line('M5 20 18 7', teal, 3.2) + shape('M14.500 5l3-3 5 5-3 3Z', white) + line('M16 3.500l-1.500-1.500M18 2.500 17 1M21 6l1.500-1.500', gray),
  comb: shape('M3 6h18v5H3Z', pink) + line('M5 11v8M8 11v8M11 11v8M14 11v8M17 11v8M19.500 11v8', pink, 1.4),
  perfume: shape('M6 10h12v11H6Z', violet) + shape('M9 6h6v4H9Z', gray) + shape('M8 3h6v3H8Z', ink) + line('M17 3h.1M19 5h.1M19.500 2h.1', violet, 1.8) + circle(12, 15.500, 2.5, white) + flank('M14 10h4v11h-4Z') + gleam('M8 12v7'),
  soap: shape('M3 11c0-4 18-4 18 0v5c0 4-18 4-18 0Z', pink) + circle(8, 6, 2.2, white) + circle(13, 4, 1.6, white) + circle(16, 7, 1.2, white) + line('M8 14h8', white, 1.3) + gleam('M6 11c3-1.500 9-1.500 12 0'),
  deodorant: shape('M8 9h8v13H8Z', blue) + shape('M9 4c0-3 6-3 6 0v5H9Z', white) + line('M10 13h4M10 16h4', white, 1.3) + flank('M13 9h3v13h-3Z') + gleam('M10 11v9'),
  // Music
  guitar: line('M14 10 20 4', brown, 2.8) + shape('M19 2l3 3-2 2-3-3Z', ink) + shape('M10 8c3-1 7 3 6 6-3 0-1 3-4 6-4 3-11-4-8-8 3-3 6-1 6-4Z', orange) + circle(10, 14, 2.2, ink),
  vinyl: circle(12, 12, 10, '#33253f') + circle(12, 12, 4, red) + circle(12, 12, 1, white) + line('M5 9c1-2 2-3 4-4M15 19c2-1 3-2 4-4', gray),
  cassette: shape('M2 5h20v14H2Z', yellow) + shape('M5 8h14v6H5Z', white) + circle(8.500, 11, 1.8, ink) + circle(15.500, 11, 1.8, ink) + line('M7 19l1.500-3h7l1.500 3'),
  tambourine: circle(12, 12, 10, brown) + circle(12, 12, 7, '#fff3dc') + [[12, 3.500], [20.500, 12], [12, 20.500], [3.500, 12]].map(([x, y]) => circle(x, y, 1.6, gray)).join(''),
  flute: line('M4 20 20 4', gray, 4) + line('M9 15h.1M11.500 12.500h.1M14 10h.1M16.500 7.500h.1', ink, 1.8),
};

// How each thing sits in a pile: how big it is in picture units, how thick (in drawing
// units), and how far it is flattened by lying down. Things that stand are not flattened.
const form = (size, depth, flat = 0.82) => ({ size, depth, flat });
const usual = form(50, 2);
const forms = {
  't-shirt': form(60, 1.8), light: form(60, 1.8), black: form(60, 1.8), hoodie: form(66, 2.8),
  jeans: form(64, 2), cargo: form(64, 2.2), joggers: form(64, 2), shorts: form(54, 1.8),
  sock: form(46, 1.6), striped: form(46, 1.6), dotted: form(46, 1.6), plain: form(46, 1.6), argyle: form(46, 1.6),
  paper: form(40, 2.6), can: form(42, 1.6, 1), chips: form(52, 2.4), banana: form(48, 2.4), juice: form(46, 2, 1),
  apple: form(38, 2.4, 1), pizza: form(62, 2.6),
  ball: form(52, 1.6, 1), basketball: form(54, 1.6, 1), skateboard: form(70, 2), racket: form(66, 1.6), sneakers: form(56, 3), cap: form(48, 3),
  pencil: form(46, 1.4), 'blue-pen': form(46, 1.4), 'black-pen': form(46, 1.4), marker: form(46, 2.2), mechanical: form(44, 1.4),
  scissors: form(46, 1.2), ruler: form(56, 1),
  math: form(54, 3.4), science: form(54, 3.4), history: form(54, 3.4), portuguese: form(56, 4), english: form(56, 4),
  geography: form(58, 3), physics: form(56, 4.4),
  sheet: form(64, 2.2), duvet: form(72, 3.6), throw: form(64, 2.4), 'pillow-a': form(64, 4), 'pillow-b': form(64, 4),
  'cushion-a': form(54, 4), 'cushion-b': form(54, 4),
  plush: form(56, 3.6, 1), cube: form(42, 1, 1), car: form(46, 2.6, 1), yoyo: form(36, 2.4, 1), dice: form(34, 1, 1), robot: form(48, 3, 1),
  lamp: form(56, 2, 1), trophy: form(50, 2.4, 1), globe: form(54, 1.6, 1), piggy: form(48, 3, 1), 'photo-class': form(52, 2), 'photo-show': form(52, 2),
  headphones: form(52, 2.8), phone: form(44, 1.6), controller: form(52, 3.2), charger: form(42, 2), camera: form(48, 3.6, 1), speaker: form(50, 3, 1),
  mug: form(44, 1.6, 1), plate: form(54, 1.6, 0.7), glass: form(44, 1.4, 1), bowl: form(48, 2, 1), cutlery: form(46, 1.2),
  toothbrush: form(46, 1.4), comb: form(46, 1.6), perfume: form(42, 2.4, 1), soap: form(40, 3), deodorant: form(42, 1.8, 1),
  guitar: form(76, 3), vinyl: form(56, 1.2), cassette: form(46, 2.8), tambourine: form(52, 2.8), flute: form(58, 1.6),
};

// Everything is drawn a little bigger than listed, to read well on a phone.
const zoom = 1.1;
export const formOf = id => {
  const { size, ...rest } = forms[id] ?? usual;
  return { ...rest, size: size * zoom };
};
export const artIds = Object.keys(drawings);
// The bare drawing, from which shapes.mjs was traced.
export const flatArt = id => drawings[id];

// The picture has room around the 24×24 drawing for turning, thickness and shadow.
export const margin = 5;
export const span = 24 + margin * 2;

// The drawing painted in a single colour, for its sides and its shadow.
const tint = (markup, colour) => markup.replace(/(fill|stroke)="(?:#\w+|url\([^)]*\))"/g, `$1="${colour}"`);

export function icon(id, tilt = 0) {
  const { depth, flat } = formOf(id);
  const art = drawings[id];
  const colour = art.match(/fill="(#\w{6})"/)?.[1] ?? art.match(/stroke="(#\w{6})"/)?.[1] ?? gray;
  const side = shade(colour);
  const lie = `translate(12 12) scale(1 ${flat}) rotate(${tilt}) translate(-12 -12)`;
  const layer = (markup, x, y) => `<g transform="translate(${x} ${y}) ${lie}">${markup}</g>`;
  const solid = art.replace(/<(?:path|circle|ellipse|rect)[^>]*url\([^>]*>/g, '');
  const sides = [3, 2, 1].map(step => layer(tint(solid, side), 0, depth * step / 3)).join('');
  return `<svg class="tidy-icon" viewBox="${-margin} ${-margin} ${span} ${span}" aria-hidden="true">`
    + `<g class="tidy-shadow" opacity=".3">${layer(tint(solid, '#23120a'), 1.6, depth + 1.8)}</g>`
    + `${sides}${layer(tint(solid, tone(colour)), -0.2, -0.45)}${layer(art, 0, 0)}</svg>`;
}
