import assert from 'node:assert/strict'
import test from 'node:test'
import { act as belegostAct, parse as belegostParse } from '../src/belegost/engine.ts'
import { start as belegostStart } from '../src/belegost/world.ts'
import { act as prologueAct, parse as prologueParse } from '../src/engine.ts'
import {
  createExportJson,
  deleteManualSlot,
  loadAutoSave,
  loadManualSaves,
  parseImportJson,
  parseMetaCommand,
  sanitizeState,
  saveAutoSave,
  saveManualSlot,
} from '../src/saves.ts'
import { start as prologueStart } from '../src/world.ts'

function createMemoryStorage() {
  const map = new Map()
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null
    },
    setItem(k, v) {
      map.set(k, String(v))
    },
    removeItem(k) {
      map.delete(k)
    },
  }
}

test('manual save slots store, load, overwrite, and delete per campaign independently', () => {
  const storage = createMemoryStorage()

  let bState = belegostStart
  bState = belegostAct(bState, belegostParse(bState, 'prozkoumej trávu'))
  bState = belegostAct(bState, belegostParse(bState, 'vezmi sekeru'))
  bState = belegostAct(bState, belegostParse(bState, 'jdi západ'))

  const res1 = saveManualSlot(
    'belegost',
    2,
    { state: bState, undo: [belegostStart], log: [{ id: 1, prompt: 'jdi západ', text: 'Šibeniční dub' }] },
    'U dubu se sekerou',
    storage,
  )
  assert.equal(res1.ok, true)
  assert.equal(res1.save.label, 'U dubu se sekerou')
  assert.equal(res1.save.room, 'tree')
  assert.equal(res1.save.moves, 3)
  assert.equal(res1.save.itemCount, 1)

  // Prologue slots remain untouched
  assert.deepEqual(loadManualSaves('prologue', storage), {})

  const loaded = loadManualSaves('belegost', storage)
  assert.equal(Object.keys(loaded).length, 1)
  assert.equal(loaded[2].data.state.room, 'tree')
  assert.deepEqual(loaded[2].data.state.items, ['axe'])
  assert.equal(loaded[2].data.state.flags.grassSearched, true)

  // Invalid slot rejected
  const badSlot = saveManualSlot('belegost', 9, { state: bState, undo: [], log: [] }, undefined, storage)
  assert.equal(badSlot.ok, false)

  // Delete slot 2
  const del = deleteManualSlot('belegost', 2, storage)
  assert.equal(del.ok, true)
  assert.deepEqual(loadManualSaves('belegost', storage), {})
})

test('export and import JSON round-trip preserves full campaign state and rejects corrupted files', () => {
  let pState = prologueStart
  pState = prologueAct(pState, prologueParse(pState, 'jdi na východ'))
  pState = prologueAct(pState, prologueParse(pState, 'jdi na východ'))
  pState = prologueAct(pState, prologueParse(pState, 'přeřízni kolo mečem'))
  pState = prologueAct(pState, prologueParse(pState, 'semel chléb'))

  const exported = createExportJson(
    'prologue',
    { state: pState, undo: [prologueStart], log: [{ id: 1, prompt: 'semel chléb', text: 'Drobky', kind: 'win' }] },
    'Mám drobky',
  )
  assert.match(exported.filename, /^belegost-prolog-tahy-4-\d{4}-\d{2}-\d{2}\.json$/)

  const imported = parseImportJson(exported.content)
  assert.equal(imported.ok, true)
  assert.equal(imported.campaignId, 'prologue')
  assert.equal(imported.label, 'Mám drobky')
  assert.equal(imported.data.state.room, 'mill')
  assert.deepEqual(imported.data.state.items, ['sword', 'crumbs'])
  assert.equal(imported.data.state.flags.millFixed, true)
  assert.equal(imported.data.undo.length, 1)
  assert.equal(imported.data.log.length, 1)

  // Reject bad JSON / wrong format / unknown room
  assert.equal(parseImportJson('{bad json').ok, false)
  assert.equal(parseImportJson(JSON.stringify({ format: 'other', campaignId: 'prologue', data: {} })).ok, false)
  assert.equal(
    parseImportJson(
      JSON.stringify({
        format: 'belegost-save-v1',
        campaignId: 'belegost',
        savedAt: new Date().toISOString(),
        data: { state: { room: 'nonexistent', items: [] }, undo: [], log: [] },
      }),
    ).ok,
    false,
  )
})

test('autosave and sanitizeState safely merge partial flags and reject corrupted state', () => {
  const storage = createMemoryStorage()
  const partialBelegost = {
    room: 'meadow',
    items: ['axe', 'not_an_item'],
    seen: ['meadow'],
    moves: 4,
    message: 'ok',
    flags: { grassSearched: true, runeStep: 2 },
  }
  const clean = sanitizeState('belegost', partialBelegost)
  assert.ok(clean)
  assert.deepEqual(clean.items, ['axe'])
  assert.equal(clean.flags.grassSearched, true)
  assert.equal(clean.flags.runeStep, 2)
  assert.equal(clean.flags.raftReady, false)

  saveAutoSave('belegost', { state: clean, undo: [], log: [] }, storage)
  const auto = loadAutoSave('belegost', storage)
  assert.equal(auto.state.moves, 4)
  assert.deepEqual(auto.state.items, ['axe'])
})

test('parseMetaCommand recognizes Czech and English save/load/export/import/menu commands', () => {
  assert.deepEqual(parseMetaCommand('ulož'), { kind: 'save', slot: 1 })
  assert.deepEqual(parseMetaCommand('save'), { kind: 'save', slot: 1 })
  assert.deepEqual(parseMetaCommand('ulož 3'), { kind: 'save', slot: 3 })
  assert.deepEqual(parseMetaCommand('ulož pozici 2 před trollem'), { kind: 'save', slot: 2, label: 'před trollem' })
  assert.deepEqual(parseMetaCommand('ulož před bránou'), { kind: 'save', slot: 1, label: 'před bránou' })
  assert.deepEqual(parseMetaCommand('ulož 2: u brány'), { kind: 'save', slot: 2, label: 'u brány' })
  assert.equal(parseMetaCommand('ulož 9')?.kind, 'invalid')

  assert.deepEqual(parseMetaCommand('nahraj'), { kind: 'load', slot: 1 })
  assert.deepEqual(parseMetaCommand('load 4'), { kind: 'load', slot: 4 })
  assert.deepEqual(parseMetaCommand('načti slot 5'), { kind: 'load', slot: 5 })
  assert.equal(parseMetaCommand('nahraj 0')?.kind, 'invalid')

  assert.deepEqual(parseMetaCommand('pozice'), { kind: 'menu' })
  assert.deepEqual(parseMetaCommand('sloty'), { kind: 'menu' })
  assert.deepEqual(parseMetaCommand('export'), { kind: 'export' })
  assert.deepEqual(parseMetaCommand('ulož do souboru'), { kind: 'export' })
  assert.deepEqual(parseMetaCommand('import'), { kind: 'import' })
  assert.deepEqual(parseMetaCommand('nahraj ze souboru'), { kind: 'import' })

  assert.deepEqual(parseMetaCommand('smaž 2'), { kind: 'delete', slot: 2 })
  assert.deepEqual(parseMetaCommand('smaž slot 3'), { kind: 'delete', slot: 3 })

  // Normal game commands must return null so game parser handles them
  assert.equal(parseMetaCommand('prozkoumej trávu'), null)
  assert.equal(parseMetaCommand('jdi na západ'), null)
  assert.equal(parseMetaCommand('nápověda'), null)
})
