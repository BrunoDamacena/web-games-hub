// Flat drawings, all on a 24×24 grid. No ids or gradients: an icon can be on the page
// several times. Whatever matters for sorting is also in the item's name.
const ink = '#3b2a4f';
const shape = (d, fill, stroke = ink) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>`;
const line = (d, stroke = ink, width = 1.1) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const circle = (x, y, radius, fill, stroke = ink) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.1"/>`;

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

const tee = 'M8 3 3 6l2 5 3-1v11h8V10l3 1 2-5-5-3c-1 3-7 3-8 0Z';
const trousers = 'M7 3h10l1.5 18h-5L12 9l-1.5 12h-5Z';
const sockShape = 'M8 3h7v9l3 3c2 3-1 7-4 6l-6-6Z';
const pillow = 'M3 7c6 2 12 2 18 0-2 4-2 6 0 10-6-2-12-2-18 0 2-4 2-6 0-10Z';

const pen = body => shape('M15 3l6 6L9 21l-6 0 0-6Z', body) + shape('M3 15l6 6-6 0Z', white) + line('M13 5l6 6M16 8l-8 8');
const notebook = (cover, symbol) => shape('M5 3h14v18H5Z', cover) + line('M8 3v18') + shape('M10 7h7v7h-7Z', white) + line(symbol);
const gameCase = (cover, symbol) => shape('M5 3h14v18H5Z', cover) + line('M7.5 3v18') + symbol;
const photo = scene => shape('M3 4h18v16H3Z', white) + shape('M5 6h14v10H5Z', '#bfe3f5') + scene + circle(12, 3.5, 1.3, red);
// Books stand on the same base line, so their heights can be compared.
const spine = (top, cover) => shape(`M8 ${top}h8V23H8Z`, cover) + line(`M8 ${top + 2.5}h8M8 20h8`, white, 1.2);
const schoolBook = (cover, mark) => shape('M6 3h12v18H6Z', cover) + line('M8.5 3v18') + shape('M10 6h6.5v5H10Z', white) + line(mark);
const shirt = (fill, dots, dot) => shape(tee, fill, gray) + line(Array.from({ length: dots }, (_, index) => `M${12 + (index - (dots - 1) / 2) * 2} 14h.1`).join(''), dot, 1.5);
const sock = pattern => shape(sockShape, white) + pattern;
const striped = sock(line('M8.5 6h6M8.5 9h6M10.5 15.5l4.5 4.5', blue, 1.8));
const dotted = sock(line('M10 6.5h.1M13 9h.1M10.5 12h.1M13.5 15h.1M15.5 18h.1', violet, 2.5));
const plain = sock('');

const drawings = {
  // Floor
  't-shirt': shape(tee, red) + line('M10 12h4'),
  jeans: shape(trousers, blue) + line('M7.3 6h9.4M9 6c0 2-1 2.5-2 2.5M15 6c0 2 1 2.5 2 2.5', yellow),
  hoodie: shape('M8 5 3 8l1 10h3l.5-7V21h9V11l.5 7h3l1-10-5-3Z', violet) + shape('M8 5c0-4 8-4 8 0-1 3-7 3-8 0Z', violet) + line('M9 16h6l1 3H8ZM11 8v3M13 8v3'),
  sock: shape(sockShape, '#d9d3c3') + line('M9 6h5M12 16l2 1', brown) + line('M18 3c-1.5 1.5 1.5 2.5 0 4.5M21 5c-1.5 1.5 1.5 2.5 0 4.5', green),
  shorts: shape('M5 6h14l2 12h-7l-2-6-2 6H3Z', green) + line('M5.3 9h13.4M11 9v2.5M13 9v2.5'),
  paper: shape('M7 5l5-2 3 3 5 1-1 6 2 4-6 4-5-2-5 1-1-6 1-3-1-4Z', white) + line('M7 8l5 3 4-3M12 11l-2 6M12 11l6 3', gray),
  can: shape('M7 5v14c0 3 10 3 10 0V5Z', red) + shape('M7 5c0-3 10-3 10 0s-10 3-10 0Z', '#d7d7e0') + line('M7 10c3 2 7 2 10 0M7 15c3 2 7 2 10 0', white),
  chips: shape('M5 3l2 1 2-1 2 1 2-1 2 1 2-1 2 1-1 8 1 9-2-1-2 1-2-1-2 1-2-1-2 1-2-1 1-9Z', orange) + circle(12, 12, 4, yellow) + line('M10.5 11.5l3 1.5'),
  banana: shape('M12 4v5c-1 4-5 6-9 6 2 4 7 3 9-1 0 4 0 6-1 8 4 0 5-4 4-8 2 3 4 4 7 3-1-3-4-3-5-8l-1-5Z', yellow) + line('M12 4l2-1', brown, 2),
  juice: shape('M6 8h12v14H6Z', green) + shape('M6 8l2-3h8l2 3Z', white) + line('M13 6l2-4h4', red, 1.4) + circle(12, 15, 3.5, orange),
  ball: circle(12, 12, 9, white) + shape('M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4Z', ink) + line('M12 8V3M15.5 10.5 20 9M14.2 14.5l2.8 4M9.8 14.5 7 18.5M8.5 10.5 4 9'),
  skateboard: shape('M2 9c3 4 3 4 6 4h8c3 0 3 0 6-4 0 5-2 7-6 7H8c-4 0-6-2-6-7Z', teal) + circle(7.5, 18.5, 2, yellow) + circle(16.5, 18.5, 2, yellow),
  racket: line('M11 13 4 21', brown, 3) + `<ellipse cx="15" cy="9" rx="5.5" ry="7" transform="rotate(42 15 9)" fill="${white}" stroke="${red}" stroke-width="2"/>` + line('M12 6l6 6M14 5l5 5M11 9l5 4M18 6l-6 6M17 4l-6 6', gray, .6),
  sneakers: shape('M3 5h5l2 3 6 2c2 0 2 3 0 3H3Z', blue) + shape('M6 13h5l2 3 6 2c2 0 2 3 0 3H6Z', blue) + line('M3 11h13M6 19h13', white, 1.3),
  // Bed
  sheet: shape('M3 6h18v13H3Z', white) + line('M3 10h18M7 6v4M11 6v4M15 6v4M19 6v4', blue),
  duvet: shape('M3 6h18v14H3Z', violet) + line('M9 6v14M15 6v14M3 13h18', white),
  throw: shape('M4 6h16v11H4Z', orange) + line('M4 10h16M4 13h16', yellow) + line('M6 17v4M10 17v4M14 17v4M18 17v4', orange),
  'pillow-a': shape(pillow, white),
  'pillow-b': shape(pillow, blue),
  'cushion-a': circle(12, 12, 9, pink) + circle(12, 12, 2, white) + line('M12 3v7M12 14v7M3 12h7M14 12h7'),
  'cushion-b': shape('M4 4c5 2 11 2 16 0-2 5-2 11 0 16-5-2-11-2-16 0 2-5 2-11 0-16Z', teal) + line('M8 8l8 8M16 8l-8 8', white),
  plush: circle(6.5, 6, 3, brown) + circle(17.5, 6, 3, brown) + circle(12, 13, 8, brown) + circle(12, 16, 3.5, '#f3d9b4') + line('M9 11h.1M15 11h.1M12 15h.1', ink, 2),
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
  novel: spine(1, pink),
  comic: spine(5, violet),
  almanac: spine(9, green),
  manga: spine(13, yellow),
  portuguese: schoolBook(blue, 'M11.5 8.5h3.5'),
  english: schoolBook(red, 'M11.5 7.5h3.5M11.5 9.5h3.5'),
  geography: schoolBook(green, 'M11.5 8.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0'),
  physics: schoolBook(orange, 'M11.5 9.5l1.7-2.5 1.8 2.5Z'),
  trophy: shape('M7 3h10v5a5 5 0 0 1-10 0ZM10 13h4v4h3v4H7v-4h3Z', yellow) + line('M7 5H4c0 4 2 5 4 5M17 5h3c0 4-2 5-4 5'),
  globe: circle(12, 10, 7, blue) + shape('M8 6l4-1 1 3-3 2 1 3-2 1-3-4ZM15 10l3 1-2 4-2-2Z', green) + line('M5 17c5 3 11 2 14-2M12 18v3M8 21h8'),
  piggy: shape('M5 9c2-4 12-4 14 1l3 1v4h-3l-2 5h-3v-2h-4v2H7l-1-4c-3-2-3-5-1-7Z', pink) + line('M9 8h5M16 11h.1M5 11c-3 0-3-3-1-3', ink, 1.3),
  racing: gameCase(red, shape('M9 13l1.5-4h5l1.5 4v3H9Z', white) + circle(10.8, 16, 1.2, ink) + circle(15.2, 16, 1.2, ink)),
  soccer: gameCase(green, circle(13.2, 12, 4, white) + circle(13.2, 12, 1.4, ink)),
  quest: gameCase(violet, shape('M13.2 6l1.5 4 4 .5-3 3 1 4.5-3.5-2.5L9.700 18l1-4.500-3-3 4-.5Z', yellow)),
  // Wardrobe
  white: shirt('#ffffff', 1, '#23232b'),
  light: shirt('#c9c9d2', 2, '#23232b'),
  dark: shirt('#6d6d7a', 3, '#ffffff'),
  black: shirt('#23232b', 4, '#ffffff'),
  cargo: shape(trousers, brown) + line('M7 12h3v4H6.500ZM14 12h3l.5 4H14Z'),
  joggers: shape(trousers, gray) + line('M6 18h4.500M13.500 18H18M11 3v4M13 3v4', white),
  'striped-a': striped,
  'striped-b': striped,
  'dotted-a': dotted,
  'dotted-b': dotted,
  'plain-a': plain,
  'plain-b': plain,
};

export function icon({ id }) {
  return `<svg class="tidy-icon" viewBox="0 0 24 24" aria-hidden="true">${drawings[id]}</svg>`;
}

// Furniture is drawn behind a slot's label and stretched to the slot's size.
const wood = '#c58b5540';
const cloth = '#7d9be033';
const piece = (d, fill = wood) => `<path d="${d}" fill="${fill}" stroke="#a8763f" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
const detail = d => `<path d="${d}" fill="none" stroke="#a8763f99" stroke-width="1.2" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`;

const drawer = piece('M3 6h94v50H3Z') + detail('M38 14h24');
const shelf = piece('M1 50h98v8H1Z') + detail('M4 4v46M96 4v46');
const hanger = detail('M0 6h100M50 6v6M50 12 18 26h64Z');

const furniture = {
  hamper: piece('M6 8h88l-9 50H15Z') + detail('M10 22h80M13 36h74M32 8l3 50M68 8l-3 50'),
  bin: piece('M14 14h72l-7 44H21Z') + piece('M8 6h84v8H8Z') + detail('M36 22v28M50 22v28M64 22v28'),
  crate: piece('M4 10h92v48H4Z') + detail('M4 26h92M4 42h92M14 10v48M86 10v48'),
  mattress: piece('M2 22c0-6 4-8 10-8h76c6 0 10 2 10 8v24H2Z', cloth) + detail('M2 34h96M10 46v12M90 46v12'),
  headboard: piece('M6 58V20C20 0 80 0 94 20v38Z'),
  left: piece('M2 46h96v8H2Z') + detail('M12 54v6M88 54v6'),
  right: piece('M2 46h96v8H2Z') + detail('M12 54v6M88 54v6'),
  board: piece('M3 3h94v54H3Z') + detail('M9 9h82v42H9Z'),
  cup: piece('M22 16h56v36c0 8-56 8-56 0Z'),
  drawer,
  hook: detail('M50 2v12c0 10 16 10 16 0') + detail('M30 2h40'),
  'top-1': shelf,
  'top-2': shelf,
  'top-3': shelf,
  'top-4': shelf,
  middle: shelf,
  'bottom-left': shelf,
  'bottom-right': shelf,
  'hanger-1': hanger,
  'hanger-2': hanger,
  'hanger-3': hanger,
  'hanger-4': hanger,
  shelf,
  'drawer-1': drawer,
  'drawer-2': drawer,
  'drawer-3': drawer,
};

export function fixture(id) {
  return `<svg class="tidy-fixture" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">${furniture[id]}</svg>`;
}
