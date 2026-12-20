import {
  has,
  hint,
  objects,
  rooms,
  visible,
  wasTaken,
  type Direction,
  type Flags,
  type Room,
  type State,
  type Thing,
} from './world.ts'

export const verbs = { look: 'Prozkoumat', talk: 'Mluvit', take: 'Vzít', use: 'Použít', go: 'Jít' } as const
export type Verb = keyof typeof verbs

export type Action =
  | { verb: 'go'; to: Room }
  | { verb: 'use'; id: Thing; on?: Thing }
  | { verb: Exclude<Verb, 'go' | 'use'>; id: Thing }
  | { verb: 'hint' | 'around' | 'inventory' | 'unknown' | 'absent' | 'lost' | 'eat' | 'wait' }

export function exits(s: State): [Direction, Room][] {
  return Object.entries(rooms[s.room].exits) as [Direction, Room][]
}

export function choices(s: State, verb: Verb): Thing[] {
  if (verb === 'look') return [...visible(s), ...s.items, 'hero']
  if (verb === 'talk')
    return [...visible(s), ...s.items].filter((i) =>
      ['raven', 'pond', 'skullSurface', 'deadScout', 'deadOrc', 'orc', 'alchemist', 'statue', 'skull', 'bureaucratOrc', 'skeletonBoss', 'spider', 'troll', 'prisoner', 'wraith'].includes(i),
    )
  if (verb === 'take') return visible(s)
  if (verb === 'use') return [...s.items, ...visible(s)]
  return []
}

const portable = new Set<Thing>([
  'axe',
  'apple',
  'key',
  'shovel',
  'crowbar',
  'flint',
  'whetstone',
  'silverCoin',
  'log',
  'lamp',
  'oil',
  'flask',
  'alcohol',
  'herb',
  'spicedBrew',
  'grease',
  'stamp',
  'form',
  'stampedPass',
  'gear',
  'fly',
  'moss',
  'rope',
  'sword',
  'rod',
  'spear',
  'beams',
  'gem',
])

export function act(s: State, a: Action): State {
  const f = s.flags
  const reply = (
    message: string,
    changes: Partial<Omit<State, 'flags'>> = {},
    flagPatch: Partial<Flags> = {},
  ): State => ({
    ...s,
    message,
    moves: s.moves + 1,
    hintLevel: 0,
    ...changes,
    flags: Object.keys(flagPatch).length ? { ...s.flags, ...flagPatch } : s.flags,
  })

  const takeItem = (id: Thing, message: string, flagPatch: Partial<Flags> = {}): State =>
    reply(
      message,
      {
        items: has(s, id) ? s.items : [...s.items, id],
        taken: wasTaken(s, id) ? s.taken : [...s.taken, id],
      },
      flagPatch,
    )

  const swapItem = (from: Thing, to: Thing | null, message: string, flagPatch: Partial<Flags> = {}): State =>
    reply(
      message,
      {
        items: to ? s.items.map((i) => (i === from ? to : i)) : s.items.filter((i) => i !== from),
        taken: to && !wasTaken(s, to) ? [...s.taken, to] : s.taken,
      },
      flagPatch,
    )

  switch (a.verb) {
    case 'go': {
      if (!exits(s).some(([, r]) => r === a.to)) return reply('Tudy cesta nevede. Stěny v Belegostu na kompromisy nevěří.')
      if (a.to === 'mountain' && s.room === 'entry' && has(s, 'gem'))
        return reply('Hlavní bránu ven zavalil sesuv skály! Z hroutícího se Belegostu se dostaneš jedině po podzemní řece severně od strážnice.')
      if (a.to === 'mountain' && !f.bridged)
        return reply('Strž je hluboká a zbroj těžká. Kombinace pro kratší životopis.')
      if (a.to === 'entry' && !f.gateOpen)
        return reply(
          f.bushBurned
            ? 'Železná brána se ani nehne. Zámek zjevně trvá na formálním představení.'
            : 'Černé trní je husté jak zeď a ostny vypadají, že tě rády poznají zblízka.',
        )
      if (a.to === 'chasm' && s.room === 'cellar' && !f.orcDrunk)
        return reply('Skřetí kaprál zvedne palici: „Kampak, plechovko? Tady je uzavřený provoz. Bez občerstvení neotravuj.“')
      if (a.to === 'hall' && s.room === 'chasm' && !f.ropeTied)
        return reply('Pod okrajem je dobrých dvacet sáhů prázdna. Sletět to můžeš jen jednou.')
      if (a.to === 'chasm' && s.room === 'hall' && !f.ropeTied)
        return reply('Bez uvázaného lana se po hladké skále nahoru nevyhrabeš.')
      if (a.to === 'treasury' && s.room === 'gallery' && !f.runeOpen)
        return reply('Runové dveře drží jako přikované. Hrubá síla s nimi nehne — chtějí správné pořadí znaků.')
      if (a.to === 'web' && !f.passAccepted)
        return reply(
          s.room === 'checkpoint'
            ? 'Skřetí závorář bouchne razítkem o stůl: „Propustku vzor B-12 s kulatým razítkem! Bez razítka neprojde ani mor!“'
            : 'Zadní dveře do Pavoučí síně jsou z druhé strany zablokované skřetí závorou. Odtud to neobejdeš.',
        )
      if (a.to === 'dark' && !f.lampLit)
        return reply('Za prahem je tma hustá jak smůla. Vlézt tam bez světla je spolehlivý způsob, jak rozšířit sbírku kostnice.')
      if (a.to === 'rubble' && s.room === 'dark' && !f.trollGone)
        return reply('Kamený troll bez pohledu švihne paží do průchodu. Na vzdálenost meče to není férový dialog.')
      if (a.to === 'cells' && s.room === 'forge' && !f.trollGone)
        return reply('Chodba do hladomorny je zavalená troskami? Ne — spíš tudy táhne takový průvan z krypty, že bez odklizení trolla bys jen obcházal smrt. Zkus to přes Černou chodbu.')
      if (a.to === 'catacomb' && s.room === 'rubble' && !f.rubbleCleared)
        return reply('Průlez dolů drží zborcené kamení a polámané trámy.')
      if (a.to === 'bridge' && s.room === 'catacomb') {
        if (!f.portcullisOpen)
          return reply('Těžká padací mříž leží až na podlaze. Zvedací naviják bude o patro výš.')
        if (!f.wraithPaid)
          return reply('Přízrak ti bez námahy zastoupí cestu: „Poplatek za vstup do svatyně nebyl uhrazen. Stříbrný obolus, prosím.“')
      }
      if (a.to === 'escape' && s.room === 'river') {
        if (!f.raftReady) return reply('Ledový proud by tě v železe stáhl ke dnu dřív, než bys stihl litovat. Bez voru z dřevěných trámů a pevného lana ani krok.')
        if (!has(s, 'gem')) return reply('Vyplout z Belegostu s prázdnýma rukama? To by si i ta lebka v kostnici klepala na čelo.')
      }
      return reply('', {
        room: a.to,
        seen: s.seen.includes(a.to) ? s.seen : [...s.seen, a.to],
      })
    }
    case 'hint': {
      const nextLevel = Math.min(2, s.hintLevel + 1)
      return {
        ...s,
        message: hint(s, nextLevel >= 2),
        moves: s.moves + 1,
        hintLevel: nextLevel,
      }
    }
    case 'around':
      return reply('')
    case 'wait':
      return reply(
        s.room === 'cellar' && !f.orcDrunk
          ? 'Zkoušíš klasické „jít nikam“ z roku 1989. Skřet zívne: „Jestli čekáš, že se režim změní sám, tak si přines židli.“'
          : 'Chvíli tiše stojíš. Kdesi v hlubině odpadl kámen a zhasla další naděje. Jinak klid.',
      )
    case 'absent':
      return reply('Nic takového tu není. Belegost je chudý i na halucinace.')
    case 'lost':
      return reply('Tudy cesta nevede.')
    case 'unknown':
      return reply('Tomu nerozumím. Zkus mluvit stručněji — třeba „prozkoumej trávu“ nebo „jdi na západ“.')
    case 'eat':
      return reply(
        has(s, 'apple')
          ? 'Kyselé jablko přes železné hledí neprotlačíš. Ostatně ani žaludek ti za něj nepoděkuje.'
          : 'Přes ocelovou přilbu se jí bídně. Hlad počká, až přežiješ.',
      )
    case 'inventory':
      return reply(
        s.items.length
          ? 'V batohu táhneš: ' + s.items.map((i) => objects[i][0].toLowerCase()).join(', ') + '.'
          : 'Batoh je prázdný. Jen prach a přemrštěné sebevědomí.',
      )
  }

  const id = a.id
  if (![...visible(s), ...s.items, 'hero'].includes(id)) return reply('Tady nic takového není.')

  // === LOOK ===
  if (a.verb === 'look') {
    if (id === 'grass' && !f.grassSearched) {
      return reply('Rozhrneš zčernalou trávu. Pod drnem leží zrezivělá trpasličí sekera.', {}, { grassSearched: true })
    }
    if (id === 'leaves' && !f.leavesSearched) {
      return reply(
        'V mokrém listí zacinkal mosazný klíček. Jednooký krkavec na něj okamžitě dupl pařátem a vycenil zobák.',
        {},
        { leavesSearched: true },
      )
    }
    if (id === 'desk') {
      return reply(
        'Kniha celnice, zápis č. 402: „Skřeti prolomili bránu. Vyřizujeme reklamaci. Poplatek za vstup do svatyně zůstává 1 stříbrný obolus — úmrtí poplatníka není důvodem k prominutí. Poznámka na okraj: kdo zase plete pořadí run v galerii — nejdřív KÁMEN, pak PLAMEN, nakonec KOVADLINA. Kdo to zkazí potřetí, dostane dovolenou v kostnici.“',
        {},
        { deskSearched: true },
      )
    }
    if (id === 'strongbox' && f.strongboxOpened) {
      return reply(wasTaken(s, 'silverCoin') ? 'Rozražená železná pokladna. Už v ní zbyla jen rez a úřední prach.' : 'Rozražená pokladna. Na dně se chladně leskne stříbrný obolus.')
    }
    if (id === 'pot' && !f.potSearched) {
      return reply(
        'Zlato v kotlíku není ani omylem — jen spečený cín. Pod ním ale drobně tiká a bzučí mechanická mosazná moucha.',
        {},
        { potSearched: true },
      )
    }
    if (id === 'alcove' && !f.alcoveSearched) {
      return reply(
        'Mezi rozbitými hliněnými střepy v koutě spížírny leží zapomenutý kelímek tuhého trpasličího loje.',
        {},
        { alcoveSearched: true },
      )
    }
    if (id === 'bones' && !f.bonesSearched) {
      return reply('Mezi vybělenými žebry leží krátký trpasličí meč. Majitel už ho zjevně potřebovat nebude.', {}, { bonesSearched: true })
    }
    if (id === 'debris' && !f.debrisSearched) {
      return reply('Mezi zříceným kamením jsou zaklíněné zlámané vzpěry a několik dosud zdravých dřevěných trámů.', {}, { debrisSearched: true })
    }
    if (id === 'axe' && f.axeSharp) {
      return reply('Nabroušená trpasličí sekera. Ostří má studený lesk, který se dřevu ani rezavým zámkům nebude líbit.')
    }
    if (id === 'lamp') {
      if (f.lampLit) return reply('Důlní kahan hoří klidným, nažloutlým plamenem. V podzemí nejlepší přítel.')
      if (f.lampFilled) return reply('Kahan je naplněný palivem a knot je vlhký. Chybí už jen jiskra.')
      return reply(objects.lamp[2])
    }
    if (id === 'orc' && f.orcDrunk) {
      return reply('Skřetí kaprál spí spánkem člověka, kterému právě zrušili všechny porady.')
    }
    if (id === 'ravine' && f.bridged) {
      return reply('Těžký kmen sedí přes trhlinu bez jediného zakolísání.')
    }
    if (id === 'bush' && f.bushOiled) {
      return reply('Černé trní je nacucané olejem a páchne po hořlavině na deset kroků.')
    }
    if (id === 'lever' && f.portcullisOpen) {
      return reply('Páka je stažená až nadoraz. Někde v hlubině se zvedlo hodně železa.')
    }
    if (id === 'lever' && f.leverOiled) {
      return reply('Rezavý kloub je důkladně promazaný lojem. Teď by s pákou mělo jít pohnout.')
    }
    if (id === 'portcullis' && f.portcullisOpen) {
      return reply('Těžká železná mříž visí vysoko u stropu. Průchod na východ je volný.')
    }
    if (id === 'runeDoor' && f.runeOpen) {
      return reply('Kamenné dveře zajely do zdi. Cesta do severní klenotnice je otevřená.')
    }
    return reply(objects[id][2])
  }

  // === TALK ===
  if (a.verb === 'talk') {
    if (id === 'deadScout') return reply('Mrtvý zvěd už hlášení nepodává. Šíp v helmě je jasné stanovisko.')
    if (id === 'bureaucratOrc')
      return reply(
        f.passAccepted
          ? '„Soudruhu, razítko sedí, máte volnou cestu. Příjemné sežrání pavoukem!“'
          : '„Bez formuláře B-12 s kulatým razítkem okupačního výboru přes závoru neprojde ani vichřice!“',
      )
    if (id === 'skeletonBoss') return reply('Kostra předáka mlčí, ale ze seznamu směn je jasné, že za tuhle fušku mu nikdo nepřidal.')
    if (id === 'prisoner') return reply('Vězeň je tichý jak hrob — ostatně v něm už sedí sto let.')
    switch (id) {
      case 'raven':
        return reply('Krkavec zakráká chraptivě: „Krá! Nic není zadarmo. Ani kulka, ani oprátka, natož mosazný klíč. Máš něco k snědku, nebo jen zabíráš vzduch?“')
      case 'pond':
        return reply('Voda mlčí. Z rákosí se jen vynoří jedna bublina a zklamaně praskne.')
      case 'skullSurface':
        return reply('Lebka revizora mlčí, jak se na řádného státního úředníka po pracovní době sluší.')
      case 'deadOrc':
        return reply('Mrtvý skřet mlčí. Poprvé za celou okupaci má skřet rozumný názor.')
      case 'orc':
        return reply(
          f.orcDrunk
            ? '„Chrrr… soudruhu… chrrr… neber mi přesčasy…“'
            : '„Co čumíš, konzervo? Držím tu službu za dva mrtvý a jednoho na neschopence. Bez pořádně okořeněný kořalky tě nepustím ani k popravě.“',
        )
      case 'alchemist':
        return reply('Alchymista je zticha, ale v rukou pořád svírá receptář. Některé věci člověk nepustí ani v márnici.')
      case 'statue':
        return reply('Bezhlavý král mlčí. Přijít o hlavu je pro státníka občas úleva.')
      case 'skull':
        return reply('Lebka suše zaklape čelistí: „Výborně, čerstvé maso! Já tu ležím od jara. Pavouk je blbec, troll má krátký ruce a ten úředník dole bere jen stříbro. Když to přežiješ, pozdravuj venku — jestli tam ještě někdo zbyl.“')
      case 'spider':
        return reply(
          f.spiderDistracted
            ? 'Pavouk tě zcela ignoruje — všech osm očí hypnotizuje bzučící mosaznou mouchu.'
            : 'Pavouk tiše zacvaká kusadly. V přátelské povídání to nevypadá.',
        )
      case 'troll':
        return reply('Troll zabručí do tmy: „Krátký ruce, ale dlouhá směna. Pojď blíž, ať tě můžu vyřídit z jednoho místa.“')
      case 'wraith':
        return reply('Přízrak chladně zašustí stránkou: „Vstup do svatyně: jeden stříbrný obolus. Potvrzení vydáváme až po úmrtí na druhé přepážce.“')
      default:
        return reply('Ozvěna ti vrátila jen tvůj vlastní hlas. Nebyl moc přesvědčivý.')
    }
  }

  // === TAKE ===
  if (a.verb === 'take') {
    if (has(s, id)) return reply('To už táhneš v batohu.')
    if (id === 'deadOrc') return reply('Tahat mrtvého skřeta po kapsách by vyvolalo zbytečné otázky na celnici.')
    if (!portable.has(id)) return reply('Do batohu to nenacpeš. A ani na záda.')

    if (id === 'key' && !f.ravenFed) {
      return reply('Krkavec ti sekl zobákem po rukavici tak přesně, až to zvonilo. Zadarmo se kovu nevzdá.')
    }
    if (id === 'rope' && s.room === 'chasm' && f.ropeTied) {
      return takeItem('rope', 'Odvázal jsi lano z pilíře a stočil ho zpět do batohu.', { ropeTied: false })
    }
    if (id === 'gem') {
      if (!f.rodPlaced) {
        return reply('Podstavec kovově cvakl a ze stropu se sesypal prach! Vzít drahokam bez odpovídajícího protizávaží by byl konec kariéry.')
      }
      return takeItem(
        'gem',
        'Zvedáš Alqualamír. Podstavec se sotva zachvěl, ale v dálce u hlavní brány se s rachotem sesula skála. Belegost právě vyhlásil evakuaci — jediná cesta ven vede přes podzemní řeku severně od strážnice, ale v těžké zbroji to bez voru nepůjde.',
      )
    }
    return takeItem(id, `Sebral jsi: ${objects[id][0]}.`)
  }

  // === USE (standalone & targeted `on`) ===
  const on = a.verb === 'use' ? a.on : undefined
  const pair = (x: Thing, y: Thing) => (id === x && on === y) || (id === y && on === x)

  // Eat apple on hero
  if (id === 'apple' && on === 'hero') return act(s, { verb: 'eat' })

  // 1. Raven + Apple -> Key free
  if ((pair('apple', 'raven') || pair('apple', 'key') || pair('apple', 'leaves') || (id === 'apple' && !on)) && s.room === 'tree' && has(s, 'apple')) {
    return swapItem(
      'apple',
      null,
      'Hodíš kyselé jablko k listí. Krkavec si ho s opovržením prohlédne, zakráká „Kyselé jak život,“ popadne ho do zobáku a zmizí v mlze. Mosazný klíček je volný.',
      { leavesSearched: true, ravenFed: true },
    )
  }

  // 2. Whetstone + Axe -> Sharp axe
  if ((pair('whetstone', 'axe') || (id === 'whetstone' && !on && has(s, 'axe'))) && has(s, 'whetstone') && has(s, 'axe')) {
    if (f.axeSharp) return reply('Ostří už bere i chlupy na předloktí. Další broušení je ztráta železa.')
    return swapItem(
      'whetstone',
      null,
      'Dlouhými tahy po břidlici vracíš staré trpasličí sekeře chladné, ostré ostří.',
      { axeSharp: true },
    )
  }

  // 3. Ruins: Sharp Axe on Strongbox -> Silver Coin!
  if ((pair('axe', 'strongbox') || (id === 'strongbox' && has(s, 'axe')) || (id === 'axe' && !on && s.room === 'ruins')) && s.room === 'ruins') {
    if (f.strongboxOpened) return reply('Pokladna už je rozražená. Více peněz stát nevydá.')
    if (!has(s, 'axe')) return reply('Holýma rukama železnou petlici nezlomíš.')
    if (!f.axeSharp) return reply('Tupá čepel jen tupě zazvonila o rezavé železo. Bez ostré hrany s petlicí nehneš.')
    return reply(
      'Jediná ostrá rána sekerou přetne rezavou petlici. Víko povolí a uvnitř se matně zaleskne starý stříbrný obolus.',
      {},
      { strongboxOpened: true },
    )
  }
  if (id === 'strongbox' && s.room === 'ruins') {
    return reply('Zámek je dávno zničený. Tady pomůže jen těžký ostrý nástroj.')
  }

  // 4. Forest: Sharp Axe on Pine -> Log
  if ((pair('axe', 'pine') || id === 'pine' || (id === 'axe' && !on && s.room === 'forest')) && s.room === 'forest' && !f.treeChopped) {
    if (!has(s, 'axe')) return reply('Smrk holýma rukama neporazíš.')
    if (!f.axeSharp) return reply('Tupá sekera se od tvrdého mrtvého dřeva jen odrazila. Nejdřív potřebuje ostří.')
    return reply(
      'Těžké rány se rozléhají mrtvým lesem. Smrk se s praskotem zřítí a po pár zásecích máš otesaný těžký kmen.',
      {},
      { treeChopped: true },
    )
  }

  // 5. Plain: Log on Ravine -> Bridge + Lamp & Oil
  if ((pair('log', 'ravine') || id === 'ravine' || (id === 'log' && !on && s.room === 'plain')) && s.room === 'plain' && !f.bridged) {
    if (!has(s, 'log')) return reply('Propastná trhlina je moc široká. Chtělo by to pořádnou kládu.')
    return swapItem(
      'log',
      null,
      'Shodíš těžký kmen přes čedičovou trhlinu. Zaskřípá, ale drží. Za strží se otevírá cesta k hoře — a u kostí předchozího tuláka leží kahan a nádoba s olejem.',
      { bridged: true },
    )
  }

  // 6. Fill Lamp with Oil OR Grease (non-destructive so zero soft-locks!)
  if ((pair('oil', 'lamp') || pair('grease', 'lamp')) && has(s, 'lamp') && (has(s, 'oil') || has(s, 'grease'))) {
    if (f.lampFilled) return reply('Kahan už má paliva dost.')
    return reply(
      pair('grease', 'lamp')
        ? 'Vymazal jsi zásobník kahanu tuhým lojem a nasákl knot. Teď už zbývá jen jiskra.'
        : 'Odlil jsi trochu černého oleje do důlního kahanu. V nádobě pořád zbyla většina — a knot už je připravený na jiskru.',
      {},
      { lampFilled: true },
    )
  }

  // 7. Light Lamp with Flint (requires lampFilled!)
  if ((pair('flint', 'lamp') || (id === 'lamp' && !on) || (id === 'lamp' && on === 'hero')) && has(s, 'lamp')) {
    if (f.lampLit) return reply('Kahan už svítí. Víc světla z něj nedostaneš.')
    if (!f.lampFilled) return reply('Knot je úplně vyschlý. Bez oleje nebo loje můžeš škrtat do soudného dne.')
    if (!has(s, 'flint')) return reply('Nemáš čím vykřesat jiskru.')
    return reply('Křemen hodil ostrou jiskru a kahan se rozhořel teplým, kouřivým plamenem.', {}, { lampLit: true })
  }

  // 8. Mountain: Oil on Bush -> bushOiled + flask
  if ((pair('oil', 'bush') || (id === 'oil' && !on && s.room === 'mountain') || (id === 'bush' && !on && !f.bushOiled && has(s, 'oil'))) && s.room === 'mountain' && !f.bushOiled && !f.bushBurned) {
    return swapItem(
      'oil',
      'flask',
      'Vyliješ zbytek hustého oleje do spleti černého trní. V ruce ti zůstala mastná prázdná nádoba.',
      { bushOiled: true },
    )
  }

  // 9. Mountain: Flint or Moss on oiled Bush -> bushBurned
  if (
    (pair('flint', 'bush') || pair('moss', 'bush') || pair('flint', 'moss') || (id === 'bush' && !on) || ((id === 'flint' || id === 'moss') && !on)) &&
    s.room === 'mountain' &&
    !f.bushBurned
  ) {
    if (!f.bushOiled) return reply('Černé trní je vlhké a houževnaté. Samo od sebe nechytne.')
    if (!has(s, 'flint')) return reply('Nemáš čím vykřesat jiskru.')
    if (!has(s, 'moss')) return reply('Jiskra ze skály zhasíná dřív, než chytí olej. Chce to suchý troud.')
    return swapItem(
      'moss',
      null,
      'Suchý lišejník blafne od první jiskry a olej pohltí trní černým dýmem. Když žár opadne, ze skály vystoupí zamčená železná brána Belegostu.',
      { bushBurned: true },
    )
  }

  // 10. Mountain: Key on Gate -> gateOpen
  if ((pair('key', 'gate') || id === 'gate' || (id === 'key' && !on && s.room === 'mountain')) && s.room === 'mountain' && f.bushBurned) {
    if (f.gateOpen) return act(s, { verb: 'go', to: 'entry' })
    if (!has(s, 'key')) return reply('Zámek je úzký a mosazný. Klíč k němu zatím nemáš.')
    return swapItem(
      'key',
      null,
      'Mosazný klíček zaskřípe v zarezivělém zámku a brána se těžce pootevře. Z podzemí zavane chlad starý stovky let.',
      { gateOpen: true },
    )
  }

  // 11. Entry: Empty flask on Barrel -> Alcohol
  if ((pair('flask', 'barrel') || id === 'barrel' || (id === 'flask' && !on && s.room === 'entry')) && s.room === 'entry') {
    if (has(s, 'alcohol') || has(s, 'spicedBrew')) return reply('Nádobu už máš plnou.')
    if (!has(s, 'flask')) return reply('Do holých dlaní šestadevadesátiprocentní líh nenabereš.')
    return swapItem(
      'flask',
      'alcohol',
      'Z mosazné pípy vyteče čirý trpasličí líh. Výpary ti vyčistily dutiny až do minulého života.',
    )
  }

  // 12. Craft Spiced Brew: Herb + Alcohol (works anywhere!)
  if (pair('herb', 'alcohol') && has(s, 'herb') && has(s, 'alcohol')) {
    return reply(
      'Rozdrobíš sušený durman do trpasličího lihu. Kapalina se zakalí do jedovatě zelené a rozvoní podzemí ostrým kořením.',
      {
        items: [...s.items.filter((i) => i !== 'herb' && i !== 'alcohol'), 'spicedBrew'],
        taken: wasTaken(s, 'spicedBrew') ? s.taken : [...s.taken, 'spicedBrew'],
      },
    )
  }

  // 13. Cellar: Orc vs raw Alcohol vs Spiced Brew!
  if ((pair('alcohol', 'orc') || (id === 'alcohol' && !on && s.room === 'cellar')) && s.room === 'cellar' && !f.orcDrunk) {
    return reply('Skřetí kaprál podezřívavě čichne k čistému lihu a odplivne si: „Holý líh? Bez pořádnýho koření si připadám jak trpaslík. Přines něco, co má grády.“')
  }
  if ((pair('spicedBrew', 'orc') || (id === 'spicedBrew' && !on && s.room === 'cellar') || (id === 'orc' && !on && has(s, 'spicedBrew'))) && s.room === 'cellar' && !f.orcDrunk) {
    return swapItem(
      'spicedBrew',
      null,
      'Skřet přivoní ke kořeněnému lektvaru, zaslzí dojetím: „Jako od matky, když nás uspávala palicí,“ vyklopil nádobu na ex a s duněním se složil na dlažbu.',
      { orcDrunk: true },
    )
  }
  if (id === 'alcove' && s.room === 'cellar') return act(s, { verb: 'wait' })

  // 14. Chasm: Rope on Pillar
  if ((pair('rope', 'pillar') || id === 'pillar' || (id === 'rope' && !on && s.room === 'chasm')) && s.room === 'chasm') {
    if (f.ropeTied) return act(s, { verb: 'go', to: 'hall' })
    if (!has(s, 'rope')) return reply('Bez pořádného lana je pilíř jen dekorace nad jistou smrtí.')
    return swapItem(
      'rope',
      null,
      'Pevně uvážeš konopné lano kolem otloukaného pilíře a hodíš konec do tmy. Dole se tlumeně ozve dopad.',
      { ropeTied: true },
    )
  }

  // 15. Gallery: Interactive 3-Rune Lock! (Order: Stone -> Flame -> Anvil)
  if (s.room === 'gallery' && (id === 'runeStone' || id === 'runeFlame' || id === 'runeAnvil')) {
    if (f.runeOpen) return reply('Runové dveře už jsou otevřené.')
    if (id === 'runeStone') {
      return reply('Runa Kámen s hlubokým cvaknutím zapadla do zdi. (1/3)', {}, { runeStep: 1 })
    }
    if (id === 'runeFlame') {
      if (f.runeStep === 1) {
        return reply('Runa Plamen se rozžhavila oranžovým jasem a zůstala stlačená. (2/3)', {}, { runeStep: 2 })
      }
      return reply('Kámen zabručí s tónem okresního úřadu v pátek ve dvě a vyhodí všechny runy zpět. Špatné pořadí.', {}, { runeStep: 0 })
    }
    if (id === 'runeAnvil') {
      if (f.runeStep === 2) {
        return reply(
          'Runa Kovadlina zazvonila jako úder kladiva! Těžká kamenná deska s rachotem zajela do zdi a otevřela Severní klenotnici.',
          {},
          { runeStep: 3, runeOpen: true },
        )
      }
      return reply('Tupý kovový zvuk — pečeť odmítla poslušnost a runy se vrátily na začátek.', {}, { runeStep: 0 })
    }
  }
  if (id === 'runeDoor' && s.room === 'gallery') {
    if (f.runeOpen) return act(s, { verb: 'go', to: 'treasury' })
    return reply('Dveře nemají zámek ani kliku. Poslouchají jen trojici run vedle rámu.')
  }

  // 16. Web: Fly + Sword on Spider
  if ((pair('fly', 'spider') || (id === 'fly' && !on && s.room === 'web')) && s.room === 'web' && !f.spiderGone) {
    if (f.spiderDistracted) return reply('Mosazná moucha už dělá svou práci.')
    return swapItem(
      'fly',
      null,
      'Natáhneš mechanickou mouchu a pustíš ji do pavučin. Kovové bzučení přiková všech osm pavoučích očí na jediné místo.',
      { spiderDistracted: true },
    )
  }
  if ((pair('sword', 'spider') || (id === 'sword' && !on && s.room === 'web')) && s.room === 'web' && !f.spiderGone) {
    if (!f.spiderDistracted) return reply('Pavouk je rychlejší než tvoje zápěstí. Nejdřív mu musíš něčím odvést pozornost.')
    return reply(
      'Jedním čistým sekem přetneš nosné vlákno pavučiny. Pavouk se s nechutným zasyčením zřítí do průrvy a na zemi zůstane ležet dlouhý oštěp.',
      {},
      { spiderGone: true },
    )
  }

  // 17. Dark: Spear on Troll
  if ((pair('spear', 'troll') || (id === 'spear' && !on && s.room === 'dark')) && s.room === 'dark' && !f.trollGone) {
    return reply(
      'Z bezpečného odstupu zapřeš třímetrový oštěp trollovi přesně mezi žebra. Neohrabaně máchne do prázdna, uraženě zabručí něco o neférovém dosahu a oddupe do boční šachty.',
      {},
      { trollGone: true },
    )
  }

  // 3b. Quarry: Shovel on Mound -> Crowbar!
  if ((pair('shovel', 'mound') || (id === 'shovel' && !on && s.room === 'quarry') || (id === 'mound' && !on && has(s, 'shovel'))) && s.room === 'quarry') {
    if (f.moundDug) return reply('Jáma už je vykopaná. Další poklady tu stát nezakopal.')
    return reply(
      'Párkrát zabereš hrobařovou lopatou a z hlíny vyvalíš rozbitou nářaďovou bednu. Uvnitř leží bytelné železné páčidlo!',
      {},
      { moundDug: true },
    )
  }
  if (id === 'mound' && s.room === 'quarry') return reply('Hlína je udupaná jak zasedací pořádek. Bez lopaty ji nerozhrabeš.')

  // 12b. Barracks: Crowbar on Locker -> Bronze Gear!
  if ((pair('crowbar', 'locker') || (id === 'crowbar' && !on && s.room === 'barracks') || (id === 'locker' && !on && has(s, 'crowbar'))) && s.room === 'barracks') {
    if (f.lockerOpened) return reply('Skříň už je vypáčená. Zbyla v ní jen jedna skřetí ponožka, co stojí sama od sebe.')
    return reply(
      'Křup! Železné páčidlo vyrve hřeby jedním tahem. Ve skříni leží ukradené bronzové ozubené kolo z důlního navijáku!',
      {},
      { lockerOpened: true },
    )
  }
  if (id === 'locker' && s.room === 'barracks') return reply('Dvířka drží šest tlustých hřebů. Chce to pořádnou páku.')

  // 12c. Craft Stamped Pass: Stamp + Blank Form (works anywhere!)
  if (pair('stamp', 'form') && has(s, 'stamp') && has(s, 'form')) {
    return reply(
      'Bác! Čerstvé kulaté razítko „SCHVÁLENO“ z prázdného kusu papíru rázem udělalo nedotknutelný úřední dokument. Skřetí závora nemá šanci.',
      {
        items: [...s.items.filter((i) => i !== 'stamp' && i !== 'form'), 'stampedPass'],
        taken: wasTaken(s, 'stampedPass') ? s.taken : [...s.taken, 'stampedPass'],
      },
    )
  }

  // 12d. Checkpoint: Show Stamped Pass to Bureaucrat Orc!
  if ((pair('stampedPass', 'bureaucratOrc') || (id === 'stampedPass' && !on && s.room === 'checkpoint') || (id === 'bureaucratOrc' && !on && has(s, 'stampedPass'))) && s.room === 'checkpoint') {
    if (f.passAccepted) return reply('Závora už je zvednutá. Závorář ti naposledy zasalutuje.')
    return swapItem(
      'stampedPass',
      null,
      'Skřetí závorář si nasadí brýle bez skel, zírá na razítko a spokojeně přikývne: „Kulaté. Podpis nečitelný — tedy pravý! Závora nahoře, račte do pavoučí síně.“',
      { passAccepted: true },
    )
  }
  if (pair('form', 'bureaucratOrc') && s.room === 'checkpoint') {
    return reply('Závorář formulář zhnuseně odstrčí: „Nevyplněné! Bez kulatého razítka je to jen toaletní papír!“')
  }

  // 18. Winch: Install Gear + Oil with Grease -> Pull Lever -> Portcullis Open!
  if ((pair('gear', 'lever') || (id === 'gear' && !on && s.room === 'winch')) && s.room === 'winch') {
    if (f.gearInstalled) return reply('Bronzové ozubené kolo už sedí přesně v soukolí.')
    return swapItem(
      'gear',
      null,
      'Zasadíš bronzové ozubené kolo do prázdného místa v soukolí navijáku. Zuby do sebe přesně zapadly!',
      { gearInstalled: true },
    )
  }
  if ((pair('grease', 'lever') || (id === 'grease' && !on && s.room === 'winch')) && s.room === 'winch') {
    if (f.leverOiled) return reply('Kloub už je lojem promazaný dost.')
    return swapItem(
      'grease',
      null,
      'Důkladně namažeš zarezavělý kloub navijáku žluklým lojem. Rezavá krusta povolila.',
      { leverOiled: true },
    )
  }
  if (id === 'lever' && s.room === 'winch') {
    if (f.portcullisOpen) return reply('Naviják už je stažený nadoraz. Padací mříž dole je vytažená.')
    if (!f.gearInstalled) return reply('Páka prokluzuje naprázdno — v soukolí chybí jedno bronzové ozubené kolo!')
    if (!f.leverOiled) return reply('Soukolí je kompletní, ale kloub je zarezivělý na kámen. Chce to pořádně promazat.')
    return reply(
      'Páka s těžkým zaskřípěním sjede dolů! Z hlubin se ozve dunivé řinčení řetězů — padací mříž v katakombách se zvedla!',
      {},
      { portcullisOpen: true },
    )
  }

  // 19. Rubble: Sharp Axe on Debris -> Opens Catacomb + frees Beams!
  if ((pair('axe', 'debris') || id === 'debris' || (id === 'axe' && !on && s.room === 'rubble')) && s.room === 'rubble' && !f.rubbleCleared) {
    if (!has(s, 'axe')) return reply('Holýma rukama polámanou výdřevu a kamení neodklidíš.')
    if (!f.axeSharp) return reply('Tupá sekera si s tvrdou důlní výdřevou neporadí.')
    return reply(
      'Rozsekáš zborcené vzpěry a sházíš kamení stranou. V podlaze se otevře černý průlez do katakomb a na okraji zůstanou ležet zdravé dřevěné trámy.',
      {},
      { debrisSearched: true, rubbleCleared: true },
    )
  }

  // 20. Catacomb: Silver Coin on Wraith & enter through open Portcullis!
  if ((pair('silverCoin', 'wraith') || (id === 'silverCoin' && !on && s.room === 'catacomb')) && s.room === 'catacomb' && !f.wraithPaid) {
    return swapItem(
      'silverCoin',
      null,
      'Přízrak zachytí stříbrný obolus, odborně ho zváží v průsvitných prstech a přikývne: „Pravé stříbro. A dokonce bez ohryzaných okrajů. Račte zahynout dál, pane.“ Pak se rozplyne v šeru.',
      { wraithPaid: true },
    )
  }
  if (id === 'portcullis' && s.room === 'catacomb') {
    return act(s, { verb: 'go', to: 'bridge' })
  }

  // 21. Vault: Golden Rod on Pedestal!
  if ((pair('rod', 'pedestal') || (id === 'rod' && !on && s.room === 'vault')) && s.room === 'vault') {
    if (f.rodPlaced) return reply('Zlatá tyč už bezpečně zatěžuje váhu podstavce.')
    return swapItem(
      'rod',
      null,
      'Opatrně položíš masivní zlatou tyč na misku podstavce. Mechanismus tiše vyrovná tlak — Alqualamír je teď volný.',
      { rodPlaced: true },
    )
  }

  // 22. River: Beams + Rope -> Escape Raft!
  if ((pair('beams', 'rope') || pair('beams', 'water') || pair('rope', 'water') || id === 'beams' || id === 'rope' || id === 'water') && s.room === 'river') {
    if (f.raftReady) return act(s, { verb: 'go', to: 'escape' })
    if (id === 'beams' || on === 'beams' || (id === 'water' && !f.raftBeams && has(s, 'beams'))) {
      if (!has(s, 'beams')) return reply('Na stavbu voru ti chybí pořádné dřevo.')
      if (has(s, 'rope')) {
        return reply(
          'Vyrovnáš dřevěné trámy vedle sebe a pevně je svážeš konopným lanem. Vznikl hrubý, ale bytelný vor na řece Stínů.',
          { items: s.items.filter((i) => i !== 'beams' && i !== 'rope') },
          { raftBeams: true, raftReady: true },
        )
      }
      return swapItem(
        'beams',
        null,
        'Vyskládal jsi dřevěné trámy u břehu. Bez pevného provazu by je ale proud za dvě vteřiny rozebral.',
        { raftBeams: true },
      )
    }
    if ((id === 'rope' || on === 'rope' || id === 'water') && f.raftBeams) {
      if (!has(s, 'rope')) return reply('Trámy na břehu nemáš čím svázat.')
      return swapItem(
        'rope',
        null,
        'Pevně svážeš trámy konopným lanem a strčíš vor do proudu. Teď už jen vyplout na sever.',
        { raftReady: true },
      )
    }
    if (id === 'water') return reply('Černý proud teče ven ze skály, ale bez voru z dřevěných trámů a pevného lana se do něj pustí jen člověk bez pudu sebezáchovy.')
  }

  // Climb trunk shortcut
  if (id === 'trunk' && s.room === 'tree') return act(s, { verb: 'go', to: 'crown' })

  // Dry atmospheric fallbacks
  if (id === 'sword') return reply('Krátká čepel tiše prořízla vzduch. Tady ale není nikdo, komu by to imponovalo.')
  if (id === 'axe') return reply(f.axeSharp ? 'Sekera čeká na tvrdší práci, než je máchání do prázdna.' : 'Tupá sekera v tomhle stavu nadělá spíš rámus než užitek.')
  if (id === 'flint') return reply('Křemen vyhodil pár suchých jisker. Tady ale nemá co chytnout.')
  if (id === 'gem') return reply('Alqualamír chladně pulzuje. Místo obdivování by to chtělo dostat se ven dřív, než hora spadne.')
  if (id === 'silverCoin') return reply('Hodíš mincí. Padla panna — na přežití to nezměnilo vůbec nic.')
  if (id === 'herb') return reply('Suchý durman zhořkl v prstech. Sám o sobě neudělá nic — chce rozpustit v něčem ostrém.')
  if (id === 'grease') return reply('Žluklý lůj. Na chleba se nehodí, na ztuhlé železo nebo suchý knot spíš.')

  return reply('Tohle tady k ničemu nevede.')
}

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9?]+/g, ' ')
    .trim()
}

const words: Record<Verb, string> = {
  go: 'jdi jit bez jdu prejdi vejdi projdi jdeme odejdi vydej dojdi vrat vstup vylez slez vypluj',
  look: 'prozkoumat prozkoumej prohledni prohledat prohledej podivej omrkni koukni precti cti zkoumej',
  talk: 'mluvit mluv promluv rekni oslov zeptej popovidej pokecat pokec',
  take: 'vezmi vzit vem seber sebrat zvedni zvednout ukradni chyt chytni utrhni odvaz',
  use: 'pouzit pouzij dej ukaz nabidni nakrm poloz zapal nabrus pokacej rozsekej rozraz vypac vykop odemkni uvaz uvez svaz polej naber nalej spoj smichej namaz zatahni stiskni zmackni zaplat nasad orazitkuj',
}

const dirWords: Record<Direction, string> = {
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
  if (['cekej', 'pockej', 'nikam'].includes(first) || cmd === 'jdi nikam') return { verb: 'wait' }
  if (['snez', 'kousni', 'vypij', 'snist', 'jez', 'jist'].includes(first)) return { verb: 'eat' }

  const verb = (Object.keys(words) as Verb[]).find((k) => words[k].split(' ').includes(first))
  const tokens = verb ? rest : [first, ...rest]
  const matches = (names: string) => names.split(' ').some((n) => tokens.includes(n))

  if (!verb || verb === 'go') {
    const dir = (Object.keys(dirWords) as Direction[]).find((k) => matches(dirWords[k]))
    const to = dir
      ? exits(s).find(([d]) => dir === d)?.[1]
      : (Object.keys(rooms) as Room[]).find((r) => matches(rooms[r].aliases) && exits(s).some(([, dst]) => dst === r))
    if (to) return { verb: 'go', to }
    if (dir || verb === 'go') return { verb: 'lost' }
  }

  if (!verb) return { verb: 'unknown' }
  if (verb === 'look' && (!rest.length || rest[0] === 'okoli')) return { verb: 'around' }

  const sceneFirst = verb === 'take' || ['stiskni', 'zmackni', 'zatahni', 'odemkni'].includes(first)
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
