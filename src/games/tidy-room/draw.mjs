// Drawing helpers and colours shared by the room scenes.
export const width = 400;
export const height = 456;

// Each material is [top, left, right, outline]: the light comes from the upper left.
export const wood = ['#e0a768', '#c4854b', '#a66a38', '#7a4a26'];
export const paleWood = ['#f2cf9c', '#d9ab72', '#bd8c55', '#8d6238'];
export const white = ['#fffaf0', '#ebe0cf', '#d6c7b2', '#a8957c'];
export const sheet = ['#a9d4ea', '#85bad6', '#69a0bf', '#47758f'];
export const violet = ['#b79cf0', '#9b7edb', '#8064c0', '#59429a'];
export const orange = ['#ffb569', '#f29a4a', '#d37f34', '#97541c'];

const path = points => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;
export const polygon = (points, fill, line = 'none') => `<path d="${path(points)}Z" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;
export const stroke = (points, colour, size = 1) => `<path d="${path(points)}" fill="none" stroke="${colour}" stroke-width="${size}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const rect = (x, y, w, h, fill, line = 'none', round = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${round}" fill="${fill}" stroke="${line}" stroke-width="1.5"/>`;
export const ellipse = (x, y, rx, ry, fill, line = 'none') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${line}" stroke-width="1.5"/>`;
export const svg = (w, h, content) => `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${content}</svg>`;

// The corner view: x runs down the right wall, y down the left wall and z up.
const origin = { x: 200, y: 150 };
const cos = Math.cos(Math.PI / 6);
export const point = (x, y, z = 0) => [origin.x + (x - y) * cos, origin.y + (x + y) / 2 - z];
export const flat = (x, y, w, d, z, fill, line) => polygon([point(x, y, z), point(x + w, y, z), point(x + w, y + d, z), point(x, y + d, z)], fill, line);
export const leftWall = (from, to, low, high, fill, line) => polygon([point(0, from, low), point(0, to, low), point(0, to, high), point(0, from, high)], fill, line);
export const rightWall = (from, to, low, high, fill, line) => polygon([point(from, 0, low), point(to, 0, low), point(to, 0, high), point(from, 0, high)], fill, line);
export const box = (x, y, z, w, d, h, [top, left, right, line]) =>
  polygon([point(x, y + d, z), point(x + w, y + d, z), point(x + w, y + d, z + h), point(x, y + d, z + h)], left, line)
  + polygon([point(x + w, y, z), point(x + w, y + d, z), point(x + w, y + d, z + h), point(x + w, y, z + h)], right, line)
  + flat(x, y, w, d, z + h, top, line);

// Outlines of the places where dust settles.
export const band = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const patch = (x, y, rx, ry) => Array.from({ length: 14 }, (_, index) => {
  // An uneven edge reads as dust rather than a painted oval.
  const angle = index / 14 * 2 * Math.PI;
  const reach = index % 2 ? 0.82 : 1;
  return [x + Math.cos(angle) * rx * reach, y + Math.sin(angle) * ry * reach];
});

// A box seen from the front, with its top and right side showing.
export const block = (x, y, w, h, [top, face, side, line], depth = 8) =>
  polygon([[x, y], [x + depth, y - depth], [x + w + depth, y - depth], [x + w, y]], top, line)
  + polygon([[x + w, y], [x + w + depth, y - depth], [x + w + depth, y + h - depth], [x + w, y + h]], side, line)
  + rect(x, y, w, h, face, line);

// Wall and floor seen head on. The floor starts at `ground`.
export function frontRoom(wall, stripe, ground = 326) {
  let drawing = rect(0, 0, width, ground, wall);
  for (let x = 14; x < width; x += 34) drawing += rect(x, 0, 15, ground, stripe, 'none', 0);
  drawing += rect(0, ground, width, height - ground, '#dba56a');
  for (let x = -200; x <= 600; x += 50) drawing += stroke([[200 + (x - 200) * 0.7, ground], [x + (x - 200) * 0.25, height]], '#b9804a66', 1.2);
  return drawing + rect(0, ground - 9, width, 9, '#fff6e6', '#b7a488', 0);
}
