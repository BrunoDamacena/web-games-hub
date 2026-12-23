import { deduce, empty, fire, ice, lineOptions, linesOf } from './rules.mjs';

const other = value => value === fire ? ice : fire;
const names = { [fire]: 'fogo', [ice]: 'gelo' };

// The easiest next step: a mistake first, then the rules from the most to the least obvious.
export function findHint({ size, cells, givens, links }) {
  const solution = deduce({ size, givens, links });
  const lines = linesOf(size);
  const hint = (index, area, look, because) => ({ index, value: solution[index], area, look, because });
  const lineName = number => number < size ? `linha ${number + 1}` : `coluna ${number - size + 1}`;

  const wrong = cells.findIndex((value, index) => value && value !== solution[index]);
  if (wrong >= 0) {
    return hint(wrong, [], 'A casa destacada está errada.', 'Ela não combina com o resto do tabuleiro.');
  }

  for (const { a, b, same } of links) {
    if (Boolean(cells[a]) === Boolean(cells[b])) continue;
    const [known, target] = cells[a] ? [a, b] : [b, a];
    return hint(target, [known], 'Veja o sinal ao lado da casa destacada.',
      `O sinal ${same ? '=' : '×'} exige um símbolo ${same ? 'igual ao' : 'diferente do'} vizinho.`);
  }

  for (const [number, line] of lines.entries()) {
    for (let i = 2; i < size; i++) {
      const run = line.slice(i - 2, i + 1);
      const gaps = run.filter(index => cells[index] === empty);
      const filled = run.filter(index => cells[index]);
      if (gaps.length !== 1 || cells[filled[0]] !== cells[filled[1]]) continue;
      return hint(gaps[0], filled, `Procure um possível trio na ${lineName(number)}.`,
        `Três símbolos de ${names[cells[filled[0]]]} seguidos não são permitidos.`);
    }
  }

  for (const [number, line] of lines.entries()) {
    const target = line.find(index => !cells[index]);
    if (target === undefined) continue;
    const full = [fire, ice].find(value => line.filter(index => cells[index] === value).length === size / 2);
    if (!full) continue;
    return hint(target, line.filter(index => index !== target), `Conte os símbolos na ${lineName(number)}.`,
      `A ${lineName(number)} já tem todo o ${names[full]} que pode ter, então resta ${names[other(full)]}.`);
  }

  for (const [number, line] of lines.entries()) {
    const options = lineOptions(cells, size, links, lines, number);
    const i = line.findIndex((index, at) => !cells[index] && options.every(pattern => pattern[at] === options[0][at]));
    if (i < 0) continue;
    return hint(line[i], line.filter(index => index !== line[i]), `Pense nas formas de completar a ${lineName(number)}.`,
      `Todas as formas válidas de completar a ${lineName(number)} (equilíbrio, sem trios, sinais e sem repetir outra) usam ${names[solution[line[i]]]} aqui.`);
  }
  return null;
}
