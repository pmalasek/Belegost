import { goblin, knight } from '../actors'
import { ink, pen, type Ctx } from '../pixels'
import { defaultPose, pine, type KnightPose } from '../scene'
import { has, rooms, visible, wasTaken, type Direction, type Room, type State, type Thing } from './world'

export type SceneExitZone = {
  dir: Direction
  to: Room
  box: [number, number, number, number]
  arrow: 'left' | 'right' | 'up' | 'down'
  walkToX: number
  label: string
}

export const targets: Record<Room, Partial<Record<Thing, number[]>>> = {
  // Layer 1: Surface
  meadow: { milestone: [44, 72, 26, 44], grass: [132, 92, 66, 32], axe: [152, 98, 28, 22] },
  tree: { trunk: [165, 16, 72, 98], leaves: [118, 98, 62, 26], raven: [132, 82, 28, 28], key: [156, 106, 18, 14] },
  crown: { apple: [188, 52, 26, 26], nest: [120, 62, 46, 26] },
  village: { noticeboard: [124, 52, 48, 56], cart: [198, 78, 72, 36] },
  tower: { spyglass: [128, 62, 44, 44], deadScout: [204, 62, 46, 50] },
  graveyard: { gravestones: [124, 58, 130, 52], shovel: [222, 74, 24, 38] },
  lake: { pond: [148, 84, 134, 44], flint: [126, 102, 24, 18] },
  stream: { whetstone: [168, 98, 34, 22], skullSurface: [228, 94, 24, 22] },
  ruins: { desk: [122, 66, 62, 46], strongbox: [204, 82, 54, 34], silverCoin: [220, 74, 20, 18] },
  quarry: { crane: [124, 26, 56, 82], mound: [188, 84, 68, 34], crowbar: [206, 86, 34, 22] },
  forest: { pine: [176, 18, 54, 98], log: [148, 96, 86, 26] },
  plain: { ravine: [192, 86, 70, 52], pot: [116, 86, 36, 30], fly: [122, 68, 24, 20], lamp: [256, 88, 24, 24], oil: [280, 90, 24, 24] },
  mountain: { moss: [116, 98, 32, 20], bush: [182, 42, 74, 72], gate: [188, 38, 64, 74] },
  escape: {},

  // Layer 2: Upper City
  entry: { rope: [122, 94, 30, 24], deadOrc: [154, 98, 44, 24], barrel: [204, 60, 54, 56] },
  guardhouse: { poster: [126, 28, 54, 46], stamp: [202, 76, 28, 24] },
  cellar: { alcove: [122, 44, 48, 62], grease: [132, 84, 22, 22], orc: [194, 62, 50, 56] },
  river: { water: [138, 56, 152, 74] },
  alchemy: { alchemist: [194, 48, 48, 64], notes: [144, 78, 36, 24], herb: [114, 42, 32, 34] },
  barracks: { bunks: [118, 36, 72, 68], locker: [208, 48, 48, 62], gear: [220, 74, 24, 24] },
  messhall: { cauldron: [144, 68, 56, 44], form: [220, 86, 30, 22] },
  archive: { blueprints: [132, 36, 118, 66] },
  chasm: { pillar: [168, 44, 42, 68], rope: [184, 68, 24, 52] },
  hall: { statue: [140, 28, 44, 84] },
  crypt: { bones: [158, 86, 72, 34], skull: [118, 62, 26, 26], sword: [178, 82, 36, 24] },
  gallery: {
    mural: [108, 20, 74, 52],
    runeStone: [190, 34, 22, 22],
    runeFlame: [190, 58, 22, 22],
    runeAnvil: [190, 82, 22, 22],
    runeDoor: [218, 28, 54, 78],
  },
  treasury: { rod: [194, 72, 46, 30] },

  // Layer 3: Mines
  mineEntry: { signMine: [122, 36, 46, 36], minecart: [186, 74, 68, 38] },
  rails: { switchTrack: [166, 68, 52, 44] },
  grotto: { crystals: [138, 28, 120, 74] },
  checkpoint: { bureaucratOrc: [176, 56, 62, 58] },
  office: { skeletonBoss: [172, 48, 64, 62] },
  mushroom: { mushrooms: [132, 48, 126, 64] },
  web: { spider: [156, 44, 78, 66], spear: [164, 92, 68, 22] },
  shaft: { grate: [152, 92, 74, 34] },
  pump: { pumpMachine: [146, 34, 96, 76] },

  // Layer 4: Depths
  dark: { troll: [166, 36, 84, 82] },
  forge: { furnace: [128, 34, 78, 72], anvil: [222, 78, 46, 34] },
  winch: { lever: [166, 38, 72, 72] },
  rubble: { debris: [152, 58, 94, 58], beams: [144, 92, 64, 26] },
  cells: { prisoner: [134, 48, 56, 60], graffiti: [210, 38, 52, 44] },
  ossuary: { reliquary: [164, 58, 62, 54] },
  catacomb: { wraith: [152, 38, 48, 72], portcullis: [220, 26, 56, 82] },
  bridge: { abyss: [124, 94, 150, 44] },
  vault: { pedestal: [166, 62, 54, 54], gem: [176, 44, 34, 34] },
}

export function sceneExits(s: State): SceneExitZone[] {
  const f = s.flags
  const list: SceneExitZone[] = []
  const add = (dir: Direction, to: Room, box: [number, number, number, number], arrow: SceneExitZone['arrow'], walkToX: number) => {
    list.push({ dir, to, box, arrow, walkToX, label: rooms[to].name })
  }

  // Generic directional placement for standard rooms + bespoke doors where needed
  const r = rooms[s.room]
  const ex = r.exits as Partial<Record<Direction, Room>>

  // Custom doors/special zones first
  if (s.room === 'mountain') {
    add('west', 'plain', [0, 30, 32, 110], 'left', 16)
    if (f.gateOpen) add('north', 'entry', [188, 38, 64, 74], 'up', 220)
    return list
  }
  if (s.room === 'gallery') {
    add('south', 'hall', [0, 30, 32, 110], 'left', 16)
    if (f.runeOpen) add('east', 'treasury', [218, 28, 102, 110], 'right', 244)
    return list
  }
  if (s.room === 'river') {
    add('west', 'guardhouse', [0, 30, 32, 110], 'left', 16)
    add('south', 'cellar', [118, 122, 84, 18], 'down', 160)
    if (f.raftReady && has(s, 'gem')) add('north', 'escape', [190, 48, 100, 74], 'up', 230)
    return list
  }
  if (s.room === 'catacomb') {
    add('up', 'rubble', [0, 30, 32, 110], 'left', 16)
    if (f.portcullisOpen && f.wraithPaid) add('east', 'bridge', [220, 26, 100, 110], 'right', 248)
    return list
  }
  if (s.room === 'chasm') {
    add('west', 'cellar', [0, 30, 32, 110], 'left', 16)
    if (f.ropeTied) add('down', 'hall', [182, 86, 68, 52], 'down', 210)
    return list
  }
  if (s.room === 'rubble') {
    add('north', 'dark', [0, 30, 32, 110], 'left', 16)
    add('east', 'cells', [286, 30, 34, 110], 'right', 304)
    if (f.rubbleCleared) add('down', 'catacomb', [208, 86, 62, 46], 'down', 238)
    return list
  }

  // Standard clean directional edges for all remaining rooms
  if (ex.west) {
    const blocked = ex.west === 'web' && !f.passAccepted
    if (!blocked) add('west', ex.west, [0, 30, 30, 110], 'left', 16)
  }
  if (ex.east) {
    const blocked =
      (s.room === 'plain' && ex.east === 'mountain' && !f.bridged) ||
      (s.room === 'cellar' && ex.east === 'chasm' && !f.orcDrunk) ||
      (ex.east === 'dark' && !f.lampLit)
    if (!blocked) add('east', ex.east, [288, 30, 32, 110], 'right', 304)
  }
  if (ex.north) {
    add('north', ex.north, [120, 12, 80, 30], 'up', 160)
  }
  if (ex.south) {
    const blocked =
      (s.room === 'entry' && ex.south === 'mountain' && has(s, 'gem')) ||
      (s.room === 'checkpoint' && ex.south === 'web' && !f.passAccepted) ||
      (s.room === 'dark' && ex.south === 'rubble' && !f.trollGone) ||
      (s.room === 'forge' && ex.south === 'cells' && !f.trollGone)
    if (!blocked) add('south', ex.south, [118, 122, 84, 18], 'down', 160)
  }
  if (ex.up) {
    const blocked = s.room === 'hall' && !f.ropeTied
    if (!blocked) add('up', ex.up, s.room === 'hall' ? [56, 8, 44, 48] : [176, 12, 52, 40], 'up', s.room === 'hall' ? 78 : 200)
  }
  if (ex.down) {
    add('down', ex.down, [110, 116, 100, 24], 'down', 160)
  }

  return list
}

function skySurface(c: Ctx, t: number, bright = false) {
  const { rect, oval, random, star, poly, line, glow } = pen(c, bright ? 7 : 19)
  const bands = bright
    ? ['#2265c9', '#2f7cd6', '#4696e3', '#6db4ee', '#9bd2f5', '#cce8fa', '#fff0be']
    : ['#191c52', '#23296e', '#323a8c', '#4850a8', '#7062bd', '#a876c2', '#de90ad', '#ffc9a0']
  bands.forEach((col, i) => rect(0, i * 11, 320, 12, col))

  if (bright) {
    glow(252, 30, 48, '#fff18b99')
    oval(252, 30, 15, 15, '#ffe552')
    oval(252, 30, 11, 11, '#fff9c4')
  } else {
    for (let i = 0; i < 42; i++) {
      star(random(320), random(42), i % 3 ? '#b5c2ff' : '#fff7cb', (i + Math.floor(t / 4)) % 9 === 0 ? 1 : 0)
    }
    glow(264, 24, 36, '#68beff66')
    oval(264, 24, 12, 12, '#fff8c8')
    oval(269, 22, 10, 10, '#23296e')
    for (const [bx, by] of [[78, 22], [96, 17], [110, 27]]) {
      const d = t % 4 < 2 ? 1 : -1
      line(bx - 3, by + d, bx, by, ink)
      line(bx, by, bx + 3, by + d, ink)
    }
  }

  for (let x = -14; x < 340; x += 36 + random(24)) {
    const h = 34 + random(26)
    poly([x - 36, 94, x, h, x + 42, 94], bright ? '#4c659c' : '#4a468c')
    poly([x, h, x + 42, 94, x + 8, 94], bright ? '#374d7d' : '#31326e')
    poly([x - 9, h + 10, x, h, x + 9, h + 10, x + 2, h + 6, x - 3, h + 8], '#d4dcff')
  }

  for (let x = 4; x < 320; x += 12 + random(8)) {
    pine(c, x, 94, 14 + random(16), bright ? '#235948' : '#1b274d')
  }
}

function grassGround(c: Ctx, seed = 5) {
  const { rect, random } = pen(c, seed)
  rect(0, 92, 320, 48, '#285c42')
  for (let i = 0; i < 850; i++) {
    rect(random(320), 92 + random(48), random(6) + 1, random(3) + 1, ['#1d4538', '#337046', '#4c8f44', '#74ba43'][random(4)])
  }
  rect(0, 112, 320, 12, '#9a7452')
  for (let i = 0; i < 220; i++) {
    rect(random(320), 112 + random(12), random(6) + 1, 1, ['#c29564', '#7a563d', '#dfb17a'][random(3)])
  }
}

function caveBg(c: Ctx, t: number, seed = 11, torchXs: number[] = [56, 264], tint = '#22213d') {
  const { rect, random, glow, oval, poly } = pen(c, seed)
  rect(0, 0, 320, 96, tint)
  for (let y = 0; y < 96; y += 10) {
    for (let x = y % 20 ? -10 : 0; x < 320; x += 22) {
      rect(x, y, 21, 9, '#151428')
      rect(x + 1, y + 1, 19, 7, ['#2c2b4a', '#353459', '#272642'][random(3)])
      rect(x + 2, y + 1, 14, 1, '#4c4b78')
    }
  }
  for (let x = 14; x < 310; x += 28 + random(20)) {
    const h = 8 + random(12)
    poly([x - 4, 0, x, h, x + 4, 0], '#161529')
  }
  rect(0, 96, 320, 44, '#342f4c')
  for (let i = 0; i < 400; i++) {
    rect(random(320), 96 + random(44), random(12) + 2, 2, ['#26223b', '#443d61', '#544d75'][random(3)])
  }
  for (const tx of torchXs) {
    rect(tx - 2, 56, 4, 14, ink)
    rect(tx - 1, 56, 2, 12, '#8c4328')
    glow(tx, 52, 28, '#ff771a88')
    const d = (t + tx) % 3 - 1
    oval(tx, 52, 3, 4, '#ff6d13')
    oval(tx + d, 50, 2, 3, '#ffe736')
    rect(tx, 49, 1, 2, '#ffffc0')
  }
}

function drawSparkle(c: Ctx, x: number, y: number, t: number, color = '#fff18b') {
  pen(c).star(x, y, color, t % 4 < 2 ? 2 : 1)
}

export function belegostScene(c: Ctx, s: State, t: number, pose: KnightPose = defaultPose) {
  const { rect, oval, poly, line, random, glow } = pen(c, 42)
  const f = s.flags

  switch (s.room) {
    case 'meadow': {
      skySurface(c, t)
      grassGround(c, 5)
      poly([148, 92, 172, 92, 184, 114, 136, 114], '#9a7452')
      poly([50, 112, 52, 78, 62, 74, 67, 80, 65, 112], ink)
      poly([52, 111, 54, 80, 61, 77, 65, 81, 63, 111], '#9a96b0')
      rect(55, 86, 6, 1, '#34324d')
      rect(55, 90, 7, 1, '#34324d')
      for (let i = 0; i < 28; i++) {
        const gx = 136 + i * 2.2
        const sway = Math.round(Math.sin(t / 3 + i) * 1)
        line(gx, 118, gx + sway, 98 + (i % 6), i % 2 ? '#59a646' : '#85d653', 2)
      }
      if (f.grassSearched && !wasTaken(s, 'axe')) {
        line(156, 115, 174, 102, '#9c522c', 2)
        rect(169, 98, 8, 6, '#c7e2f5')
        drawSparkle(c, 173, 99, t)
      } else if (!f.grassSearched) drawSparkle(c, 166, 106, t, '#d5eef9')
      break
    }

    case 'tree': {
      skySurface(c, t)
      grassGround(c, 9)
      rect(178, 22, 46, 92, ink)
      rect(180, 22, 42, 90, '#6e3d28')
      rect(184, 22, 10, 90, '#965836')
      line(180, 38, 128, 30, '#593120', 5)
      line(144, 32, 144, 54, '#e0b36a', 2)
      for (const [cx, cy, rx, ry] of [[198, 20, 62, 24], [156, 26, 36, 18], [242, 26, 38, 18]]) {
        oval(cx, cy, rx, ry, '#1e4a38')
        oval(cx, cy - 3, rx - 4, ry - 4, '#367d47')
        oval(cx - 8, cy - 6, rx - 14, ry - 9, '#5eb349')
      }
      for (const [kx, ky] of [[192, 86], [206, 68], [190, 50], [205, 34]]) rect(kx, ky, 8, 4, '#47251c')
      oval(148, 114, 28, 10, '#883c22')
      oval(148, 111, 25, 8, '#cc6828')
      oval(144, 109, 18, 5, '#f0a63b')
      if (!f.ravenFed) {
        const ry = 99 + (t % 8 < 4 ? 0 : -1)
        oval(144, ry + 3, 8, 6, ink)
        oval(142, ry + 2, 6, 4, '#2a2b4d')
        oval(149, ry - 3, 5, 4, ink)
        rect(151, ry - 4, 2, 2, '#fff18b')
        poly([153, ry - 3, 160, ry - 1, 153, ry], '#ffbd40')
      }
      if (f.leavesSearched && !wasTaken(s, 'key')) {
        oval(162, 112, 3, 3, '#ffd845')
        rect(165, 111, 6, 2, '#ffd845')
        drawSparkle(c, 165, 110, t)
      }
      break
    }

    case 'crown': {
      skySurface(c, t, true)
      rect(0, 74, 320, 66, '#23593d')
      for (let i = 0; i < 36; i++) oval(random(320), 68 + random(72), 18 + random(14), 10 + random(8), ['#1e4a38', '#337846', '#56ab48'][random(3)])
      poly([0, 126, 130, 86, 280, 92, 320, 110, 320, 128, 135, 104, 0, 140], '#6e3d28')
      oval(142, 78, 18, 7, '#6b4125')
      oval(142, 76, 15, 5, '#a66b38')
      rect(138, 72, 8, 5, '#fff8d9')
      if (!wasTaken(s, 'apple')) {
        const ay = 64 + (t % 8 < 4 ? 0 : 1)
        rect(200, 52, 2, 6, '#5c3422')
        oval(201, ay, 8, 8, ink)
        oval(201, ay, 7, 7, '#e62e3d')
        rect(197, ay - 4, 3, 3, '#ffd4c4')
        oval(206, 56, 4, 2, '#6bd448')
      }
      break
    }

    case 'village': {
      skySurface(c, t)
      grassGround(c, 11)
      // Charred ruined cottages in background
      for (const cx of [44, 224]) {
        rect(cx, 54, 48, 42, '#3d3954')
        poly([cx - 4, 54, cx + 24, 38, cx + 52, 54], '#29253b')
        rect(cx + 16, 70, 14, 26, '#141224')
      }
      // Official noticeboard with red decree
      rect(144, 78, 6, 30, '#5c3120')
      rect(126, 54, 44, 30, ink)
      rect(128, 56, 40, 26, '#8a4c28')
      rect(134, 60, 16, 18, '#fff4d6')
      rect(152, 62, 12, 14, '#ff5b87')
      // Overturned cart
      rect(206, 86, 54, 18, '#7d4328')
      oval(216, 104, 10, 10, ink)
      oval(216, 104, 7, 7, '#a86538')
      oval(252, 104, 10, 10, ink)
      oval(252, 104, 7, 7, '#a86538')
      break
    }

    case 'tower': {
      skySurface(c, t, true)
      // Stone watchtower battlement deck
      rect(0, 88, 320, 52, '#545275')
      for (let x = 0; x < 320; x += 28) rect(x, 76, 18, 14, '#6b6891')
      // Brass spyglass on tripod
      line(146, 102, 134, 84, '#6e3d28', 2)
      line(146, 102, 158, 84, '#6e3d28', 2)
      line(132, 74, 166, 66, '#ffcf40', 5)
      // Dead scout leaning on merlon with arrow in helmet
      oval(226, 80, 10, 10, '#91afd5')
      line(218, 70, 238, 82, '#e0a24c', 2) // arrow!
      rect(214, 90, 24, 20, '#3a406b')
      break
    }

    case 'graveyard': {
      skySurface(c, t)
      grassGround(c, 17)
      // Rows of hilariously crooked expedition gravestones!
      for (const [gx, gh] of [[132, 26], [156, 32], [182, 24], [204, 30], [238, 22]]) {
        rect(gx, 106 - gh, 14, gh, ink)
        rect(gx + 1, 107 - gh, 12, gh - 2, '#8a88a8')
        rect(gx + 4, 112 - gh, 6, 2, '#3d3b54')
      }
      if (!wasTaken(s, 'shovel')) {
        line(232, 78, 228, 108, '#9c5a2c', 3)
        poly([223, 104, 233, 104, 228, 114], '#c7e2f5')
        drawSparkle(c, 228, 102, t)
      }
      break
    }

    case 'lake': {
      skySurface(c, t, true)
      grassGround(c, 14)
      oval(215, 108, 72, 18, '#1a4270')
      oval(215, 108, 68, 15, '#2d76b8')
      oval(215, 106, 56, 10, '#4ca6e6')
      for (let i = 0; i < 6; i++) rect(175 + ((i * 19 + t * 2) % 80), 103 + (i % 3) * 4, 8, 1, '#c8f2ff')
      rect(246, 94, 5, 10, ink)
      rect(247, 94, 3, 9, '#7a4228')
      rect(246, 92, 9, 4, '#9c5633')
      if (!wasTaken(s, 'flint')) {
        oval(138, 112, 6, 4, '#7a9ec2')
        oval(137, 111, 4, 2, '#e8f7ff')
        drawSparkle(c, 138, 109, t, '#46f0ff')
      }
      break
    }

    case 'stream': {
      skySurface(c, t, true)
      grassGround(c, 21)
      poly([250, 90, 310, 90, 210, 140, 118, 140], '#2c7ac2')
      poly([262, 90, 298, 90, 198, 140, 140, 140], '#54b4f0')
      for (let i = 0; i < 12; i++) {
        const y = 94 + ((i * 4 + t * 2) % 42)
        const x = 278 - (y - 90) * 2.1 + (i % 3) * 10
        rect(x, y, 7, 2, '#d8f6ff')
      }
      oval(240, 104, 6, 6, ink)
      oval(240, 104, 5, 5, '#fff4d9')
      rect(237, 103, 2, 2, ink)
      rect(241, 103, 2, 2, ink)
      if (!wasTaken(s, 'whetstone')) {
        oval(184, 109, 11, 4, ink)
        oval(184, 109, 10, 3, '#9cb0c9')
        rect(177, 107, 14, 1, '#e4f0ff')
        drawSparkle(c, 184, 104, t)
      }
      break
    }

    case 'ruins': {
      skySurface(c, t)
      grassGround(c, 26)
      rect(96, 36, 174, 66, '#434166')
      rect(100, 42, 166, 60, '#272642')
      poly([96, 36, 128, 22, 162, 38, 212, 24, 270, 36], '#595682')
      rect(126, 84, 54, 24, ink)
      rect(128, 86, 50, 20, '#8a4c28')
      rect(138, 76, 24, 10, '#fff4d6')
      rect(142, 79, 16, 1, '#b42041')
      rect(208, 88, 44, 24, ink)
      rect(210, 90, 40, 20, '#5a6280')
      if (f.strongboxOpened) {
        rect(210, 82, 40, 8, '#3d4259')
        if (!wasTaken(s, 'silverCoin')) {
          oval(230, 84, 5, 5, '#e8f7ff')
          drawSparkle(c, 230, 78, t, '#46f0ff')
        }
      } else rect(226, 94, 8, 8, '#d87328')
      break
    }

    case 'quarry': {
      skySurface(c, t)
      rect(0, 92, 320, 48, '#544e63')
      for (let i = 0; i < 360; i++) rect(random(320), 92 + random(48), random(8) + 2, 2, ['#3f3a4f', '#6b647d', '#827a94'][random(3)])
      // Broken wooden crane
      line(146, 106, 146, 34, '#7d4328', 4)
      line(146, 38, 198, 56, '#9c5a2c', 3)
      line(194, 56, 194, 84, '#d9b26f', 1)
      // Buried mound / dug-up toolbox
      oval(222, 108, 28, 10, ink)
      oval(222, 106, 26, 8, f.moundDug ? '#2e2420' : '#7a563d')
      if (f.moundDug && !wasTaken(s, 'crowbar')) {
        line(210, 104, 236, 94, '#ff4346', 3)
        drawSparkle(c, 224, 96, t)
      }
      break
    }

    case 'forest': {
      skySurface(c, t)
      grassGround(c, 33)
      for (const [px, ph] of [[42, 82], [282, 88], [250, 74], [126, 70]]) pine(c, px, 106, ph, '#163638', '#3c7a48')
      if (!f.treeChopped) {
        rect(198, 28, 12, 84, '#5c3120')
        rect(200, 28, 4, 84, '#874c2c')
        pine(c, 204, 102, 88, '#1e573e', '#63ba4c')
      } else {
        rect(196, 100, 16, 14, '#5c3120')
        oval(204, 100, 8, 3, '#e8be7d')
        if (!wasTaken(s, 'log')) {
          rect(152, 106, 74, 12, ink)
          rect(154, 108, 70, 8, '#9c522c')
          rect(154, 108, 70, 2, '#d48248')
          oval(154, 112, 3, 5, '#f0c888')
        }
      }
      break
    }

    case 'plain': {
      skySurface(c, t)
      rect(0, 92, 320, 48, '#544c5e')
      for (let i = 0; i < 400; i++) rect(random(320), 92 + random(48), random(8) + 2, 2, ['#3f384a', '#685e73', '#7d7082'][random(3)])
      poly([202, 92, 248, 92, 266, 140, 186, 140], '#0a0914')
      if (f.bridged) {
        rect(188, 104, 72, 12, ink)
        rect(190, 106, 68, 8, '#a85a2e')
        rect(190, 106, 68, 2, '#e09858')
      }
      oval(134, 108, 12, 9, ink)
      oval(134, 108, 10, 8, '#292942')
      oval(134, 101, 10, 4, '#ffcf40')
      if (f.potSearched && !wasTaken(s, 'fly')) {
        const fx = 134 + Math.round(Math.sin(t * 0.9) * 6)
        const fy = 80 + Math.round(Math.cos(t * 1.2) * 4)
        oval(fx - 3, fy - 2, 3, 2, '#c8f2ff')
        oval(fx + 3, fy - 2, 3, 2, '#c8f2ff')
        oval(fx, fy, 3, 2, '#ffcf40')
        drawSparkle(c, fx, fy - 5, t)
      }
      if (f.bridged && !wasTaken(s, 'lamp')) {
        rect(263, 98, 10, 10, '#d88228')
        rect(265, 100, 6, 5, '#fff18b')
        drawSparkle(c, 268, 95, t)
      }
      if (f.bridged && !wasTaken(s, 'oil')) {
        oval(290, 104, 6, 8, '#a85828')
        rect(288, 94, 4, 4, '#e09b52')
      }
      break
    }

    case 'mountain': {
      skySurface(c, t)
      grassGround(c, 45)
      poly([152, 0, 320, 0, 320, 106, 144, 106], '#33314d')
      for (let i = 0; i < 160; i++) rect(154 + random(164), random(104), random(14) + 3, 3, ['#24223b', '#474569', '#5a567a'][random(3)])
      if (!wasTaken(s, 'moss')) {
        oval(132, 109, 12, 5, '#7c8f38')
        oval(132, 107, 9, 3, '#b8c452')
      }
      if (!f.bushBurned) {
        for (let i = 0; i < 18; i++) {
          const bx = 192 + (i % 6) * 10
          const by = 58 + Math.floor(i / 6) * 16
          oval(bx, by, 12, 11, ink)
          oval(bx, by - 1, 10, 9, f.bushOiled ? '#4a5424' : '#255233')
        }
        if (f.bushOiled) for (let i = 0; i < 5; i++) rect(196 + i * 11, 98 + ((t + i) % 5), 2, 3, '#e0b838')
      } else {
        oval(220, 68, 28, 30, ink)
        rect(192, 68, 56, 38, ink)
        if (f.gateOpen) {
          oval(220, 68, 24, 26, '#080814')
          rect(196, 68, 48, 38, '#080814')
          glow(220, 82, 24, '#ffaa3055')
        } else {
          oval(220, 68, 24, 26, '#4c4c6b')
          rect(196, 68, 48, 38, '#4c4c6b')
          rect(219, 44, 2, 62, ink)
          rect(225, 76, 5, 7, '#ffcf40')
        }
      }
      break
    }

    case 'entry': {
      caveBg(c, t, 51, [54, 266])
      oval(230, 92, 22, 24, ink)
      oval(230, 92, 20, 22, '#7d3e24')
      for (const bx of [216, 223, 230, 237, 244]) line(bx, 72, bx, 112, '#592919')
      rect(210, 80, 40, 4, '#5e6580')
      rect(210, 100, 40, 4, '#5e6580')
      rect(226, 90, 8, 5, '#ffcf40')
      // Dead orc + ballot + fly!
      oval(176, 114, 20, 6, '#151326aa')
      rect(162, 108, 24, 8, '#3c6e38')
      oval(188, 110, 7, 6, ink)
      oval(188, 110, 6, 5, '#76bd43')
      rect(185, 108, 2, 2, ink)
      rect(189, 108, 2, 2, ink)
      rect(158, 104, 6, 7, '#5c4030')
      rect(176, 104, 6, 5, '#fff8d9')
      rect(178 + Math.round(Math.sin(t * 0.9) * 8), 96 + Math.round(Math.cos(t * 1.1) * 3), 2, 2, '#fff18b')
      if (!wasTaken(s, 'rope')) {
        oval(136, 108, 11, 5, ink)
        oval(136, 108, 9, 3, '#d99b4e')
        oval(136, 107, 5, 2, '#242038')
      }
      break
    }

    case 'guardhouse': {
      caveBg(c, t, 56, [44, 276], '#262040')
      // Big red propaganda poster on wall
      rect(128, 30, 48, 42, ink)
      rect(130, 32, 44, 38, '#c82848')
      rect(136, 38, 32, 6, '#fff18b')
      rect(136, 48, 24, 3, '#fff8d9')
      rect(136, 54, 28, 3, '#fff8d9')
      // Registration desk + rubber stamp
      rect(188, 86, 62, 22, ink)
      rect(190, 88, 58, 18, '#7d4328')
      if (!wasTaken(s, 'stamp')) {
        rect(210, 78, 12, 8, '#c82848')
        rect(213, 72, 6, 7, '#d88238')
        drawSparkle(c, 216, 70, t)
      }
      break
    }

    case 'cellar': {
      caveBg(c, t, 63, [46, 274])
      rect(126, 48, 44, 52, ink)
      rect(128, 50, 40, 48, '#171529')
      for (const sy of [64, 80]) rect(130, sy, 36, 3, '#8a4c2a')
      if (f.alcoveSearched && !wasTaken(s, 'grease')) {
        rect(138, 86, 12, 11, '#b87234')
        rect(139, 85, 10, 3, '#fff18b')
      }
      oval(150, 26, 20, 14, '#142645')
      rect(130, 26, 40, 16, '#142645')
      goblin(c, 218, 114, t, !f.orcDrunk)
      if (f.orcDrunk) rect(238, 106, 8, 9, '#48b85a')
      break
    }

    case 'river': {
      caveBg(c, t, 77, [44], '#182447')
      glow(244, 58, 44, '#fff18b66')
      oval(244, 58, 26, 26, '#82d8ff')
      oval(244, 58, 18, 18, '#fff7c8')
      poly([120, 140, 214, 72, 274, 72, 320, 140], '#1f64a8')
      poly([148, 140, 224, 72, 264, 72, 294, 140], '#45a5eb')
      for (let i = 0; i < 16; i++) {
        const y = 78 + ((i * 5 + t * 3) % 58)
        const x = 236 - (y - 72) * 0.6 + ((i * 17) % 44)
        rect(x, y, 10, 2, '#c8f6ff')
      }
      if (f.raftBeams) {
        const ry = 104 + (f.raftReady && t % 6 < 3 ? 0 : 1)
        rect(176, ry, 54, 12, ink)
        for (let i = 0; i < 4; i++) rect(178, ry + 1 + i * 3, 50, 2, i % 2 ? '#b86c36' : '#8c4924')
        if (f.raftReady) {
          rect(188, ry, 3, 12, '#ffcf56')
          rect(214, ry, 3, 12, '#ffcf56')
        }
      }
      break
    }

    case 'alchemy': {
      caveBg(c, t, 68, [44], '#262040')
      rect(108, 42, 46, 4, '#8a4c2a')
      if (!wasTaken(s, 'herb')) {
        for (let i = 0; i < 4; i++) {
          line(118 + i * 7, 46, 116 + i * 7, 68, '#5eb349', 2)
          rect(115 + i * 7, 64, 4, 4, '#b4e657')
        }
      }
      rect(138, 88, 108, 22, ink)
      rect(140, 90, 104, 18, '#7d4328')
      rect(148, 80, 24, 10, '#fff4d6')
      oval(216, 62, 9, 10, '#fff7e0')
      rect(212, 60, 3, 3, ink)
      rect(218, 60, 3, 3, ink)
      rect(206, 72, 22, 18, '#594280')
      oval(184, 86, 10, 3, '#54e664')
      glow(184, 86, 18, '#54e66455')
      break
    }

    case 'barracks': {
      caveBg(c, t, 71, [46, 274], '#241e38')
      // 2-tier orc bunk beds
      rect(120, 42, 64, 60, ink)
      rect(122, 44, 60, 6, '#7d4328')
      rect(122, 74, 60, 6, '#7d4328')
      rect(126, 38, 52, 6, '#b8a852')
      rect(126, 68, 52, 6, '#a89648')
      // Bolted supply locker
      rect(212, 50, 40, 56, ink)
      rect(214, 52, 36, 52, '#5e3c28')
      if (!f.lockerOpened) {
        line(214, 60, 250, 94, '#9c6238', 4)
        line(214, 94, 250, 60, '#9c6238', 4)
      } else {
        rect(218, 56, 28, 44, '#141224')
        if (!wasTaken(s, 'gear')) {
          oval(232, 84, 8, 8, '#ffbd40')
          oval(232, 84, 3, 3, '#141224')
          drawSparkle(c, 232, 74, t)
        }
      }
      break
    }

    case 'messhall': {
      caveBg(c, t, 73, [48, 272], '#29223d')
      // Giant bubbling grey goulash cauldron!
      oval(172, 92, 24, 18, ink)
      oval(172, 92, 22, 16, '#383852')
      oval(172, 80, 20, 6, '#849c78')
      oval(166 + (t % 12), 78, 3, 2, '#c8e0b8')
      // Wooden bench with blank form
      rect(212, 96, 48, 12, '#7d4328')
      if (!wasTaken(s, 'form')) {
        rect(226, 90, 16, 10, '#fff8d9')
        rect(229, 93, 10, 1, '#525275')
        drawSparkle(c, 234, 86, t)
      }
      break
    }

    case 'archive': {
      caveBg(c, t, 75, [48, 270], '#1e203d')
      for (const sx of [136, 174, 212]) {
        rect(sx, 36, 32, 66, ink)
        rect(sx + 2, 38, 28, 62, '#5c3422')
        for (let sy = 44; sy < 94; sy += 12) {
          rect(sx + 4, sy, 24, 8, '#d6cfb8')
          rect(sx + 6, sy + 2, 8, 4, '#c82848')
        }
      }
      rect(0, 120, 320, 20, '#1a427088')
      break
    }

    case 'chasm': {
      caveBg(c, t, 83, [58])
      rect(188, 94, 132, 46, '#05050d')
      glow(254, 136, 48, '#46f0ff33')
      rect(172, 48, 30, 56, ink)
      rect(174, 50, 26, 52, '#5a587a')
      rect(176, 50, 6, 52, '#8482a8')
      if (f.ropeTied) {
        rect(172, 72, 30, 4, '#e0a24c')
        line(196, 74, 212, 139, '#e0a24c', 3)
        line(197, 74, 213, 139, '#fff18b', 1)
      }
      break
    }

    case 'hall': {
      caveBg(c, t, 91, [38, 282], '#252445')
      for (const cx of [14, 104, 246, 294]) {
        rect(cx, 0, 14, 98, '#3d3b63')
        rect(cx + 2, 0, 4, 98, '#5f5d8c')
      }
      if (f.ropeTied) line(76, 0, 76, 104, '#d99b4e', 3)
      oval(222, 66, 20, 24, '#0c0b1a')
      rect(202, 66, 40, 32, '#0c0b1a')
      rect(146, 84, 32, 18, '#525075')
      rect(152, 48, 20, 36, '#7a78a1')
      rect(155, 44, 14, 5, '#4c4a6b')
      rect(157, 50, 10, 12, '#c4c2de')
      break
    }

    case 'crypt': {
      caveBg(c, t, 97, [62], '#1c1933')
      rect(116, 80, 28, 4, '#6b6891')
      oval(130, 72, 8, 8, '#fff7e0')
      rect(126, 70, 3, 3, ink)
      rect(132, 70, 3, 3, ink)
      rect(128, 76, 5, t % 12 < 3 ? 2 : 1, ink)
      oval(192, 112, 34, 12, '#3d3752')
      for (let i = 0; i < 8; i++) line(166 + i * 7, 114 - (i % 3) * 4, 178 + i * 6, 104 + (i % 2) * 8, '#ebe6d5', 2)
      if (f.bonesSearched && !wasTaken(s, 'sword')) {
        line(184, 104, 210, 86, '#d5eef9', 3)
        rect(182, 100, 8, 3, '#ffcf40')
        drawSparkle(c, 206, 88, t)
      }
      break
    }

    case 'gallery': {
      caveBg(c, t, 101, [42, 290], '#262040')
      rect(110, 22, 70, 48, ink)
      rect(112, 24, 66, 44, '#3b335c')
      poly([120, 56, 128, 40, 136, 56], '#91afd5')
      poly([142, 56, 147, 38, 152, 56], '#ff7a29')
      rect(158, 46, 14, 5, '#d5eef9')
      rect(162, 51, 6, 5, '#91afd5')
      const runes: [number, string, boolean, string][] = [
        [36, 'stone', f.runeStep >= 1, '#9af6ff'],
        [60, 'flame', f.runeStep >= 2, '#ff8829'],
        [84, 'anvil', f.runeStep >= 3, '#fff18b'],
      ]
      for (const [ry, kind, lit, col] of runes) {
        rect(192, ry, 18, 18, ink)
        rect(193, ry + 1, 16, 16, lit ? '#464180' : '#2d2b4f')
        if (lit) glow(201, ry + 9, 15, col + '66')
        if (kind === 'stone') poly([196, ry + 14, 201, ry + 5, 206, ry + 14], col)
        if (kind === 'flame') poly([197, ry + 14, 201, ry + 4, 205, ry + 14], col)
        if (kind === 'anvil') {
          rect(195, ry + 6, 12, 4, col)
          rect(198, ry + 10, 6, 4, col)
        }
      }
      rect(220, 30, 50, 74, ink)
      if (f.runeOpen) {
        rect(224, 34, 42, 70, '#080714')
        glow(245, 70, 24, '#ffcf5644')
      } else {
        rect(224, 34, 42, 70, '#4c4a73')
        rect(228, 38, 34, 62, '#3c3a5e')
        line(245, 38, 245, 100, ink, 2)
      }
      break
    }

    case 'treasury': {
      caveBg(c, t, 105, [52, 268], '#282245')
      for (const sx of [118, 152]) rect(sx, 96, 12, 6, '#8a6246')
      rect(198, 86, 38, 18, '#544e75')
      rect(194, 82, 46, 5, '#8c86b0')
      if (!wasTaken(s, 'rod')) {
        rect(204, 76, 26, 6, ink)
        rect(205, 77, 24, 4, '#ffcf40')
        rect(206, 77, 18, 1, '#fff8c0')
        drawSparkle(c, 216, 72, t)
      }
      break
    }

    // === LAYER 3: MINES ===
    case 'mineEntry': {
      caveBg(c, t, 201, [44, 276], '#241e33')
      // Wooden mine timber frame + rails
      rect(0, 114, 320, 3, '#6e7694')
      rect(0, 122, 320, 3, '#6e7694')
      // Safety sign ("0 days since collapse")
      rect(126, 40, 38, 26, ink)
      rect(128, 42, 34, 22, '#ffcf40')
      rect(142, 48, 6, 10, ink)
      rect(144, 50, 2, 6, '#ffcf40')
      // Derailed minecart
      poly([192, 82, 248, 82, 242, 106, 198, 106], '#525875')
      oval(206, 108, 6, 6, '#91afd5')
      oval(234, 108, 6, 6, '#91afd5')
      break
    }

    case 'rails': {
      caveBg(c, t, 205, [48, 272], '#221f38')
      line(0, 118, 320, 118, '#7c86a6', 3)
      line(140, 118, 220, 96, '#7c86a6', 3)
      rect(182, 88, 12, 22, '#545875')
      line(188, 92, 204, 72, '#ff4346', 3)
      break
    }

    case 'grotto': {
      caveBg(c, t, 209, [], '#171a42')
      for (const [cx, cy, ch, col] of [
        [148, 98, 46, '#46f0ff'],
        [176, 98, 58, '#b57cff'],
        [208, 98, 40, '#46f0ff'],
        [236, 98, 52, '#7ce6ff'],
      ] as [number, number, number, string][]) {
        glow(cx, cy - ch / 2, 28, col + '44')
        poly([cx - 10, cy, cx, cy - ch, cx + 10, cy], col)
        poly([cx - 4, cy, cx, cy - ch + 8, cx + 4, cy], '#ffffff88')
      }
      break
    }

    case 'checkpoint': {
      caveBg(c, t, 213, [46, 274], '#241e38')
      // Striped red-white wooden barrier!
      if (!f.passAccepted) {
        for (let i = 0; i < 8; i++) rect(126 + i * 14, 92, 14, 6, i % 2 ? '#ff4346' : '#fff8d9')
      } else {
        line(126, 94, 166, 36, '#ff4346', 5)
      }
      goblin(c, 208, 112, t, true, true)
      rect(198, 72, 18, 5, '#46f0ff') // funny rimless bureaucrat glasses!
      break
    }

    case 'office': {
      caveBg(c, t, 217, [50, 270], '#241f3a')
      rect(152, 86, 96, 24, ink)
      rect(154, 88, 92, 20, '#7d4328')
      oval(202, 62, 9, 10, '#fff7e0')
      rect(193, 52, 18, 6, '#ffcf40') // yellow foreman hardhat!
      rect(198, 60, 3, 3, ink)
      rect(204, 60, 3, 3, ink)
      rect(192, 72, 22, 16, '#445880')
      break
    }

    case 'mushroom': {
      caveBg(c, t, 221, [], '#17263d')
      for (const [mx, my, r, col] of [
        [146, 98, 18, '#46f0ff'],
        [192, 94, 24, '#7ce66e'],
        [236, 100, 16, '#ff5b87'],
      ] as [number, number, number, string][]) {
        glow(mx, my - r, 26, col + '44')
        rect(mx - 4, my - r, 8, r + 10, '#e8e0c5')
        oval(mx, my - r, r, Math.round(r * 0.55), col)
        oval(mx - 5, my - r - 2, 3, 2, '#fff8d9')
        oval(mx + 6, my - r, 3, 2, '#fff8d9')
      }
      break
    }

    case 'web': {
      caveBg(c, t, 107, [48], '#1e1a36')
      for (const [x1, y1, x2, y2] of [
        [140, 10, 260, 106],
        [260, 10, 140, 106],
        [200, 6, 200, 110],
        [136, 58, 264, 58],
      ]) line(x1, y1, x2, y2, '#9196bd66', 1)
      if (!f.spiderGone) {
        const sy = 68 + (t % 6 < 3 ? 0 : 2)
        for (let i = 0; i < 4; i++) {
          const ly = sy - 6 + i * 5
          line(180, ly, 156, ly - 6 + (t % 4), ink, 2)
          line(212, ly, 236, ly - 6 + ((t + 2) % 4), ink, 2)
        }
        oval(196, sy, 20, 15, ink)
        oval(196, sy, 18, 13, '#46285c')
        for (const ex of [185, 191, 196, 201, 207]) {
          oval(ex, sy - 2, 3, 3, '#fff8d9')
          rect(ex + (f.spiderDistracted ? (t % 2 ? -1 : 1) : 0), sy - 2, 2, 2, f.spiderDistracted ? '#ff4346' : ink)
        }
        if (f.spiderDistracted) {
          const fx = 196 + Math.round(Math.sin(t) * 14)
          oval(fx, sy - 20, 3, 2, '#ffcf40')
          drawSparkle(c, fx, sy - 24, t)
        }
      } else if (!wasTaken(s, 'spear')) {
        line(166, 108, 228, 102, '#9c5a2c', 2)
        poly([226, 99, 236, 101, 226, 105], '#d5eef9')
        drawSparkle(c, 230, 98, t)
      }
      break
    }

    case 'shaft': {
      caveBg(c, t, 225, [48, 272], '#202240')
      oval(188, 110, 34, 10, '#0a0a17')
      for (let x = 160; x <= 216; x += 8) line(x, 102, x, 118, '#6e7694', 2)
      break
    }

    case 'pump': {
      caveBg(c, t, 229, [48], '#182442')
      rect(0, 118, 320, 22, '#1f5a96')
      rect(152, 40, 84, 66, '#4c5470')
      oval(194, 72, 20, 20, ink)
      oval(194, 72, 16, 16, '#b86832')
      oval(194, 72, 6, 6, '#4c5470')
      break
    }

    // === LAYER 4: DEPTHS ===
    case 'dark': {
      caveBg(c, t, 113, [], '#141329')
      glow(pose.x + 12, pose.y - 22, 68, '#ffbe4055')
      if (!f.trollGone) {
        const ty = 74 + (t % 8 < 4 ? 0 : 1)
        oval(210, ty + 14, 30, 30, ink)
        oval(210, ty + 14, 28, 28, '#585c75')
        oval(210, ty - 16, 18, 16, ink)
        oval(210, ty - 16, 16, 14, '#6e7391')
        rect(202, ty - 19, 4, 3, '#fff18b')
        rect(214, ty - 19, 4, 3, '#fff18b')
        rect(203, ty - 18, 2, 2, ink)
        rect(215, ty - 18, 2, 2, ink)
        rect(204, ty - 9, 3, 4, '#fff8d9')
        rect(213, ty - 9, 3, 4, '#fff8d9')
        oval(180, ty + 10, 8, 5, '#6e7391')
        oval(240, ty + 10, 8, 5, '#6e7391')
      }
      break
    }

    case 'forge': {
      caveBg(c, t, 116, [44], '#231e3b')
      rect(132, 36, 70, 66, ink)
      rect(134, 38, 66, 62, '#474469')
      oval(167, 84, 20, 18, '#100e20')
      rect(147, 84, 40, 18, '#100e20')
      oval(167, 100, 16, 4, '#84809c')
      // Split anvil
      rect(226, 86, 36, 10, '#7c86a6')
      rect(234, 96, 20, 14, '#545a75')
      line(244, 86, 240, 100, ink, 2)
      break
    }

    case 'winch': {
      caveBg(c, t, 233, [46, 274], '#241e3b')
      // Big portcullis winch with gear slot & chains!
      for (const cx of [176, 212]) line(cx, 0, cx, 72, '#91afd5', 3)
      rect(168, 54, 58, 48, ink)
      rect(170, 56, 54, 44, '#545275')
      oval(188, 78, 12, 12, '#2d2b47')
      if (f.gearInstalled) {
        oval(188, 78, 11, 11, '#ffbd40')
        oval(188, 78, 4, 4, '#2d2b47')
      }
      if (f.portcullisOpen) {
        line(214, 78, 236, 98, '#ffbd40', 3)
      } else {
        line(214, 78, 236, 48, f.leverOiled ? '#ffcf56' : '#c84b28', 3)
      }
      break
    }

    case 'rubble': {
      caveBg(c, t, 119, [46], '#221e38')
      if (!f.rubbleCleared) {
        for (let i = 0; i < 16; i++) {
          oval(170 + (i % 5) * 16, 106 - Math.floor(i / 5) * 12, 13, 9, ink)
          oval(170 + (i % 5) * 16, 105 - Math.floor(i / 5) * 12, 11, 7, i % 2 ? '#595575' : '#6f6a8c')
        }
        line(166, 98, 228, 76, '#8c4c28', 4)
      } else {
        oval(236, 106, 26, 9, '#080714')
        glow(236, 106, 28, '#46f0ff44')
        if (!wasTaken(s, 'beams')) {
          for (let i = 0; i < 3; i++) {
            rect(148, 98 + i * 5, 52, 4, ink)
            rect(149, 99 + i * 5, 50, 2, '#b86b34')
          }
        }
      }
      break
    }

    case 'cells': {
      caveBg(c, t, 237, [48], '#1b1830')
      rect(134, 40, 56, 66, '#0c0b1a')
      oval(162, 86, 8, 8, '#fff7e0')
      for (let bx = 138; bx <= 186; bx += 8) rect(bx, 40, 2, 66, '#7c86a6')
      for (let gx = 214; gx < 252; gx += 5) line(gx, 46, gx, 62, '#d6cfb8', 1)
      line(212, 56, 232, 48, '#d6cfb8', 1)
      break
    }

    case 'ossuary': {
      caveBg(c, t, 241, [48, 272], '#221d38')
      rect(168, 66, 54, 40, ink)
      rect(170, 68, 50, 36, '#625f85')
      rect(176, 62, 38, 6, '#9a96ba')
      rect(188, 74, 14, 10, '#fff8d9') // thief's note!
      break
    }

    case 'catacomb': {
      caveBg(c, t, 123, [46], '#1a2142')
      rect(0, 116, 320, 24, '#1a4270')
      for (let i = 0; i < 10; i++) rect((i * 33 + t) % 320, 120 + (i % 3) * 6, 12, 1, '#54a6e6')
      rect(222, 28, 52, 76, ink)
      rect(226, 32, 44, 72, '#091124')
      glow(248, 68, 30, '#46f0ff44')
      const barsBottom = f.portcullisOpen ? 46 : 104
      for (let bx = 230; bx <= 266; bx += 7) rect(bx, 32, 2, barsBottom - 32, '#91afd5')
      rect(226, barsBottom - 3, 44, 3, '#c7e2f5')
      if (!f.wraithPaid) {
        const wy = 72 + Math.round(Math.sin(t * 0.5) * 3)
        glow(176, wy, 28, '#46f0ff55')
        poly([160, wy + 34, 166, wy - 10, 176, wy - 24, 186, wy - 10, 192, wy + 34], '#7ae7ff99')
        oval(176, wy - 12, 9, 10, '#c8f6ffcc')
        rect(172, wy - 14, 2, 2, ink)
        rect(178, wy - 14, 2, 2, ink)
        rect(182, wy + 2, 12, 14, '#fff8d9dd')
        rect(185, wy + 6, 5, 3, '#ff4346')
      }
      break
    }

    case 'bridge': {
      caveBg(c, t, 245, [34], '#141938')
      rect(0, 102, 320, 38, '#060712')
      glow(300, 68, 66, '#46f0ff55')
      // Narrow stone bridge across the chasm
      rect(0, 108, 320, 10, '#6a6894')
      rect(0, 108, 320, 2, '#a4a2cc')
      break
    }

    case 'vault': {
      caveBg(c, t, 127, [48, 272], '#181d42')
      rect(176, 80, 34, 34, ink)
      rect(178, 82, 30, 30, '#6a6894')
      rect(172, 76, 42, 6, '#a4a2cc')
      if (f.rodPlaced) rect(182, 71, 22, 5, '#ffcf40')
      if (!wasTaken(s, 'gem')) {
        const gy = 56 + (t % 6 < 3 ? 0 : -2)
        glow(193, gy, 38, '#46f0ff88')
        poly([193, gy - 12, 205, gy, 193, gy + 12, 181, gy], ink)
        poly([193, gy - 10, 203, gy, 193, gy + 10, 183, gy], '#46f0ff')
        poly([193, gy - 6, 199, gy, 193, gy + 6, 187, gy], '#ffffff')
        drawSparkle(c, 178, gy - 10, t)
        drawSparkle(c, 208, gy - 8, t + 2, '#46f0ff')
      }
      break
    }

    case 'escape': {
      skySurface(c, t, true)
      rect(0, 92, 320, 48, '#2d76b8')
      for (let i = 0; i < 24; i++) rect((i * 23 + t * 3) % 320, 96 + (i % 5) * 8, 14, 2, '#a6ecff')
      const bob = t % 6 < 3 ? 0 : 1
      rect(118, 114 + bob, 84, 14, ink)
      for (let i = 0; i < 4; i++) rect(120, 115 + bob + i * 3, 80, 2, '#b86c36')
      glow(160, 62 + bob, 44, '#46f0ff88')
      poly([160, 52 + bob, 169, 62 + bob, 160, 72 + bob, 151, 62 + bob], '#46f0ff')
      poly([160, 56 + bob, 165, 62 + bob, 160, 68 + bob, 155, 62 + bob], '#ffffff')
      for (let i = 0; i < 8; i++) drawSparkle(c, 70 + ((i * 29 + t * 5) % 180), 22 + ((i * 17) % 44), t + i, i % 2 ? '#fff18b' : '#46f0ff')
      knight(c, 160, 116 + bob, t, 1, false)
      return
    }
  }

  knight(c, pose.x, pose.y, t, pose.facing, pose.walking)
}

export function activeBelegostTargets(s: State, pose: KnightPose): [Thing, number[]][] {
  const roomTargets = targets[s.room]
  const vis = new Set<Thing>([...visible(s), 'hero'])
  const list: [Thing, number[]][] = []
  for (const [id, box] of Object.entries(roomTargets) as [Thing, number[]][]) {
    if (vis.has(id) && box) list.push([id, box])
  }
  if (s.room !== 'escape') {
    list.push(['hero', [Math.round(pose.x) - 20, Math.round(pose.y) - 41, 41, 44]])
  }
  return list
}
