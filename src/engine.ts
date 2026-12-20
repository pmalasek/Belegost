import {
  has,
  hint,
  objects,
  rooms,
  visible,
  wasTaken,
  type Direction,
  type PrologueFlags,
  type Room,
  type State,
  type Thing,
} from './world.ts'

export const verbs = { look: 'Prozkoumat', talk: 'Mluvit', take: 'Vzít', use: 'Použít', go: 'Jít' }
export type Verb = keyof typeof verbs
export type Action =
  | { verb: 'go'; to: Room }
  | { verb: 'use'; id: Thing; on?: Thing }
  | { verb: Exclude<Verb, 'go' | 'use'>; id: Thing }
  | { verb: 'hint' | 'around' | 'inventory' | 'unknown' | 'absent' | 'lost' | 'eat' }

const talkable: Thing[] = ['guard', 'host', 'dragon', 'rooster', 'well', 'cat', 'scarecrow', 'crows', 'rat', 'miller']
const portable = new Set<Thing>(['crank', 'hat', 'cloth', 'tea'])

export function choices(s: State, verb: Verb): Thing[] {
  if (verb === 'look') return [...visible(s), ...s.items, 'hero']
  if (verb === 'talk') return [...visible(s), ...s.items].filter((i) => talkable.includes(i))
  if (verb === 'take') return visible(s)
  if (verb === 'use') return [...s.items, ...visible(s)]
  return []
}

export function exits(s: State) {
  return Object.entries(rooms[s.room].exits) as [Direction, Room][]
}

export function act(s: State, a: Action): State {
  const f = s.flags
  const reply = (
    message: string,
    changes: Partial<Omit<State, 'flags'>> = {},
    flagPatch: Partial<PrologueFlags> = {},
  ): State => ({
    ...s,
    message,
    moves: s.moves + 1,
    ...changes,
    flags: Object.keys(flagPatch).length ? { ...s.flags, ...flagPatch } : s.flags,
  })

  const takeItem = (id: Thing, message: string, flagPatch: Partial<PrologueFlags> = {}): State =>
    reply(
      message,
      {
        items: has(s, id) ? s.items : [...s.items, id],
        taken: wasTaken(s, id) ? s.taken : [...s.taken, id],
      },
      flagPatch,
    )

  const swapItem = (from: Thing, to: Thing | null, message: string, flagPatch: Partial<PrologueFlags> = {}): State =>
    reply(
      message,
      {
        items: to ? s.items.map((i) => (i === from ? to : i)) : s.items.filter((i) => i !== from),
        taken: to && !wasTaken(s, to) ? [...s.taken, to] : s.taken,
      },
      flagPatch,
    )

  switch (a.verb) {
    case 'go':
      if (!exits(s).some(([, r]) => r === a.to)) return reply('Odtud tam cesta nevede. Zkus se podívat na mapu.')
      if (a.to === 'yard' && !s.open) return reply('Zamčeno. K odemčení potřebuješ strážného v provozuschopném stavu.')
      return reply('', { room: a.to, seen: s.seen.includes(a.to) ? s.seen : [...s.seen, a.to] })
    case 'hint':
      return reply(hint(s))
    case 'around':
      return reply('')
    case 'absent':
      return reply('Nic takového tu nevidíš. Zkus „rozhlédni se“.')
    case 'lost':
      return reply('Tudy to nepůjde. Cesty najdeš na mapě nebo přes šipky v obraze.')
    case 'unknown':
      return reply('Tomu nerozumím. Zkus třeba „prozkoumej bránu“, „jdi na západ“ nebo „pomoc“.')
    case 'eat':
      return reply(
        has(s, 'bread')
          ? 'Přes hledí neprojde ani hrášek — a tenhle bochník by ti stejně přerazil sanici.'
          : 'Přes hledí neprojde ani hrášek. Máš to vyzkoušené.',
      )
    case 'inventory':
      return reply(
        s.items.length
          ? 'V batohu máš ' + s.items.map((i) => objects[i][0].toLowerCase()).join(', ') + '.'
          : 'Batoh je prázdný.',
      )
  }

  const id = a.id
  if (![...visible(s), ...s.items, 'hero'].includes(id)) return reply('Tady nic takového není.')

  // === LOOK ===
  if (a.verb === 'look') {
    if (s.open && id === 'guard') return reply('Nespí. Jen velmi pomalu mrká a hlídá zbytkový klid.')
    if (s.open && id === 'door') return reply('Je otevřeno! Stačí jít na sever na nádvoří.')
    if (f.sunGiven && id === 'host') return reply('Zatím ani jednou neškytnul. Napínavé.')
    if (f.wellFixed && id === 'well') return reply('Rumpál je opravený a z hlubiny se občas ozývá uražené kváknutí.')
    if (f.millFixed && id === 'wheel') return reply('Mlýnské kolo se točí jak o život. Teď by tu šlo semlít i středověký chléb.')
    if (f.jarOpened && id === 'jar') return reply('Vypáčená sklenice po kyselých okurkách. Lák voní tak ostře, až slzí i meč.')
    if (f.scarecrowHappy && id === 'scarecrow') return reply('Strašák má slaměný klobouk naražený šikmo a vypadá jako ředitel pole.')
    if (f.signed && id === 'logbook') return reply('V knize směn skví tvůj kostrbatý podpis. Úřední šiml je nakrmen.')
    if (f.won && id === 'dragon') return reply('Drak si spokojeně hřeje tlapky o hrnek a už si balí kufr na „školení“.')
    return reply(objects[id][2])
  }

  // === TALK ===
  if (a.verb === 'talk') {
    switch (id) {
      case 'guard':
        return reply(
          s.open
            ? '„Pohni, ať můžu zase hlídat se zavřenýma očima.“'
            : '„Chrrr… až kohout zakokrhá… chrrr… odbory…“',
        )
      case 'host':
        return reply(
          f.sunGiven
            ? '„Díky! Už mě z toho bolelo celé patro. I to nad námi.“'
            : '„Za něco proti škytavce ti dám i to svoje… škyt… slunce! U bylinkářky za studnou prý vaří zázraky… škyt!“',
        )
      case 'well':
        return reply(
          f.wellFixed
            ? '„Klobouk jsi dostal, tak přestaň bušit vědrem a nech mě vládnout v klidu!“ ozve se z hlubiny žába s korunou.'
            : '„Haló!“ „Neřvi mi sem! A jestli chceš vytáhnout ten pitomý klobouk, co mi spadl na trůn, sežeň si napřed kliku k rumpálu!“',
        )
      case 'rooster':
        return reply(
          has(s, 'rooster')
            ? has(s, 'sun')
              ? '„Takhle nějak si představuji svítání! Vem mě ke strážnému u brány.“'
              : has(s, 'dirtySun')
                ? '„Tohle ušmudlané kolo od komína? Dokud se neblýská jak po výplatě, nekokrhám.“'
                : '„Bez zářivého slunce nekokrhám. Mám zásady.“'
            : '„Kokoko… kousek měkkých drobků by nebyl? Na celý bochník si zobák nezlomím.“',
        )
      case 'cat':
        return reply(
          f.potionBrewed
            ? '„Lektvar máš, čaj je na poličce. Teď už mě nech spát — mám náročnou noční šichtu na pultu.“'
            : '„Bylinkářka je na lázeňském pobytu. Do kotlíku na škytavku patří dvě věci: něco řádně kyselého ze sklepa a něco, co spolehlivě vyleká.“',
        )
      case 'scarecrow':
        return reply(
          f.scarecrowHappy
            ? '„Klobouk sedí jak ulitý! Vrány utekly až k sousednímu panství. Díky, rytíři!“'
            : '„Stávkuju! Vítr mi odfoukl slaměný klobouk někam ke studni. Dokud mi ho nevrátíš, nedám ti ani tuhle strašidelnou masku.“',
        )
      case 'crows':
        return reply('„Krá! Klobouk jsme viděly letět na sever ke studni! A teď neruš, hraju betla.“')
      case 'rat':
        return reply(
          '„Dobrý večer, odbory sklepa. Kliku od studny si klidně vem, nikdo ji neeviduje. A jestli chceš okurky, víko drží jak slib politika — chce to ostré železo.“',
        )
      case 'miller':
        return reply(
          f.millFixed
            ? '„Kolo šlape jak hodinky! Klidně si u mě semel cokoliv tvrdého — a nezapomeň na ten lešticí hadr na pytli.“'
            : '„Do kola se zamotal provaz a já tu nemám nic ostrého. Kdybys to něčím přeřízl, semelu ti klidně i žulový chléb.“',
        )
      case 'dragon':
        if (f.won) return reply('„A kdyby se ptala královna, jsem na dvoudenním školení o požární bezpečnosti!“')
        if (f.signed && !f.teaGiven)
          return reply('„Podpis nahoře vidím, výborně! Ještě ten heřmánkový čaj z bylinkářčiny chýše a klíče jsou tvoje.“')
        if (f.teaGiven && !f.signed)
          return reply('„Mmm, ten čaj je zázrak! Ještě vyběhni nahoru na Strážní věž podepsat knihu směn, ať je všechno v cajku.“')
        return reply(
          '„Sláva, střídání! Ale znáš královnu — bez předávacího protokolu ani ránu. Podepiš nahoře na věži knihu směn a přines mi heřmánkový čaj od bylinkářky.“',
        )
      default:
        return reply('Odpovědí je ti výmluvné ticho.')
    }
  }

  // === TAKE ===
  if (a.verb === 'take') {
    if (has(s, id)) return reply('To už máš v batohu.')
    if (id === 'dirtySun') return reply('„Ruce pryč! Leda výměnou za něco na škytavku,“ brání se hostinský.')
    if (id === 'rooster') return reply('Kohout uhnul. Nejdřív si ho budeš muset získat čerstvými drobky.')
    if (id === 'jar') {
      return reply(
        f.jarOpened
          ? 'Sklenice je už prázdná, okurky máš u sebe.'
          : 'Celou pětilitrovou zavařovačku do batohu nenacpeš — spíš vypač víko něčím ostrým.',
      )
    }
    if (id === 'cat') return reply('Kocour vystrčil drápy velikosti halapartny. „Zkus to ještě jednou a půjdeš na marodku.“')
    if (id === 'rat') return reply('„Nesahej na mě, jsem v pracovní neschopnosti!“ zapiští krysa.')
    if (portable.has(id)) {
      return takeItem(id, `Sebral jsi: ${objects[id][0]}.`)
    }
    return reply('Do batohu se to nevejde. Zkusil jsi to i naštorc.')
  }

  // === USE (standalone & targeted) ===
  const on = a.verb === 'use' ? a.on : undefined
  const pair = (x: Thing, y: Thing) => (id === x && on === y) || (id === y && on === x)

  if (id === 'bread' && on === 'hero') return act(s, { verb: 'eat' })
  if (id === 'crumbs' && on === 'hero') return act(s, { verb: 'eat' })

  // 1. Mill: Sword cuts jammed rope on wheel -> millFixed + cloth available
  if ((pair('sword', 'wheel') || pair('sword', 'miller') || (id === 'sword' && !on && s.room === 'mill') || (id === 'wheel' && !on && !f.millFixed && has(s, 'sword'))) && s.room === 'mill') {
    if (f.millFixed) return reply('Kolo už běží hladce, víc ho neřež.')
    return reply(
      'Jedním čistým švihem rodinného meče přetneš zamotaný provaz! Kolo se s klapotem roztočí a mlynář zajásá: „Konečně užitečný meč! Klidně si u nás něco semel — a vem si můj lešticí hadr na pytli.“',
      {},
      { millFixed: true },
    )
  }

  // 2. Mill: Bread -> Crumbs
  if ((pair('bread', 'wheel') || pair('bread', 'miller') || (id === 'bread' && !on && s.room === 'mill') || (id === 'wheel' && !on && f.millFixed && has(s, 'bread'))) && s.room === 'mill') {
    if (!f.millFixed) return reply('Mlýnské kolo stojí zaseklé provazem. Nejdřív ho musíš něčím ostrým uvolnit.')
    if (!has(s, 'bread')) return reply('Už tu nemáš nic tvrdého na mletí.')
    return swapItem(
      'bread',
      'crumbs',
      'Mlynář hodí tvůj žulový bochník pod mlýnský kámen. Chvíli to zní jako štěrk v pračce, ale za okamžik máš hrst prvotřídních čerstvých drobků!',
    )
  }

  // 3. Well: Hard bread rejected vs Crumbs accepted by rooster
  if ((pair('bread', 'rooster') || (id === 'bread' && !on && s.room === 'well')) && has(s, 'bread')) {
    return reply('Kohout do bochníku klovl a zazvonilo to jak kovadlina. „Z tohohle bych přišel o zobák! Nejdřív to někde rozemli na drobky!“')
  }
  if (id === 'bread' && on === 'well') {
    return reply('Žába ze studny chleba nejí. Prý drží přísnou bezlepkovou.')
  }
  if ((pair('crumbs', 'rooster') || (id === 'crumbs' && !on && s.room === 'well') || (id === 'rooster' && !on && has(s, 'crumbs'))) && s.room === 'well' && has(s, 'crumbs')) {
    return swapItem(
      'crumbs',
      'rooster',
      'Kohout vysál čerstvé drobky rychlostí berního úřadu a nastěhoval se ti do batohu. „Bez zářivého slunce ale nekokrhám. Mám zásady.“',
    )
  }

  // 4. Cellar: Sword opens pickle jar -> pickles
  if ((pair('sword', 'jar') || (id === 'sword' && !on && s.room === 'cellar') || (id === 'jar' && !on)) && s.room === 'cellar') {
    if (f.jarOpened) return reply('Zavařovačka už je otevřená a okurky máš.')
    if (!has(s, 'sword')) return reply('Holýma rukama zapečené víko nepovolí.')
    return takeItem(
      'pickles',
      'Osm generací rytířů právě zaúpělo v hrobě — ale rodinný meč odrazil víko na první pokus! Sebral jsi pár ďábelsky kyselých okurek.',
      { jarOpened: true },
    )
  }

  // 5. Well: Install crank -> wellFixed + hat appears
  if ((pair('crank', 'well') || (id === 'crank' && !on && s.room === 'well') || (id === 'well' && !on && has(s, 'crank'))) && s.room === 'well' && !f.wellFixed) {
    return swapItem(
      'crank',
      null,
      'Nasadíš kliku na rumpál a vytáhneš vědro. Uvnitř leží promáčený slaměný klobouk! Z hlubiny zavolá žába: „Konečně si to někdo odnesl, už týden mi to stínilo na trůn!“',
      { wellFixed: true },
    )
  }
  if (id === 'well' && !on && s.room === 'well') {
    return reply(
      f.wellFixed
        ? 'Vytáhl jsi prázdné vědro. Kromě vody obsahuje jen žabí žádost o klid a soukromí.'
        : 'Rumpál nemá kliku, takže vědro visí dole v šachtě. Někde v hostinci nebo ve sklípku by jedna být mohla.',
    )
  }

  // 6. Field: Give hat to scarecrow -> mask!
  if ((pair('hat', 'scarecrow') || (id === 'hat' && !on && s.room === 'field') || (id === 'scarecrow' && !on && has(s, 'hat'))) && s.room === 'field' && !f.scarecrowHappy) {
    return swapItem(
      'hat',
      'mask',
      'Nasazuješ strašákovi jeho slaměný klobouk. Okamžitě ukončí stávku, zamává rukávy a vyžene vrány přes tři katastry! Za odměnu ti dá strašidelnou masku.',
      { scarecrowHappy: true },
    )
  }

  // 7. Hut: Brew potion in cauldron (pickles + mask in any order!)
  if ((pair('pickles', 'cauldron') || (id === 'pickles' && !on && s.room === 'hut')) && s.room === 'hut' && has(s, 'pickles')) {
    if (f.cauldronMask) {
      return swapItem(
        'pickles',
        'potion',
        'Hodíš kyselé okurky k masce v kotlíku. Vývar zasyčí, zařve „BU!“ a srazil se v lahvičku zaručeného lektvaru na škytavku!',
        { cauldronPickles: true, potionBrewed: true },
      )
    }
    return swapItem(
      'pickles',
      null,
      'Vhodíš kyselé okurky do kotlíku. Polévka zbělala strachy — teď už do ní jen přihodit něco, co spolehlivě vyleká.',
      { cauldronPickles: true },
    )
  }
  if ((pair('mask', 'cauldron') || (id === 'mask' && !on && s.room === 'hut')) && s.room === 'hut' && has(s, 'mask')) {
    if (f.cauldronPickles) {
      return swapItem(
        'mask',
        'potion',
        'Ponoříš strašidelnou masku k kyselým okurkám. Kotlík nadskočil o píď, zařval „BU!“ a vyplivl hotový lektvar na škytavku!',
        { cauldronMask: true, potionBrewed: true },
      )
    }
    return swapItem(
      'mask',
      null,
      'Vhodíš strašidelnou masku do kotlíku. Bubliny se polekaně přikrčily — ještě tomu chybí něco pořádně kyselého.',
      { cauldronMask: true },
    )
  }
  if (id === 'cauldron' && s.room === 'hut') {
    if (f.potionBrewed) return reply('Kotlík už svou práci odvedl. Další lektvar by prý vyvolal škytavku zpětně.')
    if (f.cauldronPickles) return reply('V kotlíku plavou okurky. Ještě to chce přihodit něco děsivého.')
    if (f.cauldronMask) return reply('Z kotlíku na tebe zírá strašidelná maska. Ještě chybí něco pořádně kyselého.')
    return reply('Základ lektvaru jemně bublá. Kocour radil přidat něco kyselého a něco, co spolehlivě vyleká.')
  }

  // 8. Pub: Potion -> Dirty Sun
  if ((pair('potion', 'host') || pair('potion', 'dirtySun') || (id === 'potion' && !on && s.room === 'pub') || (id === 'host' && !on && has(s, 'potion'))) && s.room === 'pub' && has(s, 'potion')) {
    return swapItem(
      'potion',
      'dirtySun',
      'Hostinský přestal škytat už při pohledu na složení! Za odměnu ti sundal vývěsní štít: „Tady máš to slunce — je trochu od sazí z krbu, ale hadrem to pustí.“',
      { sunGiven: true },
    )
  }

  // 9. Anywhere: Polish Dirty Sun with Cloth -> Sun!
  if ((pair('cloth', 'dirtySun') || (id === 'cloth' && !on && has(s, 'dirtySun')) || (id === 'dirtySun' && !on && has(s, 'cloth'))) && has(s, 'cloth') && has(s, 'dirtySun')) {
    return reply(
      'Důkladně přeleštíš začouzený štít mlynářovým hadrem. Saze mizí a mosaz se rozzářila tak, že i měsíc přimhouřil oko!',
      {
        items: [...s.items.filter((i) => i !== 'cloth' && i !== 'dirtySun'), 'sun'],
        taken: wasTaken(s, 'sun') ? s.taken : [...s.taken, 'sun'],
      },
    )
  }

  // 10. Gate: Wake guard with Rooster + Polished Sun!
  if (id === 'door' && s.open) return act(s, { verb: 'go', to: 'yard' })
  if (id === 'sign') return reply(objects.sign[2])

  if (id === 'dirtySun' || on === 'dirtySun') {
    if (s.room === 'pub' && !f.sunGiven) return reply('Hostinský si slunce hlídá jak oko v hlavě. Chce za něj lék proti škytavce.')
    return reply('Slunce je celé černé od sazí. Kohout by se tomu leda vysmál — nejdřív ho vylešti nějakým hadrem.')
  }

  if (id === 'guard' || id === 'door' || id === 'rooster' || id === 'sun') {
    if (s.open) return reply('Jedno falešné svítání denně úplně stačí.')
    if (!has(s, 'rooster')) return reply('Potřebuješ budíček. Nejlépe takový, co má peří.')
    if (!has(s, 'sun')) {
      return reply(
        has(s, 'dirtySun')
          ? 'Kohout si znechuceně odfrkl: „Tohle není svítání, to je ekologická havárie! Vylešti to slunce.“'
          : 'Kohout odmítá kokrhat potmě. Kde jen sehnat náhradní slunce?',
      )
    }
    if (s.room !== 'gate') return reply('První řadu na tenhle koncert si zaslouží strážný u brány.')
    return reply(
      'Nad hlavou zvedáš vyleštěné zlaté slunce. „KYKYRIKÍ!“ Strážný vyskočí, zasalutuje a odemkne bránu na nádvoří.',
      { open: true },
    )
  }

  // 11. Tower: Sign shift logbook & ring night bell!
  if (id === 'logbook' && s.room === 'tower') {
    if (f.signed) return reply('V knize směn už tvůj podpis září. Podruhé by ti napočítali dvojitou službu.')
    if (f.teaGiven) {
      return reply(
        'Podepíšeš knihu směn úhledným křížkem. Z nádvoří se ozve drakovo spokojené „Díky, letím na školení!“ a na schodech zacinká svazek hradních klíčů. Noční směna je tvoje!',
        {},
        { signed: true, won: true },
      )
    }
    return reply(
      'Podepsal jsi převzetí směny do knihy. Úřední šiml spokojeně zařehtal — teď už jen donést drakovi dole heřmánkový čaj.',
      {},
      { signed: true },
    )
  }

  if (id === 'bell' && s.room === 'tower') {
    return reply('BÍÍÍM-BÁÁÁM! Z královského okna se ozve rozespalé „Ještě pět minut, nebo zdvojnásobím daně!“ Raději dál nezvoň.')
  }

  // 12. Yard: Give chamomile tea to Dragon!
  if ((pair('tea', 'dragon') || (id === 'tea' && !on && s.room === 'yard') || (id === 'dragon' && !on && has(s, 'tea'))) && s.room === 'yard' && has(s, 'tea')) {
    if (f.signed) {
      return swapItem(
        'tea',
        null,
        'Drak slastně usrkne heřmánkového čaje, hodí ti svazek klíčů a zamává křídlem: „Kniha podepsaná, čaj teplý — v šest vzbuď krále, já letím na školení!“ Gratulujeme, převzal jsi noční směnu!',
        { teaGiven: true, won: true },
      )
    }
    return swapItem(
      'tea',
      null,
      'Drak slastně usrkne z konvičky a blaženě přivře oči: „Výtečný heřmánek! Ještě skoč nahoru na věž podepsat knihu směn a klíče jsou tvoje.“',
      { teaGiven: true },
    )
  }

  // Atmospheric fallbacks
  if (id === 'sword') return reply('Meč cinkl. Zní to draze — na boj to nevypadá, ale na tvrdý provaz nebo zatuhlé víko se určitě hodí.')
  if (id === 'bread') return reply('Tvrdý bochník sotva ukousneš. Ve Starém mlýně by z něj šly udělat prvotřídní drobky.')
  if (id === 'crumbs') return reply('Pár drobků ti propadlo rukavicí. U studny na západě se ozvalo nadějné kdáknutí.')
  if (id === 'potion') return reply('Na škytavku netrpíš. V hostinci na východě se ale ozývá podezřelé „škyt“!')
  if (id === 'cloth') return reply('Měkký lněný hadr. Teď jen najít něco ušmudlaného k vyleštění.')
  if (id === 'crank') return reply('Železná klika od studničního rumpálu. Tady ji není kam nasadit.')
  if (id === 'pickles') return reply('Okurky jsou tak kyselé, že samotné patří leda do alchymistického kotlíku.')
  if (id === 'hat') return reply('Na přilbu si slamák nenasadíš. Ale někomu na mýtině na jihu by se moc hodil.')
  if (id === 'mask') return reply('Strašidelná maska. Do kotlíku na lekací lektvar proti škytavce jak dělaná.')
  if (id === 'tea') return reply('Voní heřmánkem. Někdo ospalý za hradní branou by za něj dal i klíče.')

  return reply('Tohle raději nech na pokoji.')
}

export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9?]+/g, ' ')
    .trim()
}

const words: Record<Verb, string> = {
  go: 'jdi jit bez jdu prejdi vejdi projdi jdeme odejdi vydej dojdi vrat vstup vylez slez',
  look: 'prozkoumat prozkoumej zkoumat prohledni prohledat prohledej podivej omrkni koukni precti cti zkoumej',
  talk: 'mluvit mluv promluv rekni oslov zeptej popovidej pokecat pokec',
  take: 'vezmi vzit vem seber sebrat zvedni zvednout ukradni chyt chytni',
  use: 'pouzit pouzij dej ukaz nabidni nakrm krm probud vzbud otevri odemkni zazvon vymen vytahni prerizni uvolni semel umel vypac nasad uvar udelej hod pridej vylesti otri ocisti podepis zapis zapsat',
}

const directions: Record<Direction, string> = {
  north: 'sever s severu severem',
  east: 'vychod v vychodem vychodu',
  south: 'jih j jihu jihem',
  west: 'zapad z zapadem zapadu',
  up: 'nahoru n horu nahore vylez',
  down: 'dolu d dole slez',
}

export function parse(s: State, input: string): Action {
  const cmd = normalize(input)
  const [first, ...rest] = cmd.split(' ')
  if (!first) return { verb: 'unknown' }
  if (['pomoc', 'napoveda', 'help', '?', 'rada'].includes(first)) return { verb: 'hint' }
  if (['rozhledni', 'okoli', 'popis', 'rozhlednout'].includes(first) || cmd === 'koukni se' || cmd === 'podivej se')
    return { verb: 'around' }
  if (first === 'i' || first === 'inventar' || first === 'batoh') return { verb: 'inventory' }
  if (['snez', 'kousni', 'vypij', 'snist', 'jez', 'jist'].includes(first)) return { verb: 'eat' }

  const verb = (Object.keys(words) as Verb[]).find((k) => words[k].split(' ').includes(first))
  const tokens = verb ? rest : [first, ...rest]
  const matches = (names: string) => names.split(' ').some((n) => tokens.includes(n))

  if (!verb || verb === 'go') {
    const dir = (Object.keys(directions) as Direction[]).find((k) => matches(directions[k]))
    if (!dir && s.room === 'gate' && matches(rooms.gate.aliases)) return { verb: 'go', to: 'yard' }
    const to = dir
      ? exits(s).find(([d]) => dir === d)?.[1]
      : (Object.keys(rooms) as Room[]).find((r) => matches(rooms[r].aliases) && exits(s).some(([, dst]) => dst === r))
    if (to) return { verb: 'go', to }
    if (dir || verb === 'go') return { verb: 'lost' }
  }

  if (!verb) return { verb: 'unknown' }
  if (verb === 'look' && (!rest.length || rest[0] === 'okoli')) return { verb: 'around' }

  const sceneFirst = verb === 'take' || ['zazvon', 'podepis', 'zapis', 'otevri'].includes(first)
  const ids: Thing[] = sceneFirst ? [...visible(s), ...s.items, 'hero'] : [...s.items, ...visible(s), 'hero']
  const scored = ids
    .map((id) => {
      const aliases = objects[id][1].split(' ')
      const hits = rest.filter((t) => aliases.includes(t))
      return { id, score: hits.length, firstIdx: hits.length ? rest.indexOf(hits[0]) : 999 }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.firstIdx - b.firstIdx)

  if (scored.length) {
    const primary = scored[0].id
    const primaryAliases = objects[primary][1].split(' ')
    const secondary = scored.find(
      (x) => x.id !== primary && rest.some((t) => objects[x.id][1].split(' ').includes(t) && !primaryAliases.includes(t)),
    )?.id
    if (verb === 'use') return { verb: 'use', id: primary, on: secondary }
    return { verb, id: primary }
  }
  return { verb: 'absent' }
}
