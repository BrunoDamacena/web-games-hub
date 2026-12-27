// The kinds of things lying around. Each basket takes one type; entries are [drawing, name].
const type = (id, name, entries) => ({ id, name, items: entries.map(([art, label]) => ({ art, name: label })) });

export const types = [
  type('clothes', 'Roupas', [['t-shirt', 'Camiseta'], ['jeans', 'Calça jeans'], ['hoodie', 'Moletom'], ['shorts', 'Bermuda'], ['cargo', 'Calça cargo'], ['joggers', 'Calça de moletom'], ['light', 'Camiseta cinza'], ['black', 'Camiseta preta']]),
  type('socks', 'Meias', [['sock', 'Meia suada'], ['striped', 'Meia listrada'], ['dotted', 'Meia de bolinhas'], ['plain', 'Meia lisa'], ['argyle', 'Meia de losangos']]),
  type('trash', 'Lixo', [['paper', 'Papel amassado'], ['can', 'Lata de refri'], ['chips', 'Pacote de salgadinho'], ['banana', 'Casca de banana'], ['juice', 'Caixa de suco'], ['apple', 'Miolo de maçã'], ['pizza', 'Caixa de pizza']]),
  type('sports', 'Esportes', [['ball', 'Bola de futebol'], ['basketball', 'Bola de basquete'], ['skateboard', 'Skate'], ['racket', 'Raquete'], ['sneakers', 'Par de tênis'], ['cap', 'Boné']]),
  type('stationery', 'Papelaria', [['pencil', 'Lápis'], ['blue-pen', 'Caneta azul'], ['black-pen', 'Caneta preta'], ['marker', 'Marca-texto'], ['mechanical', 'Lapiseira'], ['scissors', 'Tesoura'], ['ruler', 'Régua']]),
  type('books', 'Livros', [['math', 'Caderno de Matemática'], ['science', 'Caderno de Ciências'], ['history', 'Caderno de História'], ['portuguese', 'Livro de Português'], ['english', 'Livro de Inglês'], ['geography', 'Livro de Geografia'], ['physics', 'Livro de Física']]),
  type('bedding', 'Roupa de cama', [['sheet', 'Lençol'], ['duvet', 'Edredom'], ['throw', 'Manta'], ['pillow-a', 'Travesseiro branco'], ['pillow-b', 'Travesseiro azul'], ['cushion-a', 'Almofada redonda'], ['cushion-b', 'Almofada quadrada']]),
  type('toys', 'Brinquedos', [['plush', 'Ursinho de pelúcia'], ['cube', 'Cubo mágico'], ['car', 'Carrinho'], ['yoyo', 'Ioiô'], ['dice', 'Dado'], ['robot', 'Robô']]),
  type('decor', 'Enfeites', [['trophy', 'Troféu'], ['globe', 'Globo'], ['piggy', 'Cofrinho'], ['lamp', 'Luminária'], ['photo-class', 'Foto da turma'], ['photo-show', 'Foto do show']]),
  type('tech', 'Eletrônicos', [['headphones', 'Fones de ouvido'], ['phone', 'Celular'], ['controller', 'Controle de videogame'], ['charger', 'Carregador'], ['camera', 'Câmera'], ['speaker', 'Caixa de som']]),
  type('dishes', 'Louça', [['mug', 'Caneca'], ['plate', 'Prato'], ['glass', 'Copo'], ['bowl', 'Tigela'], ['cutlery', 'Talheres']]),
  type('care', 'Higiene', [['toothbrush', 'Escova de dentes'], ['comb', 'Pente'], ['perfume', 'Perfume'], ['soap', 'Sabonete'], ['deodorant', 'Desodorante']]),
  type('music', 'Música', [['guitar', 'Violão'], ['vinyl', 'Disco de vinil'], ['cassette', 'Fita cassete'], ['tambourine', 'Pandeiro'], ['flute', 'Flauta']]),
];

// Socks are clothes too, so the two never share a room.
export const rivals = [['clothes', 'socks']];

// Each zone deals `kinds` types filling `baskets` baskets, so more of both is harder.
// `areas` are where the piles may lie, as [left, top, right, bottom] in picture units.
const zone = (id, name, done, kinds, baskets, areas) => ({ id, name, done, kinds, baskets, areas });

// The order in which the zones are played.
export const zones = [
  zone('floor', 'Chão', 'Chão em ordem!', 8, 30, [
    [50, 180, 250, 270], // the bed
    [26, 235, 374, 434], // the rug and floor
  ]),
  zone('bed', 'Cama', 'Cama arrumada!', 9, 35, [
    [40, 175, 260, 325], // the mattress
    [26, 290, 374, 434],
  ]),
  zone('desk', 'Escrivaninha', 'Escrivaninha em ordem!', 10, 40, [
    [26, 170, 374, 218], // the desk top
    [40, 245, 360, 300], // under the desk
    [26, 290, 374, 434],
  ]),
  zone('bookshelf', 'Estante', 'Estante em ordem!', 10, 45, [
    [34, 60, 366, 94], // the three shelves
    [34, 156, 366, 186],
    [34, 248, 366, 282],
    [26, 325, 374, 434],
  ]),
  zone('wardrobe', 'Guarda-roupa', 'Quarto arrumado!', 10, 50, [
    [34, 90, 366, 198], // the hanging space
    [34, 245, 366, 298], // the drawers
    [26, 325, 374, 434],
  ]),
];
