import type { Ctx } from './pixels'
import type { KnightPose } from './scene'
import { defaultPose, scene as prologueScene, targets as prologueTargets } from './scene'
import { itemIcon as prologueIcon } from './icons'
import * as PWorld from './world'
import * as PEngine from './engine'
import * as BWorld from './belegost/world'
import * as BEngine from './belegost/engine'
import { activeBelegostTargets, belegostScene, sceneExits as belegostExits } from './belegost/scenes'
import { belegostIcon } from './belegost/icons'
import type { GagKind } from './SceneCanvas'
import type { SfxKind } from './sound'

export type CampaignId = 'prologue' | 'belegost'

export type ActionOption = {
  verb: 'look' | 'talk' | 'take' | 'use'
  icon: string
  label: string
}

export type ExitZone = {
  dir: string
  to: string
  box: [number, number, number, number]
  arrow: 'left' | 'right' | 'up' | 'down'
  walkToX: number
  label: string
}

export type MapNode = {
  id: string
  name: string
  short: string
  layer: string
  x: number
  y: number
  exits: Record<string, string>
}

export type GenericState = {
  room: string
  items: string[]
  seen: string[]
  moves: number
  message: string
}

export type GenericAction =
  | { verb: 'go'; to: string }
  | { verb: 'use'; id: string; on?: string }
  | { verb: 'look' | 'talk' | 'take'; id: string }
  | { verb: 'hint' | 'around' | 'inventory' | 'unknown' | 'absent' | 'lost' | 'eat' | 'wait' }

export type CampaignIntro = {
  eyebrow: string
  title: string
  paragraphs: string[]
  goal: string
  cta: string
}

export type Campaign<S extends GenericState = GenericState> = {
  id: CampaignId
  title: string
  subtitle: string
  storageKey: string
  bootTitle: string
  intro: CampaignIntro
  mapSize: [number, number]
  layers: { id: string; label: string }[]
  start: S
  victoryRoom: string
  isVictory: (s: S) => boolean
  rooms: Record<string, MapNode>
  roomName: (room: string) => string
  objectName: (id: string) => string
  objectDesc: (id: string) => string
  description: (s: S) => string
  visible: (s: S) => string[]
  exits: (s: S) => [string, string][]
  isEdgeLocked: (s: S, a: string, b: string) => boolean
  act: (s: S, a: GenericAction) => S
  parse: (s: S, input: string) => GenericAction
  logicalActions: (s: S, id: string) => ActionOption[]
  suggestions: (s: S) => string[]
  draw: (c: Ctx, s: S, t: number, pose: KnightPose) => void
  activeTargets: (s: S, pose: KnightPose) => [string, number[]][]
  sceneExits: (s: S) => ExitZone[]
  spawnPose: (room: string, from: string | null) => KnightPose
  maxWalkX: (room: string) => number
  icon: (id: string) => string | null
  classifyOutcome: (prev: S, next: S, action: GenericAction) => { gag: GagKind | null; gagMs?: number; sfx: SfxKind; logKind: 'info' | 'win' | 'hint' | 'warn' }
}

const dirNames: Record<string, string> = {
  north: 'sever',
  east: 'východ',
  south: 'jih',
  west: 'západ',
  up: 'nahoru',
  down: 'dolů',
}

export function directionLabel(dir: string): string {
  return dirNames[dir] ?? dir
}

// === PROLOGUE CAMPAIGN (Noční směna — rozšířená edice) ===
const prologueRooms: Record<string, MapNode> = Object.fromEntries(
  (Object.entries(PWorld.rooms) as [PWorld.Room, (typeof PWorld.rooms)[PWorld.Room]][]).map(([id, r]) => [
    id,
    { id, name: r.name, short: r.short, layer: 'main', x: r.x, y: r.y, exits: { ...r.exits } },
  ]),
)

export const prologueCampaign: Campaign<PWorld.State> = {
  id: 'prologue',
  title: 'Prolog: Noční směna',
  subtitle: '9 lokací • rozšířený prolog',
  storageKey: 'belegost-nocni-smena-v2',
  bootTitle: 'Bytes: NOČNÍ SMĚNA',
  intro: {
    eyebrow: 'KAPITOLA I • PROLOG',
    title: 'NOČNÍ SMĚNA',
    paragraphs: [
      'V rodině se vypráví, že meč po pradědovi skosil tři obry. Podle rýh na čepeli spíš tři bochníky tvrdého chleba. Přilbu máš po dědovi, plášť po babičce — a ode dneška i platnou pracovní smlouvu na noční hlídku na hradě.',
      'Stačilo by projít hlavní branou a vystřídat místního draka, který už sto let čeká na školení. Má to ale háček: brána je zamčená a strážný spokojeně chrápe pod ochranou odborů s předpisem, že vstane až při prvním zakokrhání kohouta za svítání.',
    ],
    goal: 'Prozkoumej podhradí, přechytrač strážného falešným svítáním, dostaň se na hrad a řádně převezmi noční směnu.',
    cta: 'Zahájit noční směnu ▶',
  },
  mapSize: [222, 132],
  layers: [{ id: 'main', label: 'Podhradí' }],
  start: PWorld.start,
  victoryRoom: 'yard',
  isVictory: (s) => s.flags.won,
  rooms: prologueRooms,
  roomName: (r) => PWorld.rooms[r as PWorld.Room]?.name ?? r,
  objectName: (id) => PWorld.objects[id as PWorld.Thing]?.[0] ?? id,
  objectDesc: (id) => PWorld.objects[id as PWorld.Thing]?.[2] ?? '',
  description: PWorld.description,
  visible: PWorld.visible,
  exits: PEngine.exits,
  isEdgeLocked: (s, a, b) => ((a === 'gate' && b === 'yard') || (a === 'yard' && b === 'gate')) && !s.open,
  act: (s, a) => {
    if (a.verb === 'wait') return PEngine.act(s, { verb: 'around' })
    return PEngine.act(s, a as PEngine.Action)
  },
  parse: (s, input) => PEngine.parse(s, input) as GenericAction,
  logicalActions: (s, id) => {
    const f = s.flags
    switch (id as PWorld.Thing) {
      case 'sign':
        return [{ verb: 'look', icon: '👁', label: 'Přečíst' }]
      case 'hero':
        return [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
      case 'crank':
      case 'hat':
      case 'cloth':
      case 'tea':
        return [
          { verb: 'take', icon: '✋', label: 'Vzít' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      case 'door':
        return s.open
          ? [
              { verb: 'use', icon: '▲', label: 'Vstoupit' },
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
            ]
          : [
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
              { verb: 'use', icon: '✋', label: 'Otevřít' },
            ]
      case 'guard': {
        const opts: ActionOption[] = [
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
          { verb: 'talk', icon: '💬', label: 'Mluvit' },
        ]
        if (!s.open && PWorld.has(s, 'rooster') && PWorld.has(s, 'sun')) {
          opts.push({ verb: 'use', icon: '☀', label: 'Vzbudit' })
        }
        return opts
      }
      case 'well':
        return [
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
          { verb: 'talk', icon: '💬', label: 'Zavolat' },
          { verb: 'use', icon: '✋', label: f.wellFixed ? 'Vytáhnout vědro' : 'Zkusit rumpál' },
        ]
      case 'rooster':
        return [
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
          { verb: 'talk', icon: '💬', label: 'Mluvit' },
          { verb: 'take', icon: '✋', label: 'Chytit' },
        ]
      case 'host':
      case 'cat':
      case 'scarecrow':
      case 'crows':
      case 'rat':
      case 'miller':
      case 'dragon':
        return [
          { verb: 'talk', icon: '💬', label: 'Mluvit' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      case 'dirtySun':
        return [
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
          { verb: 'take', icon: '✋', label: 'Sundat' },
        ]
      case 'jar':
        return f.jarOpened
          ? [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
          : [
              { verb: 'use', icon: '✋', label: 'Otevřít' },
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
            ]
      case 'wheel':
        return [
          { verb: 'use', icon: '⚙', label: f.millFixed ? 'Semlít' : 'Uvolnit kolo' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      case 'cauldron':
        return [
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
          { verb: 'use', icon: '⚗', label: 'Zamíchat' },
        ]
      case 'logbook':
        return f.signed
          ? [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
          : [
              { verb: 'use', icon: '✒', label: 'Podepsat' },
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
            ]
      case 'bell':
        return [
          { verb: 'use', icon: '🔔', label: 'Zazvonit' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      default:
        return [
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
          { verb: 'use', icon: '✋', label: 'Použít' },
        ]
    }
  },
  suggestions: (s) => {
    const list: string[] = []
    for (const [d] of PEngine.exits(s)) list.push(`jdi na ${PWorld.directions[d].toLowerCase()}`)
    for (const id of PWorld.visible(s)) {
      const name = PWorld.objects[id][0].toLowerCase()
      list.push(`prozkoumej ${name}`)
      if (['guard', 'host', 'dragon', 'rooster', 'well', 'cat', 'scarecrow', 'rat', 'miller'].includes(id))
        list.push(`mluv ${name}`)
    }
    for (const id of s.items) list.push(`použij ${PWorld.objects[id][0].toLowerCase()}`)
    list.push('sněz chléb', 'nápověda', 'ulož 1', 'nahraj 1', 'pozice', 'export', 'import')
    return list
  },
  draw: prologueScene,
  activeTargets: (s, pose) => {
    const roomTargets = prologueTargets[s.room]
    const vis = new Set<PWorld.Thing>([...PWorld.visible(s), 'hero'])
    return (Object.entries(roomTargets) as [PWorld.Thing, number[]][])
      .filter(([id]) => vis.has(id))
      .map(([id, box]) => (id === 'hero' ? [id, [Math.round(pose.x) - 20, Math.round(pose.y) - 41, 41, 44]] : [id, box]))
  },
  sceneExits: (s) => {
    switch (s.room) {
      case 'gate': {
        const list: ExitZone[] = [
          { dir: 'west', to: 'well', box: [0, 28, 30, 112], arrow: 'left', walkToX: 16, label: PWorld.rooms.well.name },
          { dir: 'east', to: 'pub', box: [288, 28, 32, 112], arrow: 'right', walkToX: 304, label: PWorld.rooms.pub.name },
        ]
        if (s.open) {
          list.push({ dir: 'north', to: 'yard', box: [201, 32, 63, 78], arrow: 'up', walkToX: 229, label: PWorld.rooms.yard.name })
        }
        return list
      }
      case 'well':
        return [
          { dir: 'east', to: 'gate', box: [286, 28, 34, 112], arrow: 'right', walkToX: 304, label: PWorld.rooms.gate.name },
          { dir: 'north', to: 'hut', box: [108, 10, 84, 30], arrow: 'up', walkToX: 148, label: PWorld.rooms.hut.name },
          { dir: 'south', to: 'field', box: [110, 120, 96, 20], arrow: 'down', walkToX: 156, label: PWorld.rooms.field.name },
        ]
      case 'hut':
        return [{ dir: 'south', to: 'well', box: [0, 28, 32, 112], arrow: 'left', walkToX: 16, label: PWorld.rooms.well.name }]
      case 'field':
        return [{ dir: 'north', to: 'well', box: [108, 10, 88, 30], arrow: 'up', walkToX: 148, label: PWorld.rooms.well.name }]
      case 'pub':
        return [
          { dir: 'west', to: 'gate', box: [0, 28, 32, 112], arrow: 'left', walkToX: 16, label: PWorld.rooms.gate.name },
          { dir: 'east', to: 'mill', box: [288, 28, 32, 112], arrow: 'right', walkToX: 304, label: PWorld.rooms.mill.name },
          { dir: 'down', to: 'cellar', box: [112, 120, 94, 20], arrow: 'down', walkToX: 158, label: PWorld.rooms.cellar.name },
        ]
      case 'cellar':
        return [{ dir: 'up', to: 'pub', box: [12, 22, 66, 76], arrow: 'up', walkToX: 46, label: PWorld.rooms.pub.name }]
      case 'mill':
        return [{ dir: 'west', to: 'pub', box: [0, 28, 32, 112], arrow: 'left', walkToX: 16, label: PWorld.rooms.pub.name }]
      case 'yard':
        return [
          { dir: 'south', to: 'gate', box: [0, 28, 32, 112], arrow: 'left', walkToX: 16, label: PWorld.rooms.gate.name },
          { dir: 'up', to: 'tower', box: [60, 44, 58, 56], arrow: 'up', walkToX: 88, label: PWorld.rooms.tower.name },
        ]
      case 'tower':
        return [{ dir: 'down', to: 'yard', box: [0, 28, 32, 112], arrow: 'left', walkToX: 16, label: PWorld.rooms.yard.name }]
    }
  },
  spawnPose: (room, from) => {
    if (room === 'gate') {
      if (from === 'well') return { x: 46, y: 118, facing: 1, walking: false }
      if (from === 'pub') return { x: 266, y: 120, facing: -1, walking: false }
      if (from === 'yard') return { x: 226, y: 114, facing: -1, walking: false }
    }
    if (room === 'well') {
      if (from === 'gate') return { x: 268, y: 119, facing: -1, walking: false }
      if (from === 'hut') return { x: 126, y: 114, facing: 1, walking: false }
      if (from === 'field') return { x: 126, y: 122, facing: 1, walking: false }
    }
    if (room === 'pub') {
      if (from === 'gate') return { x: 52, y: 118, facing: 1, walking: false }
      if (from === 'mill') return { x: 126, y: 118, facing: -1, walking: false }
      if (from === 'cellar') return { x: 112, y: 120, facing: 1, walking: false }
    }
    if (room === 'yard') {
      if (from === 'gate') return { x: 64, y: 118, facing: 1, walking: false }
      if (from === 'tower') return { x: 88, y: 114, facing: 1, walking: false }
    }
    if (room === 'hut' || room === 'field' || room === 'mill' || room === 'cellar' || room === 'tower') {
      return { x: 76, y: 118, facing: 1, walking: false }
    }
    return { ...defaultPose }
  },
  maxWalkX: (room) => {
    if (room === 'pub') return 132
    if (room === 'yard') return 156
    if (room === 'mill') return 188
    if (room === 'hut') return 196
    return 292
  },
  icon: (id) => prologueIcon(id as PWorld.Thing),
  classifyOutcome: (prev, next, action) => {
    const traded = prev.items.join(',') !== next.items.join(',')
    const flagProgress = JSON.stringify(prev.flags) !== JSON.stringify(next.flags)
    const unlocked = !prev.open && next.open
    const moved = prev.room !== next.room
    const won = !prev.flags.won && next.flags.won
    if (won) return { gag: 'victory', gagMs: 5500, sfx: 'victory', logKind: 'win' }
    if (unlocked) return { gag: 'crow', gagMs: 3200, sfx: 'crow', logKind: 'win' }
    if (traded || flagProgress) return { gag: 'trade', gagMs: 2200, sfx: 'trade', logKind: 'win' }
    if (action.verb === 'eat' || (action.verb === 'use' && (action.id === 'bread' || action.id === 'crumbs') && action.on === 'hero'))
      return { gag: 'eat', gagMs: 2200, sfx: 'error', logKind: 'warn' }
    if (action.verb === 'go' && action.to === 'yard' && !prev.open)
      return { gag: 'locked', gagMs: 2200, sfx: 'error', logKind: 'warn' }
    if (action.verb === 'unknown' || action.verb === 'absent' || action.verb === 'lost' || action.verb === 'take')
      return { gag: 'confused', gagMs: 2000, sfx: 'error', logKind: 'warn' }
    if (action.verb === 'talk') return { gag: 'talk', gagMs: 1800, sfx: 'talk', logKind: 'info' }
    if (action.verb === 'hint') return { gag: null, sfx: 'click', logKind: 'hint' }
    if (moved) return { gag: null, sfx: 'step', logKind: 'info' }
    return { gag: null, sfx: 'click', logKind: 'info' }
  },
}

// === FULL 1989 BELEGOST CAMPAIGN ===
const belegostRooms: Record<string, MapNode> = Object.fromEntries(
  (Object.entries(BWorld.rooms) as [BWorld.Room, (typeof BWorld.rooms)[BWorld.Room]][]).map(([id, r]) => [
    id,
    { id, name: r.name, short: r.short, layer: r.layer, x: r.x, y: r.y, exits: { ...r.exits } },
  ]),
)

export const belegostCampaign: Campaign<BWorld.State> = {
  id: 'belegost',
  title: 'Belegost (1989)',
  subtitle: 'Rozsáhlý scénář • 45 lokací',
  storageKey: 'belegost-1989-full-v3',
  bootTitle: 'Bytes: BELEGOST 1989',
  intro: {
    eyebrow: 'KAPITOLA II • POCTA KLASICE Z ROKU 1989',
    title: 'BELEGOST',
    paragraphs: [
      'Starobylé trpasličí město Belegost pod štíty Ered Luin padlo. Jeho chodby obsadili skřeti, důlní štoly ovládla neúprosná byrokracie s kulatými razítky a hluboko v podzemí spočívá bájný drahokam Alqualamír — společně s kompletním osazenstvem předchozích dvaadvaceti výprav.',
      'Vyrážíš sám, s prázdnýma rukama a zdravou dávkou tvrdohlavosti. Čekají tě čtyři vrstvy světa: Podhůří, Horní město, Důlní štoly a temné Hlubiny Belegostu.',
    ],
    goal: 'Pronikni do útrob hory, získej legendární Alqualamír a najdi cestu živý zpět na povrch.',
    cta: 'Vyrazit do Belegostu ▶',
  },
  mapSize: [222, 146],
  layers: [
    { id: 'surface', label: 'Podhůří' },
    { id: 'upper', label: 'Město' },
    { id: 'mines', label: 'Štoly' },
    { id: 'depths', label: 'Hlubiny' },
  ],
  start: BWorld.start,
  victoryRoom: 'escape',
  isVictory: (s) => s.room === 'escape',
  rooms: belegostRooms,
  roomName: (r) => BWorld.rooms[r as BWorld.Room]?.name ?? r,
  objectName: (id) => BWorld.objects[id as BWorld.Thing]?.[0] ?? id,
  objectDesc: (id) => BWorld.objects[id as BWorld.Thing]?.[2] ?? '',
  description: BWorld.description,
  visible: BWorld.visible,
  exits: BEngine.exits,
  isEdgeLocked: (s, a, b) => {
    const f = s.flags
    const pair = (x: string, y: string) => (a === x && b === y) || (a === y && b === x)
    if (pair('plain', 'mountain') && !f.bridged) return true
    if (pair('mountain', 'entry') && (!f.gateOpen || BWorld.has(s, 'gem'))) return true
    if (pair('cellar', 'chasm') && !f.orcDrunk) return true
    if (pair('chasm', 'hall') && !f.ropeTied) return true
    if (pair('gallery', 'treasury') && !f.runeOpen) return true
    if ((pair('checkpoint', 'web') || pair('shaft', 'web')) && !f.passAccepted) return true
    if ((pair('hall', 'dark') || pair('pump', 'dark')) && !f.lampLit) return true
    if ((pair('dark', 'rubble') || pair('forge', 'cells')) && !f.trollGone) return true
    if (pair('rubble', 'catacomb') && !f.rubbleCleared) return true
    if (pair('catacomb', 'bridge') && (!f.portcullisOpen || !f.wraithPaid)) return true
    if (pair('river', 'escape') && (!f.raftReady || !BWorld.has(s, 'gem'))) return true
    return false
  },
  act: (s, a) => BEngine.act(s, a as BEngine.Action),
  parse: (s, input) => BEngine.parse(s, input) as GenericAction,
  logicalActions: (s, id) => {
    const f = s.flags
    switch (id as BWorld.Thing) {
      case 'axe':
      case 'apple':
      case 'key':
      case 'shovel':
      case 'crowbar':
      case 'flint':
      case 'whetstone':
      case 'silverCoin':
      case 'log':
      case 'lamp':
      case 'oil':
      case 'herb':
      case 'grease':
      case 'stamp':
      case 'form':
      case 'gear':
      case 'fly':
      case 'moss':
      case 'sword':
      case 'rod':
      case 'spear':
      case 'beams':
      case 'gem':
        return [
          { verb: 'take', icon: '✋', label: 'Vzít' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      case 'rope':
        return [
          { verb: 'take', icon: '✋', label: s.room === 'chasm' && f.ropeTied ? 'Odvázat' : 'Vzít' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      case 'runeStone':
      case 'runeFlame':
      case 'runeAnvil':
        return [{ verb: 'use', icon: '◆', label: 'Stisknout' }]
      case 'grass':
      case 'milestone':
      case 'leaves':
      case 'noticeboard':
      case 'cart':
      case 'spyglass':
      case 'gravestones':
      case 'desk':
      case 'strongbox':
      case 'crane':
      case 'mound':
      case 'pot':
      case 'poster':
      case 'notes':
      case 'bunks':
      case 'locker':
      case 'cauldron':
      case 'blueprints':
      case 'bones':
      case 'nest':
      case 'mural':
      case 'minecart':
      case 'signMine':
      case 'switchTrack':
      case 'crystals':
      case 'mushrooms':
      case 'grate':
      case 'pumpMachine':
      case 'furnace':
      case 'anvil':
      case 'graffiti':
      case 'reliquary':
      case 'abyss':
      case 'pedestal':
      case 'ravine':
      case 'bush':
      case 'pine':
      case 'debris':
      case 'barrel':
      case 'hero':
        return [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
      case 'trunk':
        return [
          { verb: 'use', icon: '▲', label: 'Vylézt nahoru' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      case 'raven':
      case 'pond':
      case 'skullSurface':
      case 'deadScout':
      case 'deadOrc':
      case 'orc':
      case 'alchemist':
      case 'statue':
      case 'skull':
      case 'bureaucratOrc':
      case 'skeletonBoss':
      case 'spider':
      case 'troll':
      case 'prisoner':
      case 'wraith':
        return [
          { verb: 'talk', icon: '💬', label: 'Promluvit' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      case 'gate':
        return f.gateOpen
          ? [
              { verb: 'use', icon: '▲', label: 'Vstoupit' },
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
            ]
          : [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
      case 'runeDoor':
        return f.runeOpen
          ? [
              { verb: 'use', icon: '▶', label: 'Vstoupit' },
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
            ]
          : [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
      case 'portcullis':
        return f.portcullisOpen && f.wraithPaid
          ? [
              { verb: 'use', icon: '▶', label: 'Vstoupit' },
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
            ]
          : [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
      case 'alcove':
        return [
          { verb: 'look', icon: '👁', label: 'Prohledat' },
          { verb: 'use', icon: '⏳', label: 'Vyčkat' },
        ]
      case 'pillar':
        return f.ropeTied
          ? [
              { verb: 'use', icon: '▼', label: 'Slézt dolů' },
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
            ]
          : [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
      case 'lever':
        return [
          { verb: 'use', icon: '✋', label: 'Zatáhnout' },
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
        ]
      case 'water':
        return f.raftReady
          ? [
              { verb: 'use', icon: '⛵', label: 'Vyplout' },
              { verb: 'look', icon: '👁', label: 'Prozkoumat' },
            ]
          : [{ verb: 'look', icon: '👁', label: 'Prozkoumat' }]
      default:
        return [
          { verb: 'look', icon: '👁', label: 'Prozkoumat' },
          { verb: 'use', icon: '✋', label: 'Použít' },
        ]
    }
  },
  suggestions: (s) => {
    const list: string[] = []
    for (const [d] of BEngine.exits(s)) list.push(`jdi ${BWorld.directions[d].toLowerCase()}`)
    for (const id of BWorld.visible(s)) {
      const name = BWorld.objects[id][0].toLowerCase()
      list.push(`prozkoumej ${name}`)
    }
    for (const id of s.items) list.push(`použij ${BWorld.objects[id][0].toLowerCase()}`)
    list.push('nápověda', 'ulož 1', 'nahraj 1', 'pozice', 'export', 'import')
    return list
  },
  draw: belegostScene,
  activeTargets: activeBelegostTargets,
  sceneExits: belegostExits,
  spawnPose: (room, from) => {
    if (room === 'escape') return { x: 160, y: 116, facing: 1, walking: false }
    if (room === 'meadow') {
      if (from === 'tree') return { x: 48, y: 118, facing: 1, walking: false }
      if (from === 'forest') return { x: 266, y: 118, facing: -1, walking: false }
      if (from === 'lake') return { x: 150, y: 114, facing: 1, walking: false }
      if (from === 'plain') return { x: 150, y: 122, facing: 1, walking: false }
    }
    if (from === 'meadow' && room === 'tree') return { x: 266, y: 118, facing: -1, walking: false }
    if (from === 'lake' && room === 'stream') return { x: 52, y: 118, facing: 1, walking: false }
    if (from === 'stream' && room === 'lake') return { x: 266, y: 118, facing: -1, walking: false }
    if (from === 'ruins' && room === 'stream') return { x: 266, y: 118, facing: -1, walking: false }
    if (from === 'hall' && room === 'crypt') return { x: 266, y: 118, facing: -1, walking: false }
    if (from === 'crypt' && room === 'hall') return { x: 52, y: 118, facing: 1, walking: false }
    if (from === 'dark' && room === 'hall') return { x: 264, y: 118, facing: -1, walking: false }
    if (from === 'forge' && room === 'dark') return { x: 264, y: 118, facing: -1, walking: false }
    if ((from === 'bridge' || from === 'vault') && room === 'catacomb') return { x: 214, y: 118, facing: -1, walking: false }
    return { x: 76, y: 118, facing: 1, walking: false }
  },
  maxWalkX: (room) => {
    if (room === 'chasm') return 174
    if (room === 'river') return 154
    return 288
  },
  icon: (id) => belegostIcon(id as BWorld.Thing),
  classifyOutcome: (prev, next, action) => {
    const won = next.room === 'escape' && prev.room !== 'escape'
    const moved = prev.room !== next.room
    const itemsChanged = prev.items.join(',') !== next.items.join(',')
    const runeReset = prev.flags.runeStep > 0 && next.flags.runeStep === 0 && !next.flags.runeOpen
    const flagProgress = JSON.stringify(prev.flags) !== JSON.stringify(next.flags) && !runeReset
    if (won) return { gag: 'victory', gagMs: 6000, sfx: 'victory', logKind: 'win' }
    if (runeReset) return { gag: 'confused', gagMs: 2000, sfx: 'error', logKind: 'warn' }
    if (!prev.flags.gateOpen && next.flags.gateOpen) return { gag: 'trade', gagMs: 2600, sfx: 'crow', logKind: 'win' }
    if (!prev.flags.runeOpen && next.flags.runeOpen) return { gag: 'trade', gagMs: 2600, sfx: 'crow', logKind: 'win' }
    if (!prev.flags.portcullisOpen && next.flags.portcullisOpen) return { gag: 'trade', gagMs: 2400, sfx: 'crow', logKind: 'win' }
    if (itemsChanged || flagProgress) return { gag: 'trade', gagMs: 2000, sfx: 'trade', logKind: 'win' }
    if (action.verb === 'eat' || (action.verb === 'use' && action.id === 'apple' && action.on === 'hero'))
      return { gag: 'eat', gagMs: 2200, sfx: 'error', logKind: 'warn' }
    if (action.verb === 'go' && !moved) return { gag: 'locked', gagMs: 2200, sfx: 'error', logKind: 'warn' }
    if (action.verb === 'unknown' || action.verb === 'absent' || action.verb === 'lost' || action.verb === 'take')
      return { gag: 'confused', gagMs: 2000, sfx: 'error', logKind: 'warn' }
    if (action.verb === 'talk') return { gag: 'talk', gagMs: 1800, sfx: 'talk', logKind: 'info' }
    if (action.verb === 'hint') return { gag: null, sfx: 'click', logKind: 'hint' }
    if (moved) return { gag: null, sfx: 'step', logKind: 'info' }
    return { gag: null, sfx: 'click', logKind: 'info' }
  },
}

export const campaigns: Record<CampaignId, Campaign<any>> = {
  prologue: prologueCampaign,
  belegost: belegostCampaign,
}
