// Each square is drawn in a 40 by 40 box; pipes run from the middle to the sides.
const ends = [[20, 0], [40, 20], [20, 40], [0, 20]];

export function tileArt({ pipes, link }, leaks = []) {
  const sides = link === null ? pipes : [...pipes, link];
  if (!sides.length) return '';
  const path = sides.map(side => `M20 20L${ends[side].join(' ')}`).join('');
  // A lone pipe end is closed with a valve, so it reads as sealed.
  const valve = sides.length === 1 ? '<circle class="valve" cx="20" cy="20" r="9"/><circle class="hub" cx="20" cy="20" r="3"/>' : '';
  const drops = leaks.map(side => {
    const [x, y] = ends[side].map(value => 20 + (value - 20) * 0.78);
    return `<circle class="drop" cx="${x}" cy="${y}" r="7"/>`;
  }).join('');
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><path class="rim" d="${path}"/><path class="pipe" d="${path}"/>${valve}${drops}</svg>`;
}
