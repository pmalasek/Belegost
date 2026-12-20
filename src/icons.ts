import { ink, pen } from './pixels'
import type { Thing } from './world'

const palette: Record<string, string> = {
  '#': ink,
  w: '#fff8d9',
  l: '#d5eef9',
  s: '#91afd5',
  a: '#627bae',
  b: '#3a406b',
  y: '#fff18b',
  g: '#ffbd40',
  o: '#d87328',
  d: '#883c22',
  r: '#c82848',
  R: '#ff4346',
  G: '#b4e657',
  v: '#76bd43',
  f: '#448543',
  c: '#40e8ff',
}

const sprites: Partial<Record<Thing, string[]>> = {
  sword: [
    '............###.',
    '...........#ww#.',
    '..........#wls#.',
    '.........#wls#..',
    '........#wls#...',
    '.......#wls#....',
    '......#wls#.....',
    '..##.#wls#......',
    '.#yg##ls#.......',
    '..#go#a#........',
    '...#yg#.........',
    '..#dd#go#.......',
    '.#od#.#yg#......',
    '.#g#...##.......',
    '.##.............',
    '................',
  ],
  bread: [
    '................',
    '................',
    '....########....',
    '..##yyggggoo##..',
    '.#ygggggggoooo#.',
    '.#ggooogggoooo#.',
    '#yggoooggggoood#',
    '#gggggggggooood#',
    '#gggooooggooood#',
    '#oooooooooooood#',
    '#oddddddddddddo#',
    '.#dddddddddddd#.',
    '..############..',
    '................',
    '................',
    '................',
  ],
  potion: [
    '......####......',
    '.....#oooo#.....',
    '......#dd#......',
    '.....#llll#.....',
    '......#ls#......',
    '.....#lwws#.....',
    '....#lwcccs#....',
    '...#lwcccccs#...',
    '...#lGccccGs#...',
    '...#lGGvvGGs#...',
    '...#lvvvvvvs#...',
    '...#lffffffs#...',
    '....#ffffff#....',
    '.....######.....',
    '................',
    '................',
  ],
  rooster: [
    '....##.##.......',
    '...#Rr#Rr#......',
    '..#rRRRrr#......',
    '...######...##..',
    '..#wwwwws#.#fG#.',
    '.#ww#wwws##vf#..',
    '#ggwwwlls#vf##..',
    '#oo#wwwls#f#fG#.',
    '.#r#wwwlls#hf#..',
    '.#r#wwwwwllsf#..',
    '..#wwwlllllss#..',
    '..#wwllsssss#...',
    '...#lssssss#....',
    '....#######.....',
    '.....#g#.#g#....',
    '....##g#.##g#...',
  ],
  sun: [
    '.......##.......',
    '..#...#yg#...#..',
    '..##..#gg#..##..',
    '...##.####.##...',
    '....##yyyy##....',
    '...#yyggggyy#...',
    '.###yg#gg#gy###.',
    '#yggyg#gg#gyggy#',
    '.###yggggggy###.',
    '...#yg#gg#gy#...',
    '....#yg##gy#....',
    '...##.####.##...',
    '..##..#oo#..##..',
    '..#...#go#...#..',
    '.......##.......',
    '................',
  ],
}

const cache = new Map<Thing, string>()

export function itemIcon(id: Thing): string | null {
  const rows = sprites[id]
  if (!rows || typeof document === 'undefined') return null
  const hit = cache.get(id)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = 16
  canvas.height = 16
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  pen(ctx).sprite(0, 0, rows, palette, 1)
  const url = canvas.toDataURL()
  cache.set(id, url)
  return url
}
