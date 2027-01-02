// '#' cheio, '+' meia luz, '-' quase apagado, 'x' apaga o que estiver atrás, '.' transparente.
export type Sprite = string[]

const mirror = (half: Sprite): Sprite => half.map((r) => r + [...r.slice(0, -1)].reverse().join(''))

/** A marca: a cara do axolote em silhueta, com as guelras e os olhos vazados. 21x18 */
export const axolotl: Sprite = [
  '..##.............##..',
  '..###...........###..',
  '..####.........####..',
  '..####.........####..',
  '..####.........####..',
  '...####.......####...',
  '...####..###..####...',
  '##..#############..##',
  '#####################',
  '.###################.',
  '....##..#####..##....',
  '.#####..#####..#####.',
  '######..#####..######',
  '...###############...',
  '..#################..',
  '.##.#############.##.',
  '.....###########.....',
  '.......#######.......',
]

/** O rosto do rodapé: [xD] */
export const face: Sprite = [
  '####.....................####',
  '##.........................##',
  '##...##....##....######....##',
  '##...###..###....##...##...##',
  '##....######.....##....##..##',
  '##.....####......##....##..##',
  '##....######.....##....##..##',
  '##...###..###....##...##...##',
  '##...##....##....######....##',
  '##.........................##',
  '####.....................####',
]

/** Losango do prism, 21x31: pedra de cima, vão em V e a ponta de baixo. Direita em meia luz. */
export const gem: Sprite = Array.from({ length: 31 }, (_, y) =>
  Array.from({ length: 21 }, (_, x) => {
    const dx = Math.abs(x - 10)
    const right = x > 10
    const belt = 16 - dx * 0.4 // linha da cintura, mais alta nas pontas
    if (y >= dx * 1.6 && y <= belt) return right ? '+' : '#'
    if (y > belt && y <= 21 - dx * 0.55) return right ? '-' : '+'
    if (y >= 24 - dx * 0.55 && y <= 30 - dx * 1.25) return right ? '+' : '#'
    return '.'
  }).join(''),
)

/** Cara do alt. 23x17 */
export const bot: Sprite = mirror([
  '...........#',
  '..........##',
  '...........#',
  '...........#',
  '..##########',
  '.###########',
  '.##xxxxxxxxx',
  '.##xxxxxxxxx',
  '+##xxxxxxxxx',
  '+##xxxxxxxxx',
  '+##xxxxxxxxx',
  '+##xxxxxxxxx',
  '.##xxxxxxxxx',
  '.##xxxxxxxxx',
  '.###########',
  '..##########',
  '.....+++++++',
])

/** Pasta do f.r.i.d.a.y.: a frente fica por cima do arquivo que cai. 33x17 */
export const folderBack: Sprite = [
  '.+++++++++++.....................',
  '++++++++++++++++++++++++++++++++.',
  '+++++++++++++++++++++++++++++++++',
  '+++++++++++++++++++++++++++++++++',
]
export const folderFront: Sprite = Array.from({ length: 14 }, (_, i) =>
  i === 0 || i === 13 ? '.' + '#'.repeat(31) + '.' : '#' + '-'.repeat(31) + '#',
)
export const file: Sprite = [
  '#######..',
  '#xxxxx##.',
  '#xxxxxxx#',
  '#x+++++x#',
  '#xxxxxxx#',
  '#x+++++x#',
  '#xxxxxxx#',
  '#x+++xxx#',
  '#xxxxxxx#',
  '#########',
]

// Ícones da página, na mesma grade grossa da logo.
export const moon: Sprite = [
  '...####....',
  '..###......',
  '.###.......',
  '.###.......',
  '####.......',
  '####.......',
  '#####......',
  '.######..#.',
  '.#########.',
  '..#######..',
  '....###....',
]
export const sun: Sprite = [
  '.....#.....',
  '.#...#...#.',
  '..#.....#..',
  '....###....',
  '...#####...',
  '##.#####.##',
  '...#####...',
  '....###....',
  '..#.....#..',
  '.#...#...#.',
  '.....#.....',
]
export const pause: Sprite = Array.from({ length: 11 }, () => '.###...###.')
export const resume: Sprite = [
  '.##........',
  '.####......',
  '.######....',
  '.########..',
  '.#########.',
  '.##########',
  '.#########.',
  '.########..',
  '.######....',
  '.####......',
  '.##........',
]
export const arrow: Sprite = ['.######', '.....##', '....#.#', '...#..#', '..#...#', '.#.....', '#......']
