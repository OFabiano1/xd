// Code 39: cada letra são 9 traços alternando barra e vão; 'w' é largo, 'n' é fino.
const CODE: Record<string, string> = {
  '*': 'nwnnwnwnn',
  '.': 'wwnnnnwnn',
  A: 'wnnnnwnnw',
  B: 'nnwnnwnnw',
  D: 'nnnnwwnnw',
  F: 'nnwnwwnnn',
  I: 'nnwnnwwnn',
  X: 'nwnnwnnnw',
}

/** Path das barras, altura 1. Dá pra ler no celular: diz FABI.XD. */
export function barcode(text: string) {
  let x = 0
  let d = ''
  for (const ch of `*${text}*`) {
    ;[...CODE[ch]].forEach((c, i) => {
      const w = c === 'w' ? 3 : 1
      if (i % 2 === 0) d += `M${x} 0h${w}v1h-${w}z`
      x += w
    })
    x += 1
  }
  return { d, width: x - 1 }
}
