import { cross, empty, queen, solve } from './rules.mjs';

const colors = ['lilás', 'laranja', 'azul', 'verde', 'coral', 'amarelo', 'cinza', 'rosa', 'turquesa'];

function combinations(items, count) {
  if (!count) return [[]];
  return items.flatMap((item, at) => combinations(items.slice(at + 1), count - 1).map(rest => [item, ...rest]));
}

// The next useful move: fix a mistake, place a forced queen, or rule a cell out.
export function findHint({ size, regions, marks }) {
  const [solution] = solve(regions, size, 1);
  const cells = [...marks.keys()];
  const row = index => Math.floor(index / size);
  const column = index => index % size;
  const answer = index => solution[row(index)] === column(index);
  const touches = (a, b) => Math.abs(row(a) - row(b)) <= 1 && Math.abs(column(a) - column(b)) <= 1;
  const attacks = (a, b) => a !== b &&
    (row(a) === row(b) || column(a) === column(b) || regions[a] === regions[b] || touches(a, b));
  const unitsOf = (kind, of, name) => [...Array(size).keys()]
    .map(id => ({ kind, id, name: name(id), cells: cells.filter(index => of(index) === id) }));
  const rows = unitsOf('row', row, id => `a linha ${id + 1}`);
  const columns = unitsOf('column', column, id => `a coluna ${id + 1}`);
  const gardens = unitsOf('garden', index => regions[index], id => `o canteiro ${colors[id]}`);
  const units = [...gardens, ...rows, ...columns];
  const move = (index, value, area, message) => ({ index, value, area, message });
  const capital = text => text[0].toUpperCase() + text.slice(1);

  const wrongQueen = cells.find(index => marks[index] === queen && !answer(index));
  if (wrongQueen !== undefined) {
    return move(wrongQueen, empty, [], 'Esta rainha não pode ficar aqui: com ela o tabuleiro não tem solução. Retire-a.');
  }
  const wrongCross = cells.find(index => marks[index] === cross && answer(index));
  if (wrongCross !== undefined) {
    return move(wrongCross, empty, [], 'Este ✕ está errado: esta casa não pode ser descartada. Apague-o.');
  }

  const queens = cells.filter(index => marks[index] === queen);
  const free = cells.filter(index => marks[index] === empty && !queens.some(other => attacks(other, index)));
  const open = units.filter(unit => !unit.cells.some(index => marks[index] === queen));
  const candidates = unit => unit.cells.filter(index => free.includes(index));

  for (const unit of open) {
    const left = candidates(unit);
    if (left.length === 1) {
      return move(left[0], queen, unit.cells,
        `Coroe uma rainha aqui: é a única casa que resta para ${unit.name}, e ${unit.name} precisa de uma.`);
    }
  }

  for (const other of queens) {
    const target = cells.find(index => marks[index] === empty && attacks(other, index));
    if (target === undefined) continue;
    const reason = touches(other, target) ? 'encosta na rainha destacada'
      : row(other) === row(target) ? 'está na mesma linha da rainha destacada'
        : column(other) === column(target) ? 'está na mesma coluna da rainha destacada'
          : 'está no mesmo canteiro da rainha destacada';
    return move(target, cross, [other], `Marque ✕: esta casa ${reason}.`);
  }

  // N gardens that fit inside N lines use up those lines, and the other way round.
  const openOf = kind => open.filter(unit => unit.kind === kind);
  const pairs = [['garden', 'row'], ['garden', 'column'], ['row', 'garden'], ['column', 'garden']];
  for (let count = 1; count < size - 1; count++) {
    for (const [inner, outer] of pairs) {
      for (const group of combinations(openOf(inner), count)) {
        const inside = group.flatMap(candidates);
        const covering = openOf(outer).filter(unit => candidates(unit).some(index => inside.includes(index)));
        if (covering.length !== count) continue;
        const target = covering.flatMap(candidates).find(index => !inside.includes(index));
        if (target === undefined) continue;
        const names = list => list.map(unit => unit.name).join(', ');
        return move(target, cross, inside, count === 1
          ? `Marque ✕: a rainha d${names(group)} tem que ficar n${covering[0].name}, numa das casas destacadas. Então nenhuma outra casa d${covering[0].name} pode ter rainha.`
          : `Marque ✕: ${capital(names(group))} só podem usar ${names(covering)}. Essas rainhas ocupam ${names(covering)}, então esta casa fica de fora.`);
      }
    }
  }

  for (const target of free) {
    const blocked = open.find(unit => !unit.cells.includes(target) &&
      candidates(unit).every(index => attacks(target, index)));
    if (blocked) {
      return move(target, cross, candidates(blocked),
        `Marque ✕: uma rainha aqui não deixaria nenhuma casa livre para ${blocked.name}.`);
    }
  }

  const target = free.find(index => !answer(index));
  if (target !== undefined) {
    return move(target, cross, [], 'Marque ✕: se houvesse uma rainha aqui, mais adiante faltaria lugar para outra. Este é um passo avançado.');
  }
  return null;
}
