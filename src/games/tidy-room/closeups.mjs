// The desk, bookshelf and wardrobe, seen head on so that "left" and "top" are literal.
import { band, block, ellipse, frontRoom, paleWood, patch, polygon, rect, stroke, svg, wood } from './draw.mjs';

const spread = (count, from, step, y, size) => Array.from({ length: count }, (_, index) => [from + index * step, y, size]);

const drawerFront = (w, h) => svg(w, h, rect(4, h - 34, w - 8, 31, wood[1], wood[3], 4) + rect(w / 2 - 16, h - 28, 32, 5, '#f6dfae', wood[3]));

export const desk = {
  // The desk top, the pinboard frame and the floor.
  dust: [band(12, 209, 376, 17), band(80, 10, 176, 13), patch(104, 388, 78, 32), patch(298, 398, 76, 32)],
  slots: {
    board: { kept: ['photo-class', 'photo-show'], at: [168, 74], size: [170, 110], stored: [[50, 58, 64], [120, 58, 64]] },
    hook: { kept: ['headphones'],
      at: [342, 72], size: [90, 100], stored: [[45, 60, 60]],
      back: svg(90, 100, ellipse(45, 16, 7, 7, wood[0], wood[3]) + stroke([[45, 18], [45, 36], [52, 40], [56, 34]], wood[3], 4)),
    },
    left: { kept: ['lamp'],
      at: [58, 180], size: [100, 100], stored: [[50, 52, 84]],
      // The spot the lamp left in the dust.
      back: svg(100, 100, '<ellipse cx="50" cy="78" rx="34" ry="7" fill="#fff6" stroke="#5b3417" stroke-width="2" stroke-dasharray="5 5"/>'),
    },
    right: { kept: [], at: [342, 180], size: [100, 100], stored: [] },
    cup: { kept: ['pencil', 'blue-pen', 'black-pen', 'marker', 'mechanical'],
      at: [200, 179], size: [90, 96], stored: [[26, 40, 44], [36, 36, 44], [46, 34, 44], [56, 36, 44], [66, 40, 44]],
      front: svg(90, 96, polygon([[22, 52], [68, 52], [63, 90], [27, 90]], '#f08a72', '#8c3a30') + rect(20, 49, 50, 8, '#f8ab98', '#8c3a30', 4)),
    },
    drawer: { kept: ['math', 'science', 'history'],
      at: [200, 268], size: [200, 70], stored: [[56, 28, 46], [100, 28, 46], [144, 28, 46]],
      back: svg(200, 70, rect(4, 4, 192, 62, '#8a5a32', wood[3], 4)),
      front: drawerFront(200, 70),
    },
  },
  background: () => svg(400, 456, frontRoom('#f4dcbc', '#ecd0aa55')
    // Posters behind the pinboard and the hook.
    + rect(20, 22, 50, 70, '#3f4f86', '#2b355c') + ellipse(45, 46, 12, 12, '#ffcf5c') + polygon([[24, 88], [45, 62], [66, 88]], '#ef7d8d')
    + rect(80, 16, 176, 116, wood[1], wood[3], 4) + rect(88, 24, 160, 100, '#d9a066')
    + [[98, 34], [132, 100], [210, 30], [236, 108], [160, 52], [190, 96]].map(([x, y]) => ellipse(x, y, 2.5, 2.5, '#b77c45')).join('')
    // Legs, a side panel behind the drawer, then the desk top.
    + block(14, 236, 16, 92, wood) + block(366, 236, 16, 92, wood)
    + block(98, 232, 204, 74, paleWood)
    + block(6, 222, 384, 14, paleWood, 10)),
};

const shirtX = [62, 154, 246, 338];

export const bookshelf = {
  // The top of the case, each shelf board and the floor.
  dust: [band(14, 1, 372, 14), band(22, 107, 352, 15), band(22, 199, 352, 15), band(22, 295, 352, 15), patch(200, 392, 130, 38)],
  slots: {
    // Books fill the height of their place, so it can be compared at a glance.
    ...Object.fromEntries(shirtX.map((x, index) => [`top-${index + 1}`, { kept: [['english', 'physics', 'science', 'math'][index]], at: [x, 70], size: [88, 98], stored: [[44, 53, 84]] }])),
    middle: { kept: ['portuguese', 'english', 'geography', 'physics'], at: [200, 170], size: [356, 84], stored: spread(4, 118, 42, 49, 62) },
    'bottom-left': { kept: ['trophy', 'globe', 'piggy'], at: [110, 262], size: [176, 86], stored: spread(3, 40, 48, 50, 56) },
    'bottom-right': { kept: ['camera', 'robot', 'cube'], at: [290, 262], size: [176, 86], stored: spread(3, 40, 48, 50, 56) },
  },
  background: () => svg(400, 456, frontRoom('#b7d5c4', '#8fb9a633')
    + block(10, 14, 372, 312, wood, 10)
    + rect(18, 20, 356, 100, '#f0d3a8', wood[3]) + rect(18, 128, 356, 84, '#f0d3a8', wood[3]) + rect(18, 220, 356, 88, '#f0d3a8', wood[3])
    // The shelf boards, with their shadow above.
    + [120, 212, 308].map(y => rect(18, y - 5, 356, 5, '#5a2f1422') + rect(14, y, 364, 8, paleWood[0], wood[3])).join('')
    + [108, 200, 292].map(x => rect(x - 3, 22, 6, 98, wood[1], 'none', 0)).join('')
    + rect(197, 222, 6, 86, wood[1], 'none', 0)),
};

export const wardrobe = {
  // The top of the wardrobe, its shelf and the floor.
  dust: [band(14, 5, 372, 15), band(18, 206, 364, 16), patch(122, 388, 88, 34), patch(296, 404, 74, 30)],
  slots: {
    ...Object.fromEntries(shirtX.map((x, index) => [`hanger-${index + 1}`, {
      kept: [['t-shirt', 'light', 'hoodie', 'black'][index]],
      at: [x, 90], size: [88, 122], stored: [[44, 76, 82]],
      back: svg(88, 122, stroke([[44, 20], [44, 34]], '#5b3417', 2) + stroke([[14, 54], [44, 34], [74, 54], [14, 54]], '#5b3417', 2.5)),
    }])),
    shelf: { kept: ['cargo', 'joggers'], at: [200, 190], size: [356, 68], stored: [[150, 40, 54], [210, 40, 54]] },
    ...Object.fromEntries([78, 200, 322].map((x, index) => [`drawer-${index + 1}`, {
      kept: [['striped', 'striped'], ['dotted', 'dotted'], ['plain', 'plain']][index],
      at: [x, 268], size: [116, 82], stored: [[40, 30, 48], [76, 30, 48]],
      back: svg(116, 82, rect(4, 4, 108, 74, '#8a5a32', wood[3], 4)),
      front: drawerFront(116, 82),
    }])),
  },
  // A mid-tone inside, so that white and black shirts both stand out.
  background: () => svg(400, 456, frontRoom('#f4dcbc', '#ecd0aa55')
    + block(10, 18, 372, 308, wood, 10)
    + rect(18, 26, 356, 200, '#c9a27a', wood[3])
    + rect(18, 40, 356, 6, '#d9d9e3', '#6b6f8a', 3)
    + rect(14, 218, 364, 9, paleWood[0], wood[3])),
};
