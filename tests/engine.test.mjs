import assert from 'node:assert/strict'
import test from 'node:test'
import { act, choices, exits, normalize, parse } from '../src/engine.ts'
import { description, has, hint, start, visible } from '../src/world.ts'

test('starts at gate with starter inventory and locked yard', () => {
  assert.equal(start.room, 'gate')
  assert.deepEqual(start.items, ['sword', 'bread', 'potion'])
  assert.equal(start.open, false)
  assert.deepEqual(visible(start), ['guard', 'door', 'sign'])
  assert.match(description(start), /\[door:bránou\]/)
  assert.equal(exits(start).length, 3)
})

test('blocks entering yard while gate is locked', () => {
  const next = act(start, { verb: 'go', to: 'yard' })
  assert.equal(next.room, 'gate')
  assert.equal(next.moves, 1)
  assert.match(next.message, /Zamčeno/)
})

test('full playthrough via Czech parser commands reaches victory', () => {
  const commands = [
    'prozkoumej bránu',
    'jdi na západ',
    'mluv kohout',
    'nakrm kohouta',
    'jdi na východ',
    'jdi na východ',
    'nabídni lektvar',
    'jdi na západ',
    'ukaž slunce',
    'jdi na sever',
  ]

  let s = start
  for (const cmd of commands) {
    s = act(s, parse(s, cmd))
  }

  assert.equal(s.room, 'yard')
  assert.equal(s.open, true)
  assert.equal(has(s, 'rooster'), true)
  assert.equal(has(s, 'sun'), true)
  assert.equal(has(s, 'bread'), false)
  assert.equal(has(s, 'potion'), false)
  assert.equal(s.seen.length, 4)
  assert.match(description(s), /\[dragon:drak\]/)
  assert.match(hint(s), /Dobrodružství je u konce/)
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
  assert.deepEqual(parse(start, 'vypij lektvar'), { verb: 'eat' })
  assert.deepEqual(parse(start, 'z'), { verb: 'go', to: 'well' })
  assert.deepEqual(parse(start, 'v'), { verb: 'go', to: 'pub' })
  assert.deepEqual(parse(start, 'jdi na jih'), { verb: 'lost' })
  assert.deepEqual(parse(start, 'abrakadabra'), { verb: 'unknown' })
})

test('progressive hints adapt to player progress', () => {
  assert.match(hint(start), /studny na západě/)

  let s = act(start, { verb: 'go', to: 'well' })
  s = act(s, { verb: 'use', id: 'bread' })
  assert.equal(has(s, 'rooster'), true)
  assert.match(hint(s), /hostinci na východě/)

  s = act(s, { verb: 'go', to: 'gate' })
  s = act(s, { verb: 'go', to: 'pub' })
  s = act(s, { verb: 'use', id: 'potion' })
  assert.equal(has(s, 'sun'), true)
  assert.match(hint(s), /zlaté slunce/)

  s = act(s, { verb: 'go', to: 'gate' })
  s = act(s, { verb: 'use', id: 'sun' })
  assert.equal(s.open, true)
  assert.match(hint(s), /otevřenou branou na sever/)
})

test('choices expose only contextually valid targets', () => {
  assert.deepEqual(choices(start, 'talk'), ['guard'])
  assert.ok(choices(start, 'look').includes('hero'))
  assert.ok(choices(start, 'use').includes('sword'))
  assert.deepEqual(choices(start, 'take'), ['guard', 'door', 'sign'])
})

test('targeted item use distinguishes right vs wrong targets', () => {
  const atWell = act(start, { verb: 'go', to: 'well' })
  const onWell = act(atWell, { verb: 'use', id: 'bread', on: 'well' })
  assert.equal(has(onWell, 'rooster'), false)
  assert.match(onWell.message, /bezlepkovou/)

  const onHero = act(atWell, { verb: 'use', id: 'bread', on: 'hero' })
  assert.match(onHero.message, /hledí/)

  const onRooster = act(atWell, { verb: 'use', id: 'bread', on: 'rooster' })
  assert.equal(has(onRooster, 'rooster'), true)
})

test('can start in the east, type without diacritics and pass through the door', () => {
  let s = start
  for (const command of ['v','dej hostinskemu lektvar','z','z','dej chleb kohoutovi','v','ukaz slunce kohoutovi','projdi branou']) {
    s = act(s,parse(s,command))
  }
  assert.equal(s.room,'yard')
  assert.equal(s.moves,8)
  assert.deepEqual(start.items,['sword','bread','potion'])
  assert.deepEqual(start.seen,['gate'])
})

test('inventory survives failed experiments and remote actions cannot bypass the puzzle', () => {
  let s = start
  for (const command of ['sněz chléb','vypij lektvar','použij kohouta','otevři bránu','jdi dovnitř']) {
    s = act(s,parse(s,command))
  }
  assert.deepEqual(s.items,start.items)
  assert.equal(s.room,'gate')
  assert.equal(s.open,false)
  assert.deepEqual(act(s,{verb:'use',id:'host'}).items,start.items)
  assert.equal(act(act(s,{verb:'go',to:'pub'}),{verb:'go',to:'well'}).room,'pub')
})

test('each reachable puzzle state has a path to the ending using only buttons', () => {
  const key=s=>[s.room,s.open,...s.items].join('/')
  const states=new Map([[key(start),start]])
  const edges=new Map()
  const solved=new Set()
  for (const [k,s] of states) {
    if (s.room==='yard') solved.add(k)
    const actions=exits(s).map(([,to])=>({verb:'go',to}))
    for(const verb of ['look','take','talk','use']) {
      actions.push(...choices(s,verb).map(id=>({verb,id})))
    }
    const to=new Set()
    for(const a of actions){
      const next=act(s,a)
      to.add(key(next))
      if(!states.has(key(next)))states.set(key(next),next)
    }
    edges.set(k,to)
  }
  assert.ok(states.size>10)
  let count
  do {
    count=solved.size
    for(const [k,to] of edges) if([...to].some(n=>solved.has(n)))solved.add(k)
  } while(count<solved.size)
  assert.equal(solved.size,states.size)
})
