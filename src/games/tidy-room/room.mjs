// Entries are [id, name, extra properties].
const items = (kind, entries) => entries.map(([id, name, extra]) => ({ id, name, kind, ...extra }));
// `span` is the slot's width in a 12-column row.
const slot = (id, name, accepts, span, extra) => ({ id, name, accepts, span, ...extra });
const ranked = (prefix, name, kind) => [1, 2, 3, 4].map(rank => slot(`${prefix}-${rank}`, `${name} ${rank}`, [kind], 3, { rank }));

export const floor = {
  id: 'floor',
  name: 'Chão',
  done: 'Chão em ordem!',
  slots: [
    slot('hamper', 'Cesto de roupa', ['clothes'], 4),
    slot('bin', 'Lixeira', ['trash'], 4),
    slot('crate', 'Caixa de esportes', ['sports'], 4),
  ],
  items: [
    ...items('clothes', [
      ['t-shirt', 'Camiseta'],
      ['jeans', 'Calça jeans'],
      ['hoodie', 'Moletom'],
      ['sock', 'Meia suada'],
      ['shorts', 'Bermuda'],
    ]),
    ...items('trash', [
      ['paper', 'Papel amassado'],
      ['can', 'Lata de refri'],
      ['chips', 'Pacote de salgadinho'],
      ['banana', 'Casca de banana'],
      ['juice', 'Caixa de suco'],
    ]),
    ...items('sports', [
      ['ball', 'Bola'],
      ['skateboard', 'Skate'],
      ['racket', 'Raquete'],
      ['sneakers', 'Par de tênis'],
    ]),
  ],
};

// A layer is accepted only when every lower layer is on the bed.
export const bed = {
  id: 'bed',
  name: 'Cama',
  done: 'Cama arrumada!',
  slots: [
    slot('mattress', 'Colchão', ['cover'], 6),
    slot('headboard', 'Cabeceira', ['pillow', 'cushion'], 6),
  ],
  items: [
    ...items('cover', [
      ['sheet', 'Lençol', { layer: 1 }],
      ['duvet', 'Edredom', { layer: 2 }],
      ['throw', 'Manta', { layer: 3 }],
    ]),
    ...items('pillow', [
      ['pillow-a', 'Travesseiro branco', { layer: 4 }],
      ['pillow-b', 'Travesseiro azul', { layer: 4 }],
    ]),
    ...items('cushion', [
      ['cushion-a', 'Almofada redonda', { layer: 5 }],
      ['cushion-b', 'Almofada quadrada', { layer: 5 }],
      ['plush', 'Ursinho de pelúcia', { layer: 5 }],
    ]),
  ],
};

export const desk = {
  id: 'desk',
  name: 'Escrivaninha',
  done: 'Escrivaninha em ordem!',
  slots: [
    slot('left', 'Canto esquerdo', ['lamp'], 4, { marked: true }),
    slot('board', 'Mural', ['photo'], 4),
    slot('right', 'Canto direito', [], 4),
    slot('cup', 'Porta-lápis', ['pen'], 4),
    slot('drawer', 'Gaveta', ['notebook'], 4),
    slot('hook', 'Gancho na parede', ['headphones'], 4),
  ],
  items: [
    ...items('pen', [
      ['pencil', 'Lápis'],
      ['blue-pen', 'Caneta azul'],
      ['black-pen', 'Caneta preta'],
      ['marker', 'Marca-texto'],
      ['mechanical', 'Lapiseira'],
    ]),
    ...items('notebook', [
      ['math', 'Caderno de Matemática'],
      ['science', 'Caderno de Ciências'],
      ['history', 'Caderno de História'],
    ]),
    ...items('lamp', [['lamp', 'Luminária']]),
    ...items('headphones', [['headphones', 'Fones de ouvido']]),
    ...items('photo', [['photo-class', 'Foto da turma'], ['photo-show', 'Foto do show']]),
  ],
};

export const bookshelf = {
  id: 'bookshelf',
  name: 'Estante',
  done: 'Estante em ordem!',
  note: 'Romances e quadrinhos em cima, do mais alto para o mais baixo. Livros da escola (com etiqueta) no meio. Embaixo, enfeites à esquerda e jogos à direita.',
  rankMessage: 'Confira a ordem das alturas no bilhete.',
  slots: [
    ...ranked('top', 'Cima', 'story'),
    slot('middle', 'Prateleira do meio', ['school'], 12),
    slot('bottom-left', 'Embaixo, à esquerda', ['decor'], 6),
    slot('bottom-right', 'Embaixo, à direita', ['game'], 6),
  ],
  items: [
    ...items('story', [
      ['novel', 'Romance, 30 cm', { rank: 1 }],
      ['comic', 'Quadrinho, 26 cm', { rank: 2 }],
      ['almanac', 'Almanaque, 22 cm', { rank: 3 }],
      ['manga', 'Mangá, 18 cm', { rank: 4 }],
    ]),
    ...items('school', [
      ['portuguese', 'Livro de Português'],
      ['english', 'Livro de Inglês'],
      ['geography', 'Livro de Geografia'],
      ['physics', 'Livro de Física'],
    ]),
    ...items('decor', [['trophy', 'Troféu'], ['globe', 'Globo'], ['piggy', 'Cofrinho']]),
    ...items('game', [['racing', 'Jogo de corrida'], ['soccer', 'Jogo de futebol'], ['quest', 'Jogo de aventura']]),
  ],
};

export const wardrobe = {
  id: 'wardrobe',
  name: 'Guarda-roupa',
  done: 'Quarto arrumado!',
  note: 'Camisetas da mais clara para a mais escura. Calças dobradas na prateleira. Cada gaveta, um par de meias.',
  rankMessage: 'Confira a ordem das cores no bilhete.',
  slots: [
    ...ranked('hanger', 'Cabide', 'shirt'),
    slot('shelf', 'Prateleira', ['trousers'], 12),
    ...[1, 2, 3].map(number => slot(`drawer-${number}`, `Gaveta ${number}`, ['pair'], 4, { pair: true })),
  ],
  items: [
    ...items('shirt', [
      ['white', 'Camiseta branca, 1 bolinha', { rank: 1 }],
      ['light', 'Camiseta cinza-clara, 2 bolinhas', { rank: 2 }],
      ['dark', 'Camiseta cinza-escura, 3 bolinhas', { rank: 3 }],
      ['black', 'Camiseta preta, 4 bolinhas', { rank: 4 }],
    ]),
    ...items('trousers', [['cargo', 'Calça cargo'], ['joggers', 'Calça de moletom']]),
    ...items('pair', [
      ['striped-a', 'Meia listrada', { pattern: 'striped' }],
      ['striped-b', 'Meia listrada', { pattern: 'striped' }],
      ['dotted-a', 'Meia de bolinhas', { pattern: 'dotted' }],
      ['dotted-b', 'Meia de bolinhas', { pattern: 'dotted' }],
      ['plain-a', 'Meia lisa', { pattern: 'plain' }],
      ['plain-b', 'Meia lisa', { pattern: 'plain' }],
    ]),
  ],
};

// The order in which the zones are played.
export const zones = [floor, bed, desk, bookshelf, wardrobe];
