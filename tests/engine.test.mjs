import assert from 'node:assert/strict'
import test from 'node:test'
import { act, choices, exits, normalize, parse } from '../src/engine.ts'
import { description, has, hint, rooms, start, visible } from '../src/world.ts'

test('starts at gate with sword and hard bread and locked yard', () => {
  assert.equal(start.room, 'gate')
  assert.deepEqual(start.items, ['sword', 'bread'])
  assert.equal(start.open, false)
  assert.equal(start.flags.won, false)
  assert.deepEqual(visible(start), ['guard', 'door', 'sign'])
  assert.match(description(start), /\[door:bránou\]/)
  assert.equal(exits(start).length, 3)
  assert.equal(Object.keys(rooms).length, 9)
})

test('blocks entering yard while gate is locked', () => {
  const next = act(start, { verb: 'go', to: 'yard' })
  assert.equal(next.room, 'gate')
  assert.equal(next.moves, 1)
  assert.match(next.message, /Zamčeno/)
})

test('full 9-room Noční směna playthrough via Czech parser commands reaches victory', () => {
  const commands = [
    // East branch: Pub -> Cellar & Mill
    'jdi na východ', // pub
    'mluv hostinský',
    'jdi dolů', // cellar
    'mluv krysa',
    'vezmi kliku',
    'vypač zavařovačku mečem',
    'jdi nahoru', // pub
    'jdi na východ', // mill
    'přeřízni kolo mečem',
    'vezmi hadr',
    'semel chléb',
    'jdi na západ', // pub
    'jdi na západ', // gate

    // West branch: Well -> Field -> Hut
    'jdi na západ', // well
    'nakrm kohouta',
    'nasaď kliku studna',
    'vezmi klobouk',
    'jdi na jih', // field
    'dej klobouk strašákovi',
    'jdi na sever', // well
    'jdi na sever', // hut
    'mluv kocour',
    'vezmi čaj',
    'hoď okurky kotlík',
    'hoď masku kotlík',
    'jdi na jih', // well
    'jdi na východ', // gate

    // Trade potion -> dirty sun -> polish -> wake guard
    'jdi na východ', // pub
    'nabídni lektvar',
    'vylešti slunce hadrem',
    'jdi na západ', // gate
    'ukaž slunce',
    'projdi branou', // yard

    // Finale: Tower logbook + Bell gag + Dragon tea
    'mluv drak',
    'jdi nahoru', // tower
    'zazvoň zvon',
    'podepiš knihu',
    'jdi dolů', // yard
    'dej čaj drakovi',
  ]

  let s = start
  for (const cmd of commands) {
    const prevMoves = s.moves
    s = act(s, parse(s, cmd))
    assert.equal(s.moves, prevMoves + 1, `Command failed: ${cmd}`)
  }

  assert.equal(s.room, 'yard')
  assert.equal(s.open, true)
  assert.equal(s.flags.signed, true)
  assert.equal(s.flags.teaGiven, true)
  assert.equal(s.flags.won, true)
  assert.equal(s.seen.length, 9)
  assert.equal(has(s, 'rooster'), true)
  assert.equal(has(s, 'sun'), true)
  assert.equal(has(s, 'tea'), false)
  assert.match(description(s), /\[dragon:drak\]/)
  assert.match(hint(s), /úspěšně převzata/)
})

test('rooster rejects unmilled bread and soot-covered sun', () => {
  let s = act(start, { verb: 'go', to: 'well' })
  const hardTry = act(s, { verb: 'use', id: 'bread', on: 'rooster' })
  assert.equal(has(hardTry, 'rooster'), false)
  assert.match(hardTry.message, /drobky/)

  const frogTry = act(s, { verb: 'use', id: 'bread', on: 'well' })
  assert.match(frogTry.message, /bezlepkovou/)

  const dirtyAtGate = { ...start, room: 'gate', items: ['sword', 'rooster', 'dirtySun'] }
  const dirtyTry = act(dirtyAtGate, { verb: 'use', id: 'dirtySun' })
  assert.equal(dirtyTry.open, false)
  assert.match(dirtyTry.message, /sazí|vylešti/i)
})

test('finale works in either order (tea first, then signing logbook on tower)', () => {
  let s = {
    ...start,
    room: 'yard',
    open: true,
    items: ['sword', 'rooster', 'sun', 'tea'],
    seen: ['gate', 'yard'],
  }
  s = act(s, { verb: 'use', id: 'tea', on: 'dragon' })
  assert.equal(s.flags.teaGiven, true)
  assert.equal(s.flags.won, false)

  s = act(s, { verb: 'go', to: 'tower' })
  s = act(s, { verb: 'use', id: 'logbook' })
  assert.equal(s.flags.signed, true)
  assert.equal(s.flags.won, true)
})

test('parser handles diacritics, shortcuts, silly commands, and hints', () => {
  assert.equal(normalize('Prozkoumej Bránu!'), 'prozkoumej branu')
  assert.deepEqual(parse(start, 'nápověda'), { verb: 'hint' })
  assert.deepEqual(parse(start, '?'), { verb: 'hint' })
  assert.deepEqual(parse(start, 'inventář'), { verb: 'inventory' })
  assert.deepEqual(parse(start, 'i'), { verb: 'inventory' })
  assert.deepEqual(parse(start, 'rozhlédni se'), { verb: 'around' })
  assert.deepEqual(parse(start, 'podívej se'), { verb: 'around' })
  assert.deepEqual(parse(start, 'sněz chléb'), { verb: 'eat' })
  assert.deepEqual(parse(start, 'z'), { verb: 'go', to: 'well' })
  assert.deepEqual(parse(start, 'v'), { verb: 'go', to: 'pub' })
  assert.deepEqual(parse(start, 'jdi na jih'), { verb: 'lost' })
  assert.deepEqual(parse(start, 'abrakadabra'), { verb: 'unknown' })
})

test('progressive hints adapt across all stages', () => {
  assert.match(hint(start), /Starý mlýn/)

  let s = act(start, { verb: 'go', to: 'pub' })
  s = act(s, { verb: 'go', to: 'mill' })
  s = act(s, { verb: 'use', id: 'sword', on: 'wheel' })
  assert.match(hint(s), /lešticí hadr/)

  s = act(s, { verb: 'take', id: 'cloth' })
  assert.match(hint(s), /drobky/)

  s = act(s, { verb: 'use', id: 'bread', on: 'wheel' })
  assert.equal(has(s, 'crumbs'), true)
  assert.match(hint(s), /kohouta/)
})

test('choices expose only contextually valid targets', () => {
  assert.deepEqual(choices(start, 'talk'), ['guard'])
  assert.ok(choices(start, 'look').includes('hero'))
  assert.ok(choices(start, 'use').includes('sword'))
  assert.deepEqual(choices(start, 'take'), ['guard', 'door', 'sign'])
})

test('cauldron accepts pickles and mask in either order', () => {
  let s = { ...start, room: 'hut', items: ['sword', 'pickles', 'mask'], seen: ['gate', 'well', 'hut'] }
  s = act(s, { verb: 'use', id: 'mask', on: 'cauldron' })
  assert.equal(s.flags.cauldronMask, true)
  assert.equal(s.flags.potionBrewed, false)
  s = act(s, { verb: 'use', id: 'pickles', on: 'cauldron' })
  assert.equal(s.flags.potionBrewed, true)
  assert.equal(has(s, 'potion'), true)
})
