export const rooms = {
  gate: {
    name: 'Před hradní branou',
    short: 'Brána',
    aliases: 'brana hradu brany branou brane branu hrad',
    x: 88,
    y: 76,
    exits: { west: 'well', east: 'pub', north: 'yard' },
  },
  well: {
    name: 'Lesní studna',
    short: 'Studna',
    aliases: 'studna studne studny studnu les lesa',
    x: 26,
    y: 76,
    exits: { east: 'gate', north: 'hut', south: 'field' },
  },
  hut: {
    name: 'Bylinkářčina chýše',
    short: 'Chýše',
    aliases: 'chyse chysi chata chatrce bylinkarka bylinky chalupa',
    x: 26,
    y: 42,
    exits: { south: 'well' },
  },
  field: {
    name: 'Mýtina se strašákem',
    short: 'Mýtina',
    aliases: 'mytina mytinu mytine pole strasak zahon',
    x: 26,
    y: 110,
    exits: { north: 'well' },
  },
  pub: {
    name: 'U Zlatého slunce',
    short: 'Hostinec',
    aliases: 'hostinec hospoda hospody hostince vycep vycepu hostinci hospode zlateho',
    x: 144,
    y: 76,
    exits: { west: 'gate', east: 'mill', down: 'cellar' },
  },
  cellar: {
    name: 'Hostinský sklípek',
    short: 'Sklípek',
    aliases: 'sklipek sklipku sklep sklepa sklepeni dolu',
    x: 144,
    y: 110,
    exits: { up: 'pub' },
  },
  mill: {
    name: 'Starý mlýn',
    short: 'Mlýn',
    aliases: 'mlyn mlyna mlynu mlynar potok',
    x: 194,
    y: 76,
    exits: { west: 'pub' },
  },
  yard: {
    name: 'Hradní nádvoří',
    short: 'Nádvoří',
    aliases: 'nadvori dovnitr hradiste',
    x: 88,
    y: 42,
    exits: { south: 'gate', up: 'tower' },
  },
  tower: {
    name: 'Strážní věž',
    short: 'Věž',
    aliases: 'vez veze vezi nahoru ochoz straznice',
    x: 88,
    y: 14,
    exits: { down: 'yard' },
  },
} as const

export type Room = keyof typeof rooms

export const directions = {
  north: 'Sever',
  east: 'Východ',
  south: 'Jih',
  west: 'Západ',
  up: 'Nahoru',
  down: 'Dolů',
} as const

export type Direction = keyof typeof directions

export const objects = {
  // Inventory items
  sword: [
    'Meč',
    'mec mece mecem zbran cepel',
    'V rodině se dědí po osm generací. Zatím s ním všichni jen mazali chleba — ale na zaseklý provaz nebo zatuhlé víko by stačit mohl.',
  ],
  bread: [
    'Chléb',
    'chleb chleba chlebem pecivo bochnik',
    'Celozrnný bochník tvrdý jak žulový patník. Když s ním klepneš o přilbu, zazvoní to až na radnici.',
  ],
  crumbs: [
    'Čerstvé drobky',
    'drobky drobku drobkama strouhanka drobecky',
    'Jemně umleté drobky z tvého nerozbitného chleba. Pro drůbež prvotřídní delikatesa.',
  ],
  cloth: [
    'Lešticí hadr',
    'hadr hadru hadrem utirka uterka latka lestidlo',
    'Měkký lněný hadr od mlynáře. Ideální na vyleštění zašlé mosazi — nebo reputace.',
  ],
  crank: [
    'Klika k rumpálu',
    'klika kliku kliky klikou rumpal paka',
    'Železná klika od studničního rumpálu. Hostinský ji schoval do sklepa, aby mu v noci nikdo netahal vodu zdarma.',
  ],
  pickles: [
    'Kyselé okurky',
    'okurky okurka okurek okurkami lak kyselo',
    'Tak kyselé, že jen pohled na ně stáhne obličej do úředního úsměvu.',
  ],
  hat: [
    'Slaměný klobouk',
    'klobouk klobouku kloboukem cepice slameny',
    'Promáčený, ale pořád hrdý slamák s pentlí. Očividně někomu z mýtiny citelně chybí.',
  ],
  mask: [
    'Strašidelná maska',
    'maska masku masky maskou skraboska bubak',
    'Vyřezávaná škraboška s vyvalenýma očima. Úředně schválená k vyvolání leknutí prvního stupně.',
  ],
  potion: [
    'Lektvar na škytavku',
    'lektvar lektvaru lektvarem lahvicka lahev napoj lek',
    'Zaručený lék na škytavku. Na etiketě stojí: „Před užitím vylekat. Po užití nekomentovat chuť.“',
  ],
  dirtySun: [
    'Začouzené slunce',
    'slunce sluncem zacouzene stit vyvesni cedule ceduli erb',
    'Vývěsní mosazný štít ve tvaru slunce, ale od komínových sazí je černý jak svědomí výběrčího daní.',
  ],
  sun: [
    'Zlaté slunce',
    'slunce sluncem zlate stit vyvesni cedule ceduli erb',
    'Vyleštěný mosazný štít. Zblízka ruční práce, z dálky přesvědčivé svítání.',
  ],
  rooster: [
    'Kohout',
    'kohout kohouta kohoutem kohoutovi ptak kokrhac slepice',
    'Na kroužku má vyryto „Budík. Spouští se při zářivém východu slunce.“',
  ],
  tea: [
    'Heřmánkový čaj',
    'caj caje cajem hermanek hermankovy konvicka salek',
    'Teplá konvička voňavého heřmánku s lístečkem: „Uspí i draka po dvou přesčasech.“',
  ],

  // Scene objects & NPCs
  guard: [
    'Strážný',
    'strazny strazneho straznemu straznym straz strazce strazcem skret skreta skretem hlidac hlidace',
    'Za opaskem má služební předpis: „Bránu odemknout při prvním zakokrhání. Dřív ani ránu.“',
  ],
  door: [
    'Brána',
    'brana branu brany branou vrata dvere brane',
    'Zevnitř je slyšet mohutné chrápání. Strážný je proti tomu úplné ticho.',
  ],
  sign: [
    'Rozcestník',
    'rozcestnik ukazatel cedule ceduli sipka smerovka',
    'Na západě je studna, chýše a mýtina; na východě hostinec a starý mlýn. Pod tím někdo připsal: „Vodu na vlastní nebezpečí.“',
  ],
  well: [
    'Studna',
    'studna studny studnu studne studnou rumpal vedro',
    'V hlubině sedí žába s korunou. Rumpál nahoře nemá kliku, takže vědro jen bezmocně visí v šachtě.',
  ],
  cat: [
    'Mluvící kocour',
    'kocour kocoura kocourovi kocourem kocka kocku',
    'Černý kocour s monoklem a šálou. Zjevně se považuje za vedoucího směny.',
  ],
  cauldron: [
    'Kotlík',
    'kotlik kotliku kotlikem kotel hrnec',
    'Měděný kotlík s vlažným základem lektvaru proti škytavce. Voní po šalvěji, ale ještě tomu chybí grády.',
  ],
  scarecrow: [
    'Strašák',
    'strasak strasaka strasakovi strasakem panak',
    'Rozčepýřený strašák s transparentem „BEZ KLOBOUKU NEPLAŠÍM“. Pod paží sveřepě svírá strašidelnou masku.',
  ],
  crows: [
    'Drzé vrány',
    'vrany vrana vranam ptaci havrani',
    'Tři vrány hrají na plotě mariáš a strašákovi posměšně tleskají křídly.',
  ],
  host: [
    'Hostinský',
    'hostinsky hostinskeho hostinskemu hostinskym hospodsky hospodskeho hospodskym vycepni krcmar',
    'Škytá tak silně, že s každým škytnutím přibude v pivu pěna a ze stropu opadne omítka.',
  ],
  rat: [
    'Úřední krysa',
    'krysa krysu krysy kryse krysou mys mysi urednik',
    'Krysa v drátěných brýlích si pečlivě vede evidenci sudů. Kolem krku má cedulku „Zástupce odborů sklepa“.',
  ],
  jar: [
    'Zavařovačka',
    'zavarovacka zavarovacku sklenice sklenici viko okurky',
    'Obří sklenice kyselých okurek. Plechové víko je tak zapečené, že holýma rukama s ním nehne ani kovář.',
  ],
  miller: [
    'Mlynář',
    'mlynar mlynare mlynari mlynarem',
    'Mlynář od hlavy k patě bílý od mouky. Zamyšleně hledí na zamotané lano u mlýnského kola a čeká na zázrak.',
  ],
  wheel: [
    'Mlýnské kolo',
    'kolo kola kolem mlynske soukoli provaz uzel',
    'Těžké dřevěné kolo se ani nehne — kolem hřídele se pevně zamotal silný konopný provaz.',
  ],
  dragon: [
    'Drak',
    'drak draka drakovi drakem',
    'Obří zelený drak v puntíkované noční čepici. Na krku má rolničku a pod očima kruhy ze sto let nočních směn.',
  ],
  logbook: [
    'Kniha směn',
    'kniha knihu knihy knize knizek protokol zapis brk',
    'Těžká hradní kniha v kožené vazbě s namočeným husím brkem. Poslední řádek hlásá: „Noční hlídka — převzal: ________“.',
  ],
  bell: [
    'Noční zvon',
    'zvon zvonu zvonem zvonek zvonit',
    'Mosazný poplašný zvon s nápisem: „Zvonit jen při požáru, invazi, nebo když dojdou koláče.“',
  ],
  hero: [
    'Rytíř',
    'rytir rytire sebe ja hrdina',
    'Přilba po dědovi, plášť po babičce. Odvaha má přijít poštou, ale na noční směnu už máš smlouvu.',
  ],
} as const

export type Thing = keyof typeof objects

export type PrologueFlags = {
  millFixed: boolean
  wellFixed: boolean
  jarOpened: boolean
  scarecrowHappy: boolean
  cauldronPickles: boolean
  cauldronMask: boolean
  potionBrewed: boolean
  sunGiven: boolean
  signed: boolean
  teaGiven: boolean
  won: boolean
}

export const defaultPrologueFlags: PrologueFlags = {
  millFixed: false,
  wellFixed: false,
  jarOpened: false,
  scarecrowHappy: false,
  cauldronPickles: false,
  cauldronMask: false,
  potionBrewed: false,
  sunGiven: false,
  signed: false,
  teaGiven: false,
  won: false,
}

export type State = {
  room: Room
  items: Thing[]
  seen: Room[]
  taken: Thing[]
  open: boolean
  flags: PrologueFlags
  moves: number
  message: string
}

export const start: State = {
  room: 'gate',
  items: ['sword', 'bread'],
  seen: ['gate'],
  taken: ['sword', 'bread'],
  open: false,
  flags: { ...defaultPrologueFlags },
  moves: 0,
  message:
    'Přišel jsi převzít noční směnu na hradě, ale brána je zamčená a strážný chrápe pod ochranou odborů. Zkus se porozhlédnout po podhradí.',
}

export const has = (s: State, id: Thing) => s.items.includes(id)
export const wasTaken = (s: State, id: Thing) => s.taken.includes(id)

export function visible(s: State): Thing[] {
  const f = s.flags
  switch (s.room) {
    case 'gate':
      return ['guard', 'door', 'sign']
    case 'well': {
      const list: Thing[] = ['well']
      if (!wasTaken(s, 'rooster')) list.unshift('rooster')
      if (f.wellFixed && !wasTaken(s, 'hat')) list.push('hat')
      return list
    }
    case 'hut': {
      const list: Thing[] = ['cat', 'cauldron']
      if (!wasTaken(s, 'tea')) list.push('tea')
      return list
    }
    case 'field':
      return f.scarecrowHappy ? ['scarecrow'] : ['scarecrow', 'crows']
    case 'pub':
      return f.sunGiven ? ['host'] : ['host', 'dirtySun']
    case 'cellar': {
      const list: Thing[] = ['rat', 'jar']
      if (!wasTaken(s, 'crank')) list.push('crank')
      return list
    }
    case 'mill': {
      const list: Thing[] = ['miller', 'wheel']
      if (f.millFixed && !wasTaken(s, 'cloth')) list.push('cloth')
      return list
    }
    case 'yard':
      return ['dragon']
    case 'tower':
      return ['logbook', 'bell']
  }
}

export function description(s: State): string {
  const f = s.flags
  switch (s.room) {
    case 'gate':
      return s.open
        ? 'Rozespalý [guard:strážný] odemkl [door:bránu]. Na severu tě čeká hradní nádvoří a předání noční směny.'
        : 'Stojíš před mohutnou [door:bránou]. Vedle ní podřimuje [guard:strážný] a ze spánku mumlá cosi o přesčasech. Vlevo trčí nakřivo [sign:rozcestník].'
    case 'well':
      return (
        'Uprostřed lesního palouku stojí kamenná [well:studna]' +
        (f.wellFixed
          ? !wasTaken(s, 'hat')
            ? ' s opraveným rumpálem — na obrubě leží vytažený [hat:slaměný klobouk].'
            : ' s opraveným rumpálem a uraženou žábou kdesi dole.'
          : ', ale na rumpálu chybí klika.') +
        (wasTaken(s, 'rooster')
          ? ' Na kamenech zůstalo jen pár drobků a jedno úředně ověřené pírko.'
          : ' Na kraji přešlapuje hladový [rooster:kohout] a podezřívavě si prohlíží tvůj batoh.') +
        ' Cesty vedou na sever k chýši, na jih na mýtinu a na východ k bráně.'
      )
    case 'hut':
      return (
        'Voňavá bylinkářčina chýše plná sušených svazků. Nad ohništěm probublává [cauldron:kotlík]' +
        (f.potionBrewed
          ? ' — lektvar proti škytavce už máš hotový.'
          : f.cauldronPickles && !f.cauldronMask
            ? ' s kyselými okurkami; ještě chybí něco strašidelného.'
            : !f.cauldronPickles && f.cauldronMask
              ? ' se strašidelnou maskou; ještě chybí něco pořádně kyselého.'
              : '.') +
        ' Na pultu se rozvaluje [cat:mluvící kocour]' +
        (!wasTaken(s, 'tea') ? ' vedle horké konvičky s [tea:heřmánkovým čajem].' : '.')
      )
    case 'field':
      return f.scarecrowHappy
        ? 'Na mýtině se pyšně tyčí [scarecrow:strašák] v novém slaměném klobouku. Drzé vrány vzaly roha až za okresní hranici.'
        : 'Mýtinu obsadily [crows:drzé vrány] hrající karty. Uprostřed stávkuje prostovlasý [scarecrow:strašák] s cedulí „BEZ KLOBOUKU NEPLAŠÍM“.'
    case 'pub':
      return (
        (f.sunGiven
          ? '[host:Hostinský] si blaženě užívá ticho. Podnik právě přejmenoval na U Dvou Hřebíků.'
          : 'Za pultem nešťastně škytá [host:hostinský]. Nad hlavou se mu při každém „škyt“ nebezpečně houpe začouzené [dirtySun:zlaté slunce].') +
        ' Padací dvířka vedou dolů do sklípku a na východě klape starý mlýn.'
      )
    case 'cellar':
      return (
        'Chladný sklípek plný sudů. Na prázdném soudku sedí [rat:úřední krysa] v brýlích. Na polici stojí zapečetěná [jar:zavařovačka]' +
        (f.jarOpened ? ' (už otevřená)' : ' plná kyselých okurek') +
        (!wasTaken(s, 'crank') ? ' a na zdi visí železná [crank:klika k rumpálu].' : '.')
      )
    case 'mill':
      return (
        'U potoka stojí starý mlýn. ' +
        (f.millFixed
          ? '[wheel:Mlýnské kolo] se vesele otáčí a [miller:mlynář] si pobrukuje.' +
            (!wasTaken(s, 'cloth') ? ' Na pytli mouky leží [cloth:lešticí hadr].' : '')
          : 'Těžké [wheel:mlýnské kolo] stojí zaseklé zamotaným provazem a [miller:mlynář] bezradně krčí rameny.')
      )
    case 'yard':
      return f.won
        ? 'Na nádvoří spokojeně oddychuje [dragon:drak] s hrnkem čaje. Klíče od hradu jsou tvoje — noční směna právě začala!'
        : f.teaGiven
          ? 'Spokojený [dragon:drak] usrkává heřmánkový čaj v noční čepici. Už stačí jen nahoře na Strážní věži podepsat knihu směn!'
          : f.signed
            ? '[dragon:Drak] v noční čepici kývá uznale k podpisu z věže: „Teď už jen ten heřmánkový čaj a jdu na kutě!“'
            : 'Za branou čeká zívající [dragon:drak] v noční čepici. „Sláva, střídání! Než ti dám klíče, skoč nahoru na věž podepsat knihu směn a dones mi heřmánkový čaj!“'
    case 'tower':
      return (
        'Z vrcholku strážní věže je vidět celé noční podhradí. Na stolku leží otevřená [logbook:kniha směn]' +
        (f.signed ? ' s tvým úhledným podpisem' : ' a namočený brk') +
        '. Nad hlavou se pohupuje těžký [bell:noční zvon].'
      )
  }
}

export function hint(s: State): string {
  const f = s.flags
  if (f.won) return 'Noční směna úspěšně převzata! Můžeš pokračovat do hlavního dobrodružství Belegost (1989).'

  if (s.open) {
    if (!f.signed) return 'Z hradního nádvoří vylez nahoru na Strážní věž a podepiš knihu směn.'
    if (!has(s, 'tea') && !f.teaGiven) return 'V Bylinkářčině chýši (na sever od studny) vezmi heřmánkový čaj pro draka.'
    return 'Na Hradním nádvoří podej drakovi heřmánkový čaj a převezmi noční směnu!'
  }

  // Branch 1: Mill + Bread -> Crumbs -> Rooster
  if (!f.millFixed) {
    return 'Východně od hostince stojí Starý mlýn se zaseklým kolem. Zkus na provaz použít svůj rodinný meč.'
  }
  if (!wasTaken(s, 'cloth')) {
    return 'Ve Starém mlýně seber lešticí hadr — bude se hodit na zašlou mosaz.'
  }
  if (has(s, 'bread')) {
    return 'Tvůj chléb je moc tvrdý pro kohouta. Nech ho ve Starém mlýně rozemlít na čerstvé drobky.'
  }
  if (!wasTaken(s, 'rooster')) {
    return 'U Lesní studny nakrm hladového kohouta čerstvými drobky.'
  }

  // Branch 2: Cellar + Well + Field + Hut -> Potion -> Dirty Sun -> Polished Sun
  if (!f.jarOpened) {
    return 'V Hostinském sklípku (dolů z hostince) otevři zavařovačku s kyselými okurkami pomocí meče.'
  }
  if (!wasTaken(s, 'crank')) {
    return 'V Hostinském sklípku seber kliku k rumpálu.'
  }
  if (!f.wellFixed) {
    return 'U Lesní studny nasaď kliku na rumpál a vytáhni vědro z hlubiny.'
  }
  if (!wasTaken(s, 'hat') && !f.scarecrowHappy) {
    return 'U Lesní studny seber vytažený slaměný klobouk.'
  }
  if (!f.scarecrowHappy) {
    return 'Na Mýtině se strašákem (jih od studny) dej slaměný klobouk stávkujícímu strašákovi.'
  }
  if (!f.potionBrewed) {
    return 'V Bylinkářčině chýši (sever od studny) hoď do kotlíku kyselé okurky i strašidelnou masku.'
  }
  if (!f.sunGiven) {
    return 'V hostinci U Zlatého slunce nabídni hostinskému lektvar na škytavku.'
  }
  if (has(s, 'dirtySun')) {
    return 'Slunce je celé od sazí. Vylešti ho v batohu pomocí lešticího hadru!'
  }
  return 'U hradní brány ukaž kohoutovi vyleštěné zlaté slunce a vzbuď strážného.'
}
