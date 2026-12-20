import assert from 'node:assert/strict'
import test from 'node:test'
import { act, parse } from '../src/belegost/engine.ts'
import { has, hint, rooms, start } from '../src/belegost/world.ts'

test('full 45-room Belegost playthrough across all 4 layers reaches escape with Alqualamír', () => {
  const commands = [
    // === LAYER 1: PODHŮŘÍ (visit all 13 surface rooms!) ===
    'prozkoumej trávu',
    'vezmi sekeru',
    'jdi západ', // Dub
    'prozkoumej listí',
    'jdi nahoru', // Koruna
    'vezmi jablko',
    'jdi dolů', // Dub
    'dej jablko krkavci',
    'vezmi klíček',
    'jdi západ', // Vypálená osada
    'prozkoumej deska',
    'jdi sever', // Strážní hláska
    'prozkoumej dalekohled',
    'jdi východ', // Jezírko
    'vezmi ostrý křemen',
    'jdi východ', // Bystřina
    'vezmi brousek',
    'nabrus sekeru brousek',
    'jdi východ', // Opuštěná celnice
    'prozkoumej pult',
    'rozraz pokladnu sekerou',
    'vezmi obolus',
    'jdi západ', // Bystřina
    'jdi západ', // Jezírko
    'jdi jih', // Louka
    'jdi západ', // Dub
    'jdi jih', // Hřbitov výprav
    'vezmi lopatu',
    'jdi východ', // Pláň
    'jdi sever', // Louka
    'jdi východ', // Hluboký les
    'pokácej smrk',
    'vezmi kmen',
    'jdi východ', // Starý lom
    'vykop jáma lopatou',
    'vezmi páčidlo',
    'jdi západ', // Les
    'jdi západ', // Louka
    'jdi jih', // Pláň
    'použij kmen strž',
    'vezmi kahan',
    'vezmi olej',
    'nalej olej kahan',
    'prozkoumej kotlík',
    'vezmi mouchu',
    'jdi východ', // Brána pod horou
    'vezmi lišejník',
    'polej křoví olejem',
    'zapal křoví křemen',
    'odemkni bránu klíček',
    'jdi sever',

    // === LAYER 2: HORNÍ MĚSTO (visit all 13 upper rooms!) ===
    'prozkoumej mrtvý', // Mrtvý skřet — ten už volit nebude!
    'vezmi lano',
    'naber sud nádoba',
    'jdi sever', // Okupační vrátnice
    'vezmi razítko',
    'jdi jih', // Vstup
    'jdi východ', // Strážnice
    'prozkoumej spížírnu',
    'vezmi lůj',
    'jdi jih', // Laboratoř
    'prozkoumej receptář',
    'vezmi durman',
    'smíchej durman líh',
    'jdi východ', // Skřetí kasárna
    'vypač skříň páčidlem',
    'vezmi kolo',
    'jdi sever', // Závodní jídelna
    'vezmi propustku',
    'orazítkuj razítko propustku',
    'jdi sever', // Zatopený archiv
    'prozkoumej plány',
    'jdi jih', // Jídelna
    'jdi jih', // Kasárna
    'jdi západ', // Laboratoř
    'jdi sever', // Strážnice
    'dej lektvar skřetovi',
    'jdi východ', // Propast
    'uvaž lano pilíř',
    'jdi dolů', // Velká síň
    'jdi západ', // Kostnice
    'prozkoumej kosti',
    'vezmi meč',
    'jdi východ', // Velká síň
    'jdi sever', // Galerie run
    'stiskni kámen',
    'stiskni plamen',
    'stiskni kovadlina',
    'jdi východ', // Severní klenotnice
    'vezmi zlatou tyč',
    'jdi západ', // Galerie
    'jdi jih', // Velká síň

    // === LAYER 3: DŮLNÍ LABYRINT A ŠTOLY (visit all 9 mine rooms!) ===
    'jdi jih', // Vstup do štol
    'jdi východ', // Kolejiště
    'jdi východ', // Křišťálová jeskyně
    'jdi jih', // Houbová sluj
    'jdi západ', // Kancelář předáka
    'jdi západ', // Skřetí závora
    'ukaž propustku závorář',
    'jdi jih', // Pavoučí síň
    'použij mouchu pavouk',
    'použij meč pavouk',
    'vezmi oštěp',
    'jdi východ', // Větrací šachta
    'jdi východ', // Zatopená strojovna

    // === LAYER 4: HLUBINY BELEGOSTU (visit all 9 depth rooms!) ===
    'zapal kahan křemen',
    'jdi východ', // Černá chodba (přes tajný průchod ze strojovny!)
    'jdi východ', // Vyhaslá kovárna
    'jdi východ', // Strojovna mříže
    'nasaď kolo naviják',
    'namaž naviják lůj',
    'zatáhni naviják',
    'jdi jih', // Síň zapomenutých
    'prozkoumej relikviář',
    'jdi západ', // Trpasličí hladomorna
    'prozkoumej vězeň',
    'jdi sever', // Kovárna
    'jdi západ', // Černá chodba
    'použij oštěp troll',
    'jdi jih', // Zavalená krypta
    'prozkoumej sutiny',
    'rozsekej sutiny sekerou',
    'vezmi trámy',
    'jdi dolů', // Katakomby výběrčího
    'zaplať obolus přízrak',
    'jdi východ', // Most k svatyni
    'jdi východ', // Svatyně Alqualamíru
    'polož tyč podstavec',
    'vezmi alqualamír',

    // === VELKÝ ÚNIK PŘES ŘEKU ===
    'jdi západ', // Most
    'jdi západ', // Katakomby
    'jdi nahoru', // Sutiny
    'jdi sever', // Černá chodba
    'jdi západ', // Velká síň
    'jdi nahoru', // Propast
    'odvaž lano',
    'jdi západ', // Strážnice
    'jdi sever', // Podzemní řeka
    'použij trámy voda',
    'jdi sever', // Údolí za horou!
  ]

  let s = start
  for (const cmd of commands) {
    const prevMoves = s.moves
    s = act(s, parse(s, cmd))
    assert.equal(s.moves, prevMoves + 1, `Command failed to advance: ${cmd}`)
  }

  assert.equal(Object.keys(rooms).length, 45)
  assert.equal(s.room, 'escape')
  assert.equal(has(s, 'gem'), true)
  assert.equal(s.flags.raftReady, true)
  assert.equal(s.seen.length, 45)
  assert.match(hint(s), /přežil jsi/)
})

test('runic door rejects wrong sequence and unlocks only on Stone -> Flame -> Anvil', () => {
  let s = { ...start, room: 'gallery', seen: ['gallery'] }
  s = act(s, { verb: 'use', id: 'runeFlame' })
  assert.equal(s.flags.runeStep, 0)
  s = act(s, { verb: 'use', id: 'runeStone' })
  s = act(s, { verb: 'use', id: 'runeFlame' })
  s = act(s, { verb: 'use', id: 'runeAnvil' })
  assert.equal(s.flags.runeOpen, true)
})

test('bureaucratic orc checkpoint refuses unstamped form and accepts stamped pass', () => {
  let s = { ...start, room: 'checkpoint', seen: ['checkpoint'], items: ['form', 'stamp'] }
  const blankTry = act(s, { verb: 'use', id: 'form', on: 'bureaucratOrc' })
  assert.equal(blankTry.flags.passAccepted, false)
  assert.match(blankTry.message, /toaletní papír/)

  s = act(s, { verb: 'use', id: 'stamp', on: 'form' })
  assert.equal(has(s, 'stampedPass'), true)

  s = act(s, { verb: 'use', id: 'stampedPass', on: 'bureaucratOrc' })
  assert.equal(s.flags.passAccepted, true)
})

test('winch requires both bronze gear installed and grease oiled before raising portcullis', () => {
  let s = { ...start, room: 'winch', seen: ['winch'], items: ['gear', 'grease'] }
  const rawPull = act(s, { verb: 'use', id: 'lever' })
  assert.equal(rawPull.flags.portcullisOpen, false)
  assert.match(rawPull.message, /ozubené kolo/)

  s = act(s, { verb: 'use', id: 'gear', on: 'lever' })
  const dryPull = act(s, { verb: 'use', id: 'lever' })
  assert.equal(dryPull.flags.portcullisOpen, false)
  assert.match(dryPull.message, /zarezivělý/)

  s = act(s, { verb: 'use', id: 'grease', on: 'lever' })
  s = act(s, { verb: 'use', id: 'lever' })
  assert.equal(s.flags.portcullisOpen, true)
})

test('suspicious orc refuses raw alcohol and two-tier hints work', () => {
  const s = { ...start, room: 'cellar', seen: ['cellar'], items: ['alcohol'] }
  assert.match(act(s, { verb: 'use', id: 'alcohol', on: 'orc' }).message, /Holý líh/)

  const h1 = act(start, { verb: 'hint' })
  const h2 = act(h1, { verb: 'hint' })
  assert.notEqual(h1.message, h2.message)
})

test('open portcullis in catacomb lets player enter bridge once wraith is paid', () => {
  const base = { ...start, room: 'catacomb', seen: ['catacomb'], flags: { ...start.flags, portcullisOpen: true } }
  const blocked = act(base, { verb: 'use', id: 'portcullis' })
  assert.equal(blocked.room, 'catacomb')
  assert.match(blocked.message, /obolus/)

  const open = { ...base, flags: { ...base.flags, wraithPaid: true } }
  const entered = act(open, { verb: 'use', id: 'portcullis' })
  assert.equal(entered.room, 'bridge')
})

test('carrying Alqualamír seals main gate and guides escape via underground river, and accusative jámu works', () => {
  const atEntry = { ...start, room: 'entry', seen: ['entry'], items: ['gem'], flags: { ...start.flags, bridged: true, gateOpen: true } }
  const blocked = act(atEntry, { verb: 'go', to: 'mountain' })
  assert.equal(blocked.room, 'entry')
  assert.match(blocked.message, /podzemní řece/)

  const atQuarry = { ...start, room: 'quarry', seen: ['quarry'], items: ['shovel'] }
  const dug = act(atQuarry, parse(atQuarry, 'vykop jámu lopatou'))
  assert.equal(dug.flags.moundDug, true)
})
