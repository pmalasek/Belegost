import { ink, pen, type Ctx } from './pixels'
import { knight, goblin, chicken } from './actors'
import { wasTaken, type State, type Thing, type Room } from './world'

export const targets: Record<Room, Partial<Record<Thing, number[]>>> = {
  gate: { hero: [79, 77, 41, 44], sign: [18, 73, 43, 42], guard: [151, 58, 50, 59], door: [201, 32, 63, 78] },
  well: { hero: [79, 77, 41, 44], well: [180, 35, 77, 76], rooster: [144, 97, 30, 26], hat: [194, 72, 26, 18] },
  hut: { hero: [79, 77, 41, 44], cauldron: [142, 64, 54, 46], cat: [212, 62, 34, 34], tea: [256, 66, 26, 28] },
  field: { hero: [79, 77, 41, 44], scarecrow: [158, 36, 56, 76], crows: [222, 62, 62, 36] },
  pub: { hero: [79, 77, 41, 44], host: [181, 63, 47, 38], dirtySun: [188, 12, 39, 42] },
  cellar: { hero: [79, 77, 41, 44], rat: [144, 74, 34, 34], jar: [206, 52, 30, 34], crank: [252, 46, 30, 34] },
  mill: { hero: [79, 77, 41, 44], miller: [142, 62, 42, 54], wheel: [208, 36, 66, 72], cloth: [176, 94, 28, 22] },
  yard: { hero: [79, 77, 41, 44], dragon: [145, 31, 147, 87] },
  tower: { hero: [79, 77, 41, 44], logbook: [148, 74, 52, 36], bell: [224, 18, 46, 48] },
}

export function pine(c: Ctx, x: number, y: number, h: number, color: string, highlight?: string) {
  const { rect, random, line } = pen(c, x * 13 + y)
  const w = Math.ceil(h / 22)
  rect(x - w / 2, y - h, w, h, color)
  for (let i = 1; i < h * 0.9; i++) {
    const a = Math.round((i * 0.19 + 2) * (1 - ((i % Math.ceil(h / 7)) / h) * 2)) + random(3)
    const b = y - h + i
    for (const dir of [-1, 1]) {
      const len = Math.max(1, a - random(Math.ceil(a / 2)))
      line(x, b, x + dir * len, b + Math.floor(len * 0.5), color, 2)
      if (highlight && dir === 1 && random(4) === 1) rect(x + len - 2, b + len * 0.5, 3, 1, highlight)
    }
  }
}

function landscape(c: Ctx, t: number) {
  const { rect, oval, random, star, line, glow, poly } = pen(c)
  const sky = ['#171643', '#20205c', '#272871', '#32358a', '#3e459f', '#4e54ac', '#7060bc', '#9d6ec0', '#dc88ab', '#ffc5a0']
  sky.forEach((v, i) => rect(0, i * 8, 320, 8, v))
  for (let i = 0; i < 96; i++) {
    const x = random(320),
      y = random(55)
    star(x, y, ['#939ef2', '#fff7cb', '#8694ec'][(i + Math.floor(t / 3)) % 3], i % 10 === 1 ? 1 : 0)
  }
  glow(72, 29, 52, '#68beff9a')
  oval(72, 29, 17, 17, '#79bbef')
  oval(72, 29, 16, 16, '#c6eeff')
  oval(73, 28, 15, 15, '#fffedb')
  for (const [x, y, a, b] of [
    [66, 22, 3, 2],
    [63, 26, 2, 2],
    [75, 38, 4, 2],
    [70, 36, 2, 1],
    [82, 31, 2, 3],
    [76, 17, 1, 1],
  ])
    oval(x, y, a, b, '#dcf2ea')
  for (let i = 0; i < 17; i++) {
    const x = random(320),
      y = random(36) + 13
    for (let k = 0; k < 6; k++) rect(x + random(25), y + random(4), random(25) + 3, 1 + random(2), '#afa2fb50')
  }
  for (const [x, y] of [
    [93, 24],
    [109, 18],
    [101, 32],
  ]) {
    const d = t % 3 === 0 ? 1 : -1
    line(x - 4, y + d, x, y + 1, ink)
    line(x, y + 1, x + 4, y + d, ink)
    rect(x - 1, y, 3, 3, ink)
  }
  for (let j = 0; j < 2; j++) {
    for (let x = -15; x < 345; x += random(33) + 17) {
      const y = 40 + random(18) + j * 15
      const color = j ? '#343361' : '#565098'
      poly([x - 42, 91, x - 8, y + 7, x, y, x + 12, y + 13, x + 19, y + 16, x + 46, 91], color)
      poly([x, y, x + 12, y + 13, x + 19, y + 16, x + 46, 91, x + 8, 91, x + 5, y + 14, x + 1, y + 11, x + 4, y + 11], j ? '#262653' : '#393b80')
      if (!j) poly([x - 14, y + 14, x, y, x + 11, y + 12, x + 3, y + 8, x + 4, y + 11, x - 2, y + 7, x - 8, y + 12, x - 6, y + 9], '#b1a3e2')
    }
  }
  for (let j = 0; j < 3; j++) {
    for (let x = 0; x < 320; x += 2 + random(6)) {
      pine(c, x, 92 + j * 5, random(17) + 11 + j * 3 + Math.floor(Math.max(0, 39 - x) * 1.2), ['#292b58', '#1b2146', '#121835'][j])
    }
  }
  for (const [x, h] of [
    [36, 72],
    [11, 115],
    [306, 100],
    [290, 78],
  ])
    pine(c, x, 107, h, '#101327', '#253057')
}

function ground(c: Ctx, inside = false) {
  const { rect, random, poly } = pen(c)
  rect(0, 94, 320, 46, inside ? '#39334b' : '#22403f')
  if (!inside) {
    for (let i = 0; i < 2800; i++) {
      const x = random(320),
        y = random(53) + 89
      rect(x, y, random(6) + 1, random(3) + 1, ['#122337', '#142e37', '#2d5541', '#467645', '#6f963f'][random(5)])
    }
    poly([0, 105, 66, 103, 145, 111, 200, 94, 256, 94, 232, 111, 320, 119, 320, 132, 215, 124, 170, 140, 51, 140, 112, 122, 0, 110], '#927152')
    poly([0, 107, 130, 114, 200, 98, 253, 98, 212, 114, 320, 122, 320, 128, 205, 120, 143, 141, 74, 141, 138, 121], '#bb9061')
  }
  for (let i = 0; i < 550; i++) {
    const x = random(320),
      y = 98 + random(43)
    if (inside) rect(x, y, random(16) + 2, 2, ['#252239', '#454056', '#56455b'][random(3)])
    else if (
      (y >= 112 && Math.abs(x - (186 - (y - 112) * 2.5)) < 40) ||
      (y < 112 && x > 211 && x < 228) ||
      (x < 130 && y > 104 && y < 111) ||
      (x > 220 && y > 120 && y < 127)
    )
      rect(x, y, random(7) + 1, 1, ['#dca76e', '#805348', '#a07c59', '#efbd77'][random(4)])
  }
}

function bush(c: Ctx, x: number, y: number, size: number) {
  const { oval, rect, random } = pen(c, x * 9)
  for (let i = 0; i < 30; i++) {
    const u = x + random(size * 2) - size,
      v = y - random(size)
    const r = 3 + random(6)
    oval(u, v, r, r, '#10172b')
    oval(u, v - 2, r - 1, r - 2, ['#152c36', '#21453c', '#183639'][random(3)])
    for (let j = 0; j < 5; j++) rect(u + random(r) - r / 2, v - r + random(4), random(4) + 1, 1 + random(2), ['#497738', '#639943', '#2a5941'][random(3)])
  }
}

function foreground(c: Ctx, t: number) {
  const { rect, oval, line, random, star } = pen(c)
  for (const [x, y, r] of [
    [8, 101, 17],
    [51, 99, 9],
    [135, 98, 11],
    [308, 102, 24],
    [8, 142, 32],
    [302, 145, 30],
  ])
    bush(c, x, y, r)
  for (let i = 0; i < 95; i++) {
    const x = random(320),
      y = random(15) + 128
    if (x > 65 && x < 220) continue
    for (let j = -1; j < 2; j++) line(x, y, x + j * 2, y - random(5) - 1, ['#152539', '#325744', '#63923b'][random(3)])
  }
  for (const [x, y, r] of [
    [22, 131, 5],
    [34, 135, 3],
    [287, 128, 4],
    [276, 132, 3],
    [67, 108, 3],
    [297, 104, 3],
  ]) {
    rect(x - 2, y - r, 4, r + 1, ink)
    rect(x - 1, y - r, 2, r, '#fff4bf')
    oval(x, y - r, r + 1, 3, ink)
    oval(x, y - r - 1, r, 2, '#ee3949')
    rect(x - 2, y - r - 2, 2, 2, '#fff1c8')
    rect(x + 1, y - r - 1, 1, 1, '#ffbba0')
  }
  for (let i = 0; i < 20; i++) {
    const x = random(315),
      y = random(24) + 89
    if (x > 70 && x < 275) continue
    star(x, y + Math.round(Math.sin(t / 2 + i) * 2), '#ffed76', t % 9 === i % 9 ? 1 : 0)
  }
}

function masonry(c: Ctx, x: number, y: number, w: number, h: number, light = false) {
  const { rect, random } = pen(c, x)
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  rect(x, y, w, h, '#191931')
  for (let j = 0; j < h; j += 9) {
    for (let i = j % 2 ? -9 : 0; i < w; i += 18) {
      const X = x + i,
        Y = y + j
      rect(X, Y, 17, 8, light ? '#51516d' : '#292940')
      rect(
        X + 1,
        Y,
        16,
        7,
        (light ? ['#848199', '#9b8da0', '#74748e'] : ['#424460', '#525272', '#484966', '#363954'])[random(light ? 3 : 4)],
      )
      rect(X + 1, Y, 14, 1, light ? '#beb2af' : '#626682')
      rect(X + 1, Y + 1, 1, 4, light ? '#ac9fa6' : '#595a73')
      rect(X + random(12) + 2, Y + 2 + random(4), random(4) + 1, 1, light ? '#6c647a' : '#32354f')
      rect(X + 13, Y + 6, 3, 1, light ? '#605972' : '#323549')
    }
  }
  c.restore()
}

function torch(c: Ctx, x: number, y: number, t: number) {
  const { glow, rect, oval, poly } = pen(c)
  rect(x - 2, y, 5, 16, ink)
  rect(x - 1, y, 2, 14, '#98442a')
  rect(x - 4, y, 9, 4, ink)
  rect(x - 3, y + 1, 7, 1, '#ef9540')
  glow(x, y - 4, 31, '#ff6116c9')
  glow(x, y - 4, 17, '#ff9b14b0')
  const d = (t % 3) - 1
  oval(x, y - 4, 4, 4, '#f66010')
  poly([x - 4, y - 4, x - 2, y - 13, x, y - 9, x + 2 + d, y - 16, x + 4, y - 4], '#ff6d13')
  oval(x, y - 4, 3, 3, '#ffbe16')
  poly([x - 2, y - 3, x + 1 - d, y - 11, x + 2, y - 3], '#ffe736')
  oval(x, y - 3, 1, 3, '#ffffb3')
  for (let i = 0; i < 3; i++) rect(x + ((t * 3 + 5 * i) % 9) - 4, y - 12 - ((t + i * 3) % 11), 1, 2, '#ffcd6c')
}

function castle(c: Ctx, t: number, open: boolean) {
  const { rect, oval, random, line, poly } = pen(c)
  rect(129, 9, 2, 19, ink)
  poly([128, 9, 118, 8, 109, 12, 115, 13, 111, 17, 119, 16, 128, 14], '#c62546')
  line(117, 10, 127, 9, '#fe5850')
  masonry(c, 112, 28, 38, 60)
  for (let x = 109; x < 150; x += 12) masonry(c, x, 21, 8, 9)
  rect(109, 28, 46, 2, '#72718d')
  rect(109, 30, 46, 3, '#27263f')
  rect(123, 40, 5, 11, ink)
  rect(124, 41, 2, 9, '#ffaa30')
  rect(143, 0, 177, 99, ink)
  masonry(c, 146, 0, 174, 98)
  masonry(c, 148, 0, 18, 98, true)
  rect(166, 0, 4, 97, '#18182a')
  masonry(c, 284, 0, 21, 100, true)
  rect(281, 0, 3, 98, '#29243c')
  for (const x of [157, 295]) {
    poly([x - 7, 0, x + 7, 0, x + 7, 37, x, 46, x - 7, 37], ink)
    poly([x - 6, 0, x + 6, 0, x + 6, 36, x, 43, x - 6, 36], '#7c1833')
    poly([x - 5, 0, x + 3, 0, x + 3, 37, x, 41, x - 5, 36], '#bf2443')
    line(x - 5, 0, x - 5, 36, '#ff7755')
    poly([x, 15, x + 5, 23, x, 32, x - 5, 23], '#ffb848')
    poly([x, 20, x + 2, 23, x, 28, x - 2, 23], '#ad2a38')
  }
  c.save()
  c.beginPath()
  c.rect(180, 0, 100, 99)
  c.clip()
  oval(229, 62, 47, 49, ink)
  c.restore()
  rect(182, 61, 95, 38, ink)
  for (const x of [184, 261]) masonry(c, x, 57, 14, 42, true)
  for (let i = 0; i < 13; i++) {
    const point = (j: number, r: number) => [
      229 + Math.round(Math.cos(Math.PI + (j * Math.PI) / 13) * r),
      60 + Math.round(Math.sin(Math.PI + (j * Math.PI) / 13) * r),
    ]
    const r = i === 6 ? 49 : 45
    poly([...point(i, 32), ...point(i, r), ...point(i + 1, r), ...point(i + 1, 32)], '#48425a')
    poly([...point(i, 34), ...point(i, r), ...point(i + 0.93, r), ...point(i + 0.93, 34)], i % 2 ? '#8f8091' : '#a0919b')
    const [x, y] = point(i, r),
      [a, b] = point(i + 0.9, r)
    line(x, y, a, b, '#d7bdac')
  }
  for (const x of [181, 258]) {
    rect(x, 56, 20, 6, ink)
    rect(x + 1, 56, 18, 4, '#938197')
    rect(x, 56, 20, 1, '#ddb29b')
    rect(x, 93, 20, 7, '#473f54')
    rect(x, 93, 20, 2, '#958190')
  }
  rect(200, 59, 59, 40, '#080818')
  oval(229, 60, 29, 29, '#080818')
  if (!open) {
    for (let i = 0; i < 56; i++) {
      const y = 62 - Math.round(Math.sqrt(28 * 28 - (i - 28) ** 2))
      rect(i + 201, y, 1, 98 - y, i === 28 ? '#1e1422' : ['#371e29', '#b66535', '#87422b', '#79412f', '#89482c', '#67312a', '#532526'][i % 7])
    }
    for (let i = 0; i < 100; i++) rect(202 + random(55), 52 + random(39), 1, random(6) + 1, '#33182365')
    for (const x of [201, 234])
      for (const y of [55, 84]) {
        rect(x, y, 24, 5, ink)
        rect(x, y, 24, 1, '#898093')
        rect(x, y + 1, 24, 2, '#433949')
        for (let j = 0; j < 3; j++) rect(x + 3 + j * 8, y + 2, 1, 1, '#ffd989')
      }
    for (const x of [221, 237]) {
      oval(x, 71, 5, 5, ink)
      oval(x, 71, 4, 4, '#ca7227')
      oval(x, 71, 3, 3, '#401f2c')
      rect(x - 2, 65, 5, 5, ink)
      rect(x - 1, 66, 3, 3, '#ffc347')
      rect(x - 2, 74, 4, 1, '#ffbf3f')
    }
  } else {
    for (let i = 0; i < 4; i++) rect(201, 83 + i * 4, 57, 2, '#5b4856')
    rect(223, 57, 4, 2, '#ffe900')
    rect(232, 57, 4, 2, '#ffe900')
  }
  for (let i = 0; i < 68; i++) {
    const x = 141 + random(180),
      y = random(14) - 6
    const h = random(16) + (x < 190 || x > 265 ? 8 : 0)
    line(x, y, x - 1, y + h, '#193134')
    for (let j = 0; j < h; j += 3) rect(x - random(4), y + j, 2 + random(4), 2, ['#284b40', '#477039', '#647f38'][random(3)])
  }
  torch(c, 174, 63, t)
  torch(c, 283, 63, t + 1)
}

function sign(c: Ctx) {
  const { poly, line, rect, oval } = pen(c)
  oval(39, 112, 13, 2, '#172230')
  line(36, 74, 40, 109, ink, 5)
  line(37, 74, 41, 110, '#77412a', 3)
  for (let i = 0; i < 2; i++) {
    c.save()
    c.translate(38, 85 + i * 11)
    c.scale(i ? -1 : 1, 1)
    poly([-21, 1, -14, -6, 16, -7, 16, 5, -14, 7], ink)
    poly([-19, 1, -13, -5, 15, -6, 15, 3, -13, 5], '#a95228')
    poly([-18, 1, -12, -4, 14, -5, 14, 1, -13, 4], '#d28338')
    line(-12, -4, 14, -5, '#ffcf6a')
    line(-11, 0, 6, -1, '#4e2321', 2)
    line(-12, 0, -9, -3, '#4e2321')
    line(-12, 0, -9, 3, '#4e2321')
    rect(11, -1, 2, 2, '#593225')
    c.restore()
  }
}

function drawStrawHat(c: Ctx, x: number, y: number) {
  const { oval, rect } = pen(c)
  oval(x, y + 3, 12, 4, ink)
  oval(x, y + 2, 11, 3, '#e7b13c')
  oval(x, y + 1, 9, 2, '#ffe47d')
  oval(x, y - 2, 6, 4, ink)
  oval(x, y - 2, 5, 3, '#e7b13c')
  rect(x - 5, y - 1, 10, 2, '#c82848')
}

function well(c: Ctx, s: State, t: number) {
  const { rect, poly, oval, line } = pen(c)
  oval(215, 111, 43, 5, '#1216309a')
  masonry(c, 183, 85, 66, 26, true)
  oval(216, 84, 34, 6, '#a498a8')
  oval(216, 84, 30, 4, '#1d1b32')
  for (const x of [187, 240]) {
    rect(x, 49, 6, 40, ink)
    rect(x + 1, 49, 4, 39, '#864326')
    rect(x + 1, 49, 1, 39, '#dd9b62')
  }
  rect(184, 63, 69, 4, '#523029')
  rect(184, 63, 69, 1, '#efa65e')
  // Crank on right post once fixed
  if (s.flags.wellFixed) {
    rect(252, 63, 5, 3, ink)
    rect(253, 64, 3, 1, '#d5eef9')
    rect(255, 64, 3, 11, ink)
    rect(256, 65, 1, 9, '#91afd5')
    rect(255, 73, 8, 4, ink)
    rect(256, 74, 6, 2, '#d87328')
  }
  rect(213, 62, 2, 23, '#d7ad6f')
  for (let i = 0; i < 5; i++) line(209 + 3 * i, 61, 210 + 3 * i, 68, '#edc487', 2)
  for (let i = 0; i < 4; i++) {
    const w = 20 + i * 6,
      y = 31 + i * 6
    poly([216 - w, y, 216 + w, y, 223 + w, y + 8, 209 - w, y + 8], ink)
    poly([216 - w, y, 216 + w, y, 221 + w, y + 6, 211 - w, y + 6], '#983245')
    rect(216 - w, y, w * 2, 2, '#e76044')
  }
  if (s.flags.wellFixed && !wasTaken(s, 'hat')) {
    drawStrawHat(c, 207, 81)
  }
  torch(c, 248, 81, t)
}

function pub(c: Ctx, s: State, t: number) {
  const { rect, oval, poly } = pen(c)
  masonry(c, 0, 0, 320, 99)
  for (let x = 0; x < 320; x += 82) {
    rect(x, 0, 10, 102, ink)
    rect(x + 1, 0, 7, 100, '#623128')
    rect(x + 1, 0, 2, 99, '#ab5833')
    torch(c, x + 3, 54, t + x)
  }
  for (const x of [21, 101, 268])
    for (const y of [26, 54]) {
      rect(x, y, 47, 5, ink)
      rect(x, y, 47, 2, '#d18349')
      for (let i = 0; i < 5; i++) {
        const X = x + 3 + i * 8,
          h = 6 + ((i + y + x) % 4)
        rect(X + 2, y - h - 5, 2, 6, '#ffb96a')
        rect(X, y - h, 6, h, ['#c33340', '#399b76', '#5a76bb'][i % 3])
        rect(X + 1, y - h, 1, 4, '#ffd3a0')
      }
    }
  if (!s.flags.sunGiven) {
    for (let i = 0; i < 8; i++) {
      c.save()
      c.translate(207, 34)
      c.rotate((Math.PI * i) / 4)
      poly([-4, -11, 0, -20, 4, -11], '#9a773c')
      c.restore()
    }
    oval(207, 34, 13, 13, '#5d4935')
    oval(207, 34, 12, 12, '#a98945')
    // Soot smudges
    oval(203, 30, 5, 4, '#2a2433aa')
    oval(212, 37, 4, 3, '#2a2433aa')
    rect(201, 31, 2, 4, ink)
    rect(211, 31, 2, 4, ink)
    rect(204, 38, 5, 1, ink)
  }
  goblin(c, 202, 105, t, true, true)
  rect(140, 95, 160, 20, ink)
  for (let x = 142; x < 299; x += 7) rect(x, 97, 6, 16, '#894028')
  rect(137, 91, 165, 7, ink)
  rect(138, 92, 163, 4, '#c07337')
  rect(138, 92, 163, 1, '#ffca73')
  for (const x of [156, 241, 269]) {
    rect(x, 81, 12, 10, '#ffc140')
    rect(x - 1, 79, 14, 4, '#fff8cd')
    rect(x, 82, 3, 5, '#fff8cd')
  }
  // Wooden cellar trapdoor on lower floor
  poly([120, 124, 196, 124, 204, 136, 112, 136], ink)
  poly([122, 125, 194, 125, 201, 135, 115, 135], '#6b3b28')
  rect(126, 129, 64, 1, '#43221a')
  oval(158, 131, 4, 2, '#ffbd40')
}

function hut(c: Ctx, s: State, t: number) {
  const { rect, oval, poly, glow, line } = pen(c)
  // Cozy dark-wood herbalist wall
  rect(0, 0, 320, 98, '#2b1f2f')
  for (let y = 0; y < 98; y += 12) {
    rect(0, y, 320, 10, y % 24 === 0 ? '#3e2934' : '#35222f')
    rect(0, y + 10, 320, 2, '#1f1524')
  }
  // Window with night sky & moonbeams
  rect(26, 18, 42, 40, ink)
  rect(28, 20, 38, 36, '#1f235e')
  oval(48, 30, 6, 6, '#fff7cb')
  rect(46, 20, 2, 36, '#5f3728')
  rect(28, 37, 38, 2, '#5f3728')
  // Hanging dried herbs from rafters
  for (let i = 0; i < 6; i++) {
    const hx = 92 + i * 38
    line(hx, 0, hx, 14, '#c49d62')
    oval(hx, 19, 5, 7, ['#4f8545', '#769a44', '#8e6ab0'][i % 3])
    oval(hx - 2, 23, 3, 4, '#2d5738')
    oval(hx + 2, 22, 3, 4, '#b4d657')
  }
  // Hearth + glowing fire under cauldron
  rect(134, 48, 70, 52, ink)
  masonry(c, 136, 50, 66, 48)
  rect(144, 62, 50, 36, '#120d1c')
  glow(169, 98, 34, '#ff681a99')
  const flick = t % 3
  poly([154, 102, 162, 88 - flick, 169, 96, 176, 86 + flick, 184, 102], '#ff6d13')
  poly([159, 102, 166, 92, 171, 97, 175, 91, 180, 102], '#ffe736')

  // Bubbling copper cauldron
  const brewColor = s.flags.potionBrewed
    ? '#40e8ff'
    : s.flags.cauldronPickles && !s.flags.cauldronMask
      ? '#7ce66e'
      : s.flags.cauldronMask
        ? '#c77dff'
        : '#5cb87a'
  oval(169, 86, 20, 14, ink)
  oval(169, 85, 18, 12, '#693c30')
  oval(166, 84, 11, 7, '#99583e')
  oval(169, 75, 16, 4, ink)
  oval(169, 75, 14, 3, brewColor)
  // Animated rising bubbles
  for (let i = 0; i < 3; i++) {
    const by = 71 - ((t * 2 + i * 5) % 14)
    const bx = 162 + i * 7 + ((t + i) % 3) - 1
    oval(bx, by, 2, 2, brewColor)
  }

  // Wooden counter on right
  rect(206, 88, 104, 24, ink)
  rect(208, 90, 100, 20, '#6d3c28')
  rect(204, 84, 108, 6, ink)
  rect(205, 85, 106, 4, '#b86d37')
  rect(205, 85, 106, 1, '#f4b96c')

  // Talking black cat with golden monocle & red scarf!
  const cx = 228,
    cy = 78
  // Tail wag
  const tailD = t % 6 < 3 ? -2 : 2
  line(cx + 10, cy + 4, cx + 16, cy - 6 + tailD, ink, 4)
  line(cx + 10, cy + 4, cx + 16, cy - 6 + tailD, '#222136', 2)
  oval(cx, cy, 10, 8, ink)
  oval(cx, cy, 9, 7, '#222136')
  oval(cx - 2, cy - 9, 8, 7, ink)
  oval(cx - 2, cy - 9, 7, 6, '#222136')
  // Ears
  poly([cx - 8, cy - 12, cx - 6, cy - 19, cx - 2, cy - 14], '#222136')
  poly([cx + 4, cy - 12, cx + 3, cy - 19, cx - 1, cy - 14], '#222136')
  // Eyes + golden monocle
  if (t % 14 !== 0) {
    rect(cx - 6, cy - 10, 3, 2, '#ffe84d')
    rect(cx, cy - 10, 3, 2, '#ffe84d')
  }
  oval(cx + 1, cy - 9, 3, 3, '#ffbd40')
  rect(cx + 1, cy - 10, 1, 2, '#40e8ff')
  // Red scarf
  rect(cx - 8, cy - 3, 13, 3, '#c82848')
  rect(cx - 8, cy, 4, 5, '#ff4346')

  // Chamomile teapot on right side of counter
  if (!wasTaken(s, 'tea')) {
    const tx = 268,
      ty = 78
    oval(tx, ty, 8, 7, ink)
    oval(tx, ty, 7, 6, '#40b8d8')
    oval(tx - 2, ty - 2, 3, 2, '#a8f2ff')
    rect(tx - 4, ty - 8, 8, 3, ink)
    rect(tx - 3, ty - 7, 6, 2, '#ffcf56')
    line(tx + 7, ty - 1, tx + 11, ty - 5, '#40b8d8', 2)
    // Steam wisps
    const st = t % 4
    rect(tx - 1, ty - 12 - st, 1, 3, '#ffffffaa')
    rect(tx + 2, ty - 14 - ((t + 2) % 4), 1, 3, '#ffffff88')
  }
}

function field(c: Ctx, s: State, t: number) {
  const { rect, oval, poly, line } = pen(c)
  // Rustic wooden fence across clearing
  for (let x = 36; x < 300; x += 28) {
    rect(x, 78, 5, 24, ink)
    rect(x + 1, 79, 3, 22, '#7d4a2f')
  }
  rect(30, 84, 272, 4, ink)
  rect(31, 85, 270, 2, '#a8653c')
  rect(30, 94, 272, 4, ink)
  rect(31, 95, 270, 2, '#8b5130')

  // Pumpkins in patch
  for (const [px, py] of [
    [130, 108],
    [214, 110],
    [258, 106],
  ]) {
    oval(px, py, 9, 6, ink)
    oval(px, py, 8, 5, '#e87a24')
    oval(px, py, 4, 5, '#ffa63b')
    rect(px - 1, py - 8, 2, 4, '#448543')
  }

  // Scarecrow in center
  const sx = 184,
    sy = 104
  const wave = s.flags.scarecrowHappy ? (t % 4 < 2 ? -4 : 4) : 0
  // Pole
  rect(sx - 2, sy - 58, 5, 62, ink)
  rect(sx - 1, sy - 57, 3, 60, '#7d4a2f')
  // Crossbar arms
  line(sx - 24, sy - 38 + wave, sx + 24, sy - 38 - wave, ink, 5)
  line(sx - 23, sy - 38 + wave, sx + 23, sy - 38 - wave, '#a8653c', 3)
  // Straw tufts at hands
  for (const [hx, hy] of [
    [sx - 25, sy - 38 + wave],
    [sx + 25, sy - 38 - wave],
  ]) {
    rect(hx - 3, hy - 2, 6, 4, '#ffcf56')
  }
  // Patched shirt
  poly([sx - 14, sy - 42, sx + 14, sy - 42, sx + 17, sy - 14, sx - 17, sy - 14], ink)
  poly([sx - 12, sy - 40, sx + 12, sy - 40, sx + 15, sy - 16, sx - 15, sy - 16], '#48609c')
  rect(sx - 7, sy - 30, 8, 8, '#c85848')
  rect(sx + 3, sy - 24, 6, 6, '#d89c38')
  // Burlap head
  oval(sx, sy - 50, 10, 10, ink)
  oval(sx, sy - 50, 9, 9, '#d8b27c')
  rect(sx - 4, sy - 52, 2, 2, ink)
  rect(sx + 2, sy - 52, 2, 2, ink)
  if (s.flags.scarecrowHappy) {
    // Happy smile + straw hat!
    line(sx - 4, sy - 46, sx + 4, sy - 46, ink)
    drawStrawHat(c, sx, sy - 60)
  } else {
    // Grumpy mouth + protest placard + scary mask under arm
    rect(sx - 4, sy - 46, 8, 2, ink)
    // Protest sign
    rect(sx - 30, sy - 30, 26, 15, ink)
    rect(sx - 29, sy - 29, 24, 13, '#fff4dc')
    rect(sx - 26, sy - 26, 18, 2, '#c82848')
    rect(sx - 26, sy - 22, 14, 2, ink)
    // Spooky mask tucked under right arm
    oval(sx + 14, sy - 28, 6, 7, ink)
    oval(sx + 14, sy - 28, 5, 6, '#d87328')
    rect(sx + 12, sy - 30, 2, 2, '#fff8d9')
    rect(sx + 16, sy - 30, 2, 2, '#fff8d9')
  }

  // 3 cheeky crows playing cards on the fence (until scarecrow gets his hat!)
  if (!s.flags.scarecrowHappy) {
    for (const [i, [cx, cy]] of [
      [232, 76],
      [254, 74],
      [274, 76],
    ].entries()) {
      const hop = (t + i) % 6 === 0 ? -2 : 0
      oval(cx, cy + hop, 7, 5, ink)
      oval(cx, cy + hop, 6, 4, '#24253e')
      oval(cx - 4, cy - 4 + hop, 4, 4, '#24253e')
      rect(cx - 9, cy - 4 + hop, 4, 2, '#ffbd40')
      rect(cx - 5, cy - 5 + hop, 1, 1, '#fff8d9')
    }
    // Tiny playing cards on fence rail
    rect(242, 81, 5, 4, '#fff8d9')
    rect(249, 80, 5, 4, '#fff8d9')
    rect(244, 82, 1, 2, '#c82848')
  }
}

function cellar(c: Ctx, s: State, t: number) {
  const { rect, oval, poly, line } = pen(c)
  // Vaulted cellar stone wall
  masonry(c, 0, 0, 320, 98)
  // Wooden stairs up on the left
  for (let i = 0; i < 6; i++) {
    rect(12 + i * 7, 88 - i * 11, 26, 6, ink)
    rect(13 + i * 7, 89 - i * 11, 24, 4, '#8d4c2c')
  }
  torch(c, 92, 46, t)
  torch(c, 286, 46, t + 2)

  // Giant oak barrels in background
  for (const bx of [118, 166]) {
    oval(bx, 82, 22, 26, ink)
    oval(bx, 82, 20, 24, '#7d4128')
    oval(bx - 4, 82, 12, 22, '#9e5734')
    rect(bx - 21, 70, 42, 3, '#3c4058')
    rect(bx - 21, 90, 42, 3, '#3c4058')
  }

  // Bespectacled union rat sitting on barrel!
  const rx = 160,
    ry = 86
  // Curly tail
  line(rx + 9, ry + 4, rx + 18, ry + 1, '#e89eb0', 2)
  oval(rx, ry, 10, 7, ink)
  oval(rx, ry, 9, 6, '#84869e')
  oval(rx - 7, ry - 4, 6, 5, '#9b9db8')
  oval(rx - 4, ry - 9, 3, 3, '#e89eb0')
  oval(rx - 9, ry - 9, 3, 3, '#e89eb0')
  // Wire glasses
  oval(rx - 9, ry - 5, 2, 2, '#ffcf56')
  oval(rx - 5, ry - 5, 2, 2, '#ffcf56')
  // Tiny clipboard
  rect(rx + 2, ry - 6, 7, 9, '#d89b52')
  rect(rx + 3, ry - 5, 5, 7, '#fff8d9')

  // Wooden shelf with big pickle jar
  rect(196, 82, 54, 5, ink)
  rect(197, 83, 52, 3, '#a86034')
  const jx = 220,
    jy = 68
  rect(jx - 10, jy - 11, 20, 24, ink)
  rect(jx - 9, jy - 10, 18, 22, '#a7e2f2')
  // Green pickles inside
  if (!s.flags.jarOpened) {
    for (const [px, py] of [
      [jx - 4, jy - 2],
      [jx + 3, jy],
      [jx - 2, jy + 5],
      [jx + 4, jy - 5],
    ])
      oval(px, py, 3, 5, '#5ca842')
    rect(jx - 10, jy - 14, 20, 4, '#ffbd40')
  } else {
    // Open empty jar with tilted lid
    rect(jx - 8, jy + 2, 16, 9, '#6cb85288')
    poly([jx - 10, jy - 15, jx + 8, jy - 20, jx + 9, jy - 16, jx - 9, jy - 11], '#ffbd40')
  }

  // Iron well crank hanging on wall hook
  if (!wasTaken(s, 'crank')) {
    rect(264, 52, 4, 4, '#ffbd40')
    rect(261, 56, 8, 3, ink)
    rect(262, 57, 6, 1, '#d5eef9')
    rect(265, 58, 4, 15, ink)
    rect(266, 59, 2, 13, '#91afd5')
    rect(266, 70, 10, 5, ink)
    rect(267, 71, 8, 3, '#d87328')
  }
}

function mill(c: Ctx, s: State, t: number) {
  const { rect, oval, poly, line } = pen(c)
  // Mill stream on right
  rect(200, 96, 120, 44, '#1b3e6e')
  for (let i = 0; i < 8; i++) {
    const wx = 206 + ((i * 15 + (s.flags.millFixed ? t * 4 : t)) % 108)
    rect(wx, 104 + (i % 4) * 8, 12, 2, '#62b8e8')
  }
  // Wooden mill building
  rect(192, 18, 128, 82, ink)
  masonry(c, 194, 48, 124, 50, true)
  // Timber-framed upper floor
  rect(194, 20, 124, 30, '#d8c5a8')
  for (let x = 194; x <= 314; x += 30) rect(x, 20, 5, 30, '#6a3b26')
  rect(194, 20, 124, 4, '#6a3b26')
  rect(194, 46, 124, 4, '#6a3b26')
  // Sloped red roof
  poly([184, 22, 256, 2, 320, 22], ink)
  poly([188, 21, 256, 5, 318, 21], '#983245')
  // Warm window
  rect(274, 28, 18, 14, ink)
  rect(276, 30, 14, 10, '#ffcf56')

  // Big waterwheel!
  const wx = 240,
    wy = 72
  const angle = s.flags.millFixed ? (t * Math.PI) / 8 : 0.2
  oval(wx, wy, 28, 28, ink)
  oval(wx, wy, 26, 26, '#6e3a24')
  oval(wx, wy, 20, 20, '#2a223a')
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * Math.PI) / 4
    const x2 = Math.round(wx + Math.cos(a) * 27)
    const y2 = Math.round(wy + Math.sin(a) * 27)
    line(wx, wy, x2, y2, '#a95c32', 3)
  }
  oval(wx, wy, 7, 7, ink)
  oval(wx, wy, 5, 5, '#d89b52')

  // Tangled rope jamming the wheel (if not yet cut!)
  if (!s.flags.millFixed) {
    line(wx - 24, wy - 6, wx + 18, wy + 18, '#e8c474', 3)
    line(wx - 14, wy + 18, wx + 22, wy - 10, '#c89b4b', 3)
    oval(wx - 2, wy + 2, 8, 6, '#e8c474')
  } else {
    // Water splashes from turning wheel
    for (let i = 0; i < 4; i++) {
      const sy = 94 - ((t * 3 + i * 4) % 10)
      rect(wx - 16 + i * 10, sy, 3, 2, '#c8f0ff')
    }
  }

  // Flour sacks + polishing cloth
  oval(184, 105, 14, 10, ink)
  oval(184, 104, 12, 9, '#d8c8a8')
  oval(198, 108, 11, 8, '#c5b494')
  if (s.flags.millFixed && !wasTaken(s, 'cloth')) {
    rect(178, 96, 16, 10, ink)
    rect(179, 97, 14, 8, '#fff8e8')
    rect(181, 99, 10, 2, '#91afd5')
    rect(181, 102, 8, 2, '#d5eef9')
  }

  // Flour-dusted Miller
  const mx = 160,
    my = 108
  const bob = t % 8 < 4 ? 0 : 1
  oval(mx, my + 2, 14, 3, '#15132699')
  // Tunic & flour apron
  rect(mx - 9, my - 26 + bob, 18, 24, ink)
  rect(mx - 8, my - 25 + bob, 16, 22, '#8d5b3e')
  rect(mx - 6, my - 22 + bob, 12, 18, '#eee6d8')
  // Head & miller cap
  oval(mx, my - 33 + bob, 8, 8, ink)
  oval(mx, my - 33 + bob, 7, 7, '#f4c79c')
  rect(mx - 4, my - 35 + bob, 2, 2, ink)
  rect(mx + 2, my - 35 + bob, 2, 2, ink)
  oval(mx, my - 40 + bob, 9, 4, '#fff8e8')
}

function dragon(c: Ctx, s: State, t: number) {
  const { oval, poly, rect, line } = pen(c)
  for (let i = 0; i < 7; i++) poly([220 + i * 11, 91, 226 + i * 11, 65 + i * 3, 230 + i * 11, 90], '#ffc13c')
  oval(244, 97, 56, 17, ink)
  oval(244, 97, 54, 15, '#22915e')
  oval(222, 90, 35, 28, ink)
  oval(222, 90, 33, 26, '#2fb472')
  oval(208, 94, 20, 21, '#ffd568')
  poly([230, 78, 243, 40, 284, 64, 263, 63, 270, 77, 252, 71, 254, 86], ink)
  poly([233, 76, 244, 44, 274, 60, 258, 59, 265, 73, 249, 67, 252, 82], '#d74c52')
  c.save()
  c.translate(0, t % 8 < 4 ? 0 : 1)
  oval(196, 67, 36, 24, ink)
  oval(196, 67, 34, 22, '#43ca72')
  for (const x of [170, 191]) {
    oval(x, 59, 10, 12, ink)
    oval(x, 59, 9, 10, '#fffcdc')
    oval(x - 2, 60, 4, 6, ink)
    rect(x - 4, 56, 2, 2, 'white')
    rect(x - 9, 51, 19, 6, '#42bd74')
  }
  oval(173, 78, 31, 12, ink)
  oval(173, 77, 30, 10, '#70db72')
  oval(153, 76, 3, 2, ink)
  oval(163, 76, 3, 2, ink)
  for (const x of [156, 187]) poly([x, 87, x + 3, 96, x + 6, 87], '#fff4c0')
  poly([166, 46, 189, 22, 231, 23, 245, 41, 219, 34, 224, 50], '#ed3d62')
  for (let x = 179; x < 213; x += 11) rect(x, 34, 3, 4, 'white')
  line(165, 43, 219, 46, '#fff4dc', 6)
  oval(245, 42, 6, 6, 'white')
  c.restore()

  // Steaming chamomile teacup once tea has been given!
  if (s.flags.teaGiven) {
    rect(152, 102, 12, 9, ink)
    rect(153, 103, 10, 7, '#40b8d8')
    rect(155, 96 - (t % 4), 1, 3, '#ffffffaa')
    rect(159, 94 - ((t + 2) % 4), 1, 3, '#ffffff88')
  }
}

function tower(c: Ctx, s: State, t: number) {
  const { rect, oval, poly } = pen(c)
  // Panoramic battlements over starry sky
  masonry(c, 0, 74, 320, 26, true)
  for (let x = 4; x < 316; x += 36) {
    masonry(c, x, 58, 22, 16, true)
    rect(x, 58, 22, 2, '#d7bdac')
  }
  torch(c, 34, 62, t)
  torch(c, 286, 62, t + 1)

  // Wooden desk with shift logbook
  rect(148, 86, 52, 24, ink)
  rect(150, 88, 48, 20, '#784129')
  rect(145, 82, 58, 6, ink)
  rect(146, 83, 56, 4, '#b86d37')
  // Open leather logbook
  rect(156, 76, 34, 10, ink)
  rect(157, 77, 16, 8, '#fff4dc')
  rect(174, 77, 15, 8, '#f4e6c6')
  rect(159, 79, 11, 1, '#5d4a66')
  rect(159, 82, 9, 1, '#5d4a66')
  if (s.flags.signed) {
    rect(176, 80, 10, 2, '#c82848')
    rect(178, 83, 7, 1, '#c82848')
  }
  // Quill feather
  poly([188, 78, 196, 66, 198, 69, 190, 80], '#fff8d9')

  // Wooden belfry frame & hanging brass night bell
  rect(218, 12, 58, 6, ink)
  rect(219, 13, 56, 4, '#8b4d2b')
  rect(222, 18, 5, 58, '#6a3822')
  rect(267, 18, 5, 58, '#6a3822')
  // Brass bell
  const bx = 246,
    by = 34
  rect(bx - 2, 17, 4, 8, '#4a4a62')
  poly([bx - 8, by - 10, bx + 8, by - 10, bx + 16, by + 12, bx - 16, by + 12], ink)
  poly([bx - 6, by - 9, bx + 6, by - 9, bx + 14, by + 10, bx - 14, by + 10], '#d89b32')
  poly([bx - 4, by - 8, bx + 1, by - 8, bx + 4, by + 9, bx - 9, by + 9], '#ffcf56')
  oval(bx, by + 13, 4, 4, '#9a6224')
}

export type KnightPose = { x: number; y: number; facing: 1 | -1; walking: boolean }
export const defaultPose: KnightPose = { x: 99, y: 118, facing: 1, walking: false }

export function scene(c: Ctx, s: State, t: number, pose: KnightPose = defaultPose) {
  const inside = s.room === 'pub' || s.room === 'yard' || s.room === 'hut' || s.room === 'cellar' || s.room === 'tower'
  landscape(c, t)
  ground(c, inside)

  if (s.room === 'gate') castle(c, t, s.open)
  if (s.room === 'well') well(c, s, t)
  if (s.room === 'field') field(c, s, t)
  if (s.room === 'mill') mill(c, s, t)
  if (!inside) foreground(c, t)
  if (s.room === 'gate') sign(c)
  if (s.room === 'gate') goblin(c, 176, 112, t, s.open)
  if (s.room === 'well' && !wasTaken(s, 'rooster')) chicken(c, 158, 119, t)
  if (s.room === 'hut') hut(c, s, t)
  if (s.room === 'pub') pub(c, s, t)
  if (s.room === 'cellar') cellar(c, s, t)
  if (s.room === 'yard') {
    masonry(c, 0, 53, 320, 46)
    for (let x = 0; x < 320; x += 24) masonry(c, x, 43, 14, 10)
    // Stone steps up to Watchtower on the left
    const { rect } = pen(c)
    for (let i = 0; i < 5; i++) {
      rect(64 + i * 7, 94 - i * 8, 22, 5, ink)
      rect(65 + i * 7, 95 - i * 8, 20, 3, '#958190')
    }
    torch(c, 50, 73, t)
    torch(c, 304, 73, t + 1)
    dragon(c, s, t)
  }
  if (s.room === 'tower') tower(c, s, t)
  knight(c, pose.x, pose.y, t, pose.facing, pose.walking)
}
