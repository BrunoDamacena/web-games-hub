// Where everything goes in each zone's picture. Units are those of the 400×456 drawing.
//   items: where the loose ones lie, by their place in the scatter.
//   slots: `at` is the centre of the tap area and `stored` lists [x, y, size] inside it,
//          in the order things are put away. `back` and `front` draw around them.
//   dust: outlines of the surfaces that need dusting once everything is away.
//   banner: top of the "done" message, where the default at the bottom would hide something.
import { bookshelf, desk, wardrobe } from './closeups.mjs';
import {
  box, ellipse, flat, height, leftWall, orange, paleWood, patch, point, polygon, rect, rightWall, sheet, stroke, svg,
  violet, white, width, wood,
} from './draw.mjs';

export { height, width };

function floorBoards() {
  let boards = '';
  for (let x = 40; x < 640; x += 40) boards += stroke([point(x, 0), point(x, 640)], '#b9804a66', 1.2);
  for (let x = 0; x < 600; x += 40) {
    const y = 60 + (x * 7 % 190);
    boards += stroke([point(x, y), point(x + 40, y)], '#b9804a66', 1.2);
  }
  return boards;
}

function walls() {
  let stripes = '';
  for (let at = 22; at < 300; at += 34) stripes += leftWall(at, at + 15, 0, 320, '#8fb9a622');
  return polygon([point(0, 0), point(0, 320), point(0, 320, 320), point(0, 0, 320)], '#b7d5c4')
    + stripes
    + polygon([point(0, 0), point(320, 0), point(320, 0, 320), point(0, 0, 320)], '#f4dcbc')
    // Skirting boards and the corner.
    + leftWall(0, 320, 0, 9, '#fff6e6', '#b7a488')
    + rightWall(0, 320, 0, 9, '#f3e6d0', '#b7a488')
    + stroke([point(0, 0), point(0, 0, 320)], '#00000022', 2);
}

function window_() {
  return leftWall(55, 170, 52, 140, '#fff6e6', '#8d7a5e')
    + leftWall(62, 163, 59, 133, '#a9ddf5')
    + leftWall(62, 163, 59, 80, '#8fcf8a')
    + leftWall(96, 134, 76, 92, '#79bd78')
    + stroke([point(0, 112, 59), point(0, 112, 133)], '#fff6e6', 4)
    + stroke([point(0, 62, 96), point(0, 163, 96)], '#fff6e6', 4)
    + stroke([point(0, 150, 126), point(0, 122, 98)], '#ffffffaa', 3)
    // Curtains on a rail.
    + leftWall(40, 62, 36, 146, '#f2b34c', '#b77a22')
    + leftWall(163, 185, 36, 146, '#f2b34c', '#b77a22')
    + stroke([point(0, 32, 147), point(0, 193, 147)], '#7a4a26', 4);
}

function posters() {
  const note = (from, low, fill) => rightWall(from, from + 15, low, low + 15, fill, '#00000022');
  const [sunX, sunY] = point(46, 0, 111);
  const [recordX, recordY] = point(94, 0, 122);
  return rightWall(26, 66, 62, 126, '#3f4f86', '#2b355c')
    + ellipse(sunX, sunY, 11, 11, '#ffcf5c')
    + polygon([point(29, 0, 66), point(46, 0, 94), point(63, 0, 66)], '#ef7d8d')
    + ellipse(recordX, recordY, 15, 15, '#33253f') + ellipse(recordX, recordY, 5, 5, '#f08a72')
    + note(78, 74, '#ffe27a') + note(98, 70, '#ff9fc0') + note(88, 54, '#9fdcf0')
    // A shelf with a few books and a plant, all out of reach.
    + box(132, 0, 108, 92, 14, 5, wood)
    + [0, 1, 2, 3, 4].map(index => box(140 + index * 9, 2, 113, 7, 9, 20 + (index % 3) * 4, [['#ffd46b', '#eab23c', '#c99227', '#8d6412'], violet, ['#62c9a0', '#45aa83', '#338c6a', '#236249']][index % 3])).join('')
    + box(200, 2, 113, 14, 10, 12, ['#e2825c', '#c96a46', '#a95335', '#783722'])
    + [[-7, -8], [0, -13], [7, -8]].map(([dx, dy]) => {
      const [x, y] = point(207, 7, 125);
      return ellipse(x + dx, y + dy, 6, 9, '#4fa567', '#2f7044');
    }).join('');
}

function smallBed() {
  return flat(6, 26, 98, 162, 0, '#5a2f1433')
    + box(0, 14, 0, 92, 10, 62, wood)
    + box(0, 24, 0, 90, 152, 18, wood)
    + box(3, 27, 18, 84, 146, 14, white)
    // Bare until the next zone: only the mattress and its buttons.
    + [60, 100, 140].flatMap(y => [28, 62].map(x => ellipse(...point(x, y, 32), 2, 1.2, '#c9b79c'))).join('');
}

function smallDesk() {
  const leg = (x, y) => box(x, y, 0, 7, 7, 50, wood);
  const [lampX, lampY] = point(214, 14, 55);
  return flat(132, 8, 108, 52, 0, '#5a2f1433')
    + leg(128, 3) + leg(228, 3) + leg(128, 38) + leg(228, 38)
    + box(184, 5, 22, 42, 38, 28, paleWood)
    + box(124, 0, 50, 114, 48, 6, paleWood)
    // A lamp and a laptop, fixed to the desk.
    + stroke([[lampX, lampY], [lampX + 6, lampY - 24], [lampX - 6, lampY - 34]], '#4a3a5c', 3)
    + polygon([[lampX - 18, lampY - 28], [lampX - 6, lampY - 42], [lampX + 4, lampY - 30]], '#ffcf5c', '#a9781a')
    + box(140, 16, 56, 34, 24, 3, ['#c9c9d6', '#a9a9b8', '#8d8d9e', '#5f5f70'])
    + polygon([point(140, 16, 59), point(174, 16, 59), point(174, 8, 84), point(140, 8, 84)], '#4a4a5e', '#2d2d3d');
}

function rug() {
  const [x, y] = point(150, 140);
  return ellipse(x, y, 128, 70, '#7d6bc0') + ellipse(x, y, 114, 61, '#f3dfae') + ellipse(x, y, 100, 52, '#8f7cd0') + ellipse(x, y, 60, 31, '#9d8cda');
}

// A strip of a flat surface seen from the corner, at height z.
const top = (x, y, w, d, z) => [point(x, y, z), point(x + w, y, z), point(x + w, y + d, z), point(x, y + d, z)];

const room = () => rect(0, 0, width, height, '#dba56a', 'none', 0) + floorBoards() + walls() + window_();

// The hamper, bin and crate, drawn on a 78×70 grid.
const outline = (d, fill, line) => `<path d="${d}" fill="${fill}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>`;
const shadow = ellipse(39, 63, 37, 7, '#5a2f1433');
const containers = {
  hamper: {
    back: shadow + outline('M8 24c0-10 62-10 62 0s-62 10-62 0Z', '#8a5a2e', '#6b431f'),
    front: outline('M8 24c6 9 56 9 62 0l-7 38c-6 8-42 8-48 0Z', '#e3ad6a', '#8d5c2c')
      + '<path d="M11 36c14 8 42 8 56 0M13 47c14 8 38 8 52 0M24 33l3 33M39 34v34M54 33l-3 33" fill="none" stroke="#a9723d" stroke-width="1.5"/>'
      + outline('M7 23c6 10 58 10 64 0l-1 7c-8 9-54 9-62 0Z', '#f0c283', '#8d5c2c'),
  },
  bin: {
    back: shadow + outline('M14 22c0-9 50-9 50 0s-50 9-50 0Z', '#35525a', '#24393f'),
    front: outline('M14 22c5 8 45 8 50 0l-5 42c-5 6-35 6-40 0Z', '#6fa9ad', '#376469')
      + '<path d="M24 33l2 30M39 35v31M54 33l-2 30" fill="none" stroke="#4d858a" stroke-width="3" stroke-linecap="round"/>'
      + outline('M13 21c5 9 47 9 52 0l-1 7c-6 8-44 8-50 0Z', '#90c4c6', '#376469'),
  },
  crate: {
    back: shadow + outline('M4 26 18 15h56L62 26Z', '#8a3f35', '#642a23'),
    front: outline('M4 26h58v38H4Z', '#e8705c', '#8c3a30') + outline('M62 26 74 15v38L62 64Z', '#c35444', '#8c3a30')
      + '<path d="M10 40h46M10 52h46" fill="none" stroke="#b64a3b" stroke-width="3" stroke-linecap="round"/>'
      + outline('M2 24h62v7H2Z', '#f39a86', '#8c3a30'),
  },
};
const container = (id, at) => ({
  at,
  size: [84, 76],
  back: svg(78, 70, containers[id].back),
  front: svg(78, 70, containers[id].front),
  stored: [[24, 14, 30], [42, 10, 30], [60, 14, 30], [32, 24, 30], [52, 24, 30]],
});

const floor = {
  itemSize: 64,
  // Loose piles: on the bed, by the desk, on the rug and in the corner.
  items: [
    [150, 178], [112, 214], [366, 204], [340, 262], [366, 296], [208, 262], [248, 282],
    [196, 306], [262, 240], [236, 322], [54, 298], [92, 322], [130, 342], [300, 338],
  ],
  banner: 196,
  // The rug, the open floor, the desk and the top of the headboard.
  dust: [patch(196, 300, 62, 28), patch(56, 326, 46, 22), patch(346, 340, 46, 24), top(178, 4, 32, 42, 56), top(0, 12, 92, 14, 62)],
  slots: { hamper: container('hamper', [60, 416]), bin: container('bin', [208, 416]), crate: container('crate', [334, 416]) },
  background: () => svg(width, height, room() + posters() + rug() + smallBed() + smallDesk()),
};

// The bed gains each layer as it is put on.
function bigBed(placed) {
  return flat(8, 24, 166, 226, 0, '#5a2f1433')
    + box(0, 8, 0, 154, 12, 92, wood)
    + box(0, 20, 0, 150, 214, 24, wood)
    + box(4, 24, 24, 142, 206, 16, white)
    // Buttons on the bare mattress.
    + [70, 120, 170].flatMap(y => [40, 100].map(x => ellipse(...point(x, y, 40), 2.5, 1.5, '#c9b79c'))).join('')
    + (placed.sheet ? box(3, 23, 26, 144, 208, 16, sheet) : '')
    + (placed.duvet ? box(2, 92, 30, 146, 140, 18, violet) + box(2, 92, 48, 146, 18, 3, white) : '')
    + (placed.throw ? box(1, 178, 34, 148, 34, 18, orange) + stroke([point(8, 188, 52), point(144, 188, 52)], '#ffd25e', 3) : '');
}

const [mattressX, mattressY] = point(78, 172, 40);
const [headX, headY] = point(76, 46, 40);

const bed = {
  itemSize: 62,
  // Never on the fresh bedding.
  dust: [top(0, 7, 154, 16, 92), top(132, 4, 92, 14, 113), patch(108, 404, 82, 30), patch(318, 348, 58, 34)],
  items: [[46, 356], [120, 382], [204, 362], [282, 336], [350, 296], [64, 422], [196, 424], [322, 408]],
  slots: {
    // The covers appear on the bed itself.
    mattress: { at: [mattressX - 4, mattressY], size: [110, 100], stored: [] },
    headboard: {
      at: [headX + 8, headY - 6], size: [124, 92], label: 'top',
      stored: [[36, 40, 66], [84, 62, 66], [40, 70, 46], [70, 38, 46], [98, 30, 52]],
    },
  },
  background: (placed = {}) => svg(width, height, room() + posters() + bigBed(placed)),
};

export const scenes = { floor, bed, desk, bookshelf, wardrobe };
