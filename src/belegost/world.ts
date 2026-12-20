export type Layer = 'surface' | 'upper' | 'mines' | 'depths'

export const directions = {
  north: 'Sever',
  east: 'Východ',
  south: 'Jih',
  west: 'Západ',
  up: 'Nahoru',
  down: 'Dolů',
} as const

export type Direction = keyof typeof directions

export const rooms = {
  // === VRSTVA 1: PODHŮŘÍ ERED LUIN (13 lokací + únik) ===
  meadow: {
    name: 'Louka pod horou',
    short: 'Louka',
    aliases: 'louka louku louky louce',
    layer: 'surface',
    x: 112,
    y: 72,
    exits: { west: 'tree', north: 'lake', east: 'forest', south: 'plain' },
  },
  tree: {
    name: 'Šibeniční dub',
    short: 'Dub',
    aliases: 'strom stromu dub dubu sibenice',
    layer: 'surface',
    x: 64,
    y: 72,
    exits: { east: 'meadow', up: 'crown', west: 'village', south: 'graveyard' },
  },
  crown: {
    name: 'Vysoká koruna',
    short: 'Koruna',
    aliases: 'koruna koruny vetve nahoru',
    layer: 'surface',
    x: 64,
    y: 26,
    exits: { down: 'tree' },
  },
  village: {
    name: 'Vypálená osada',
    short: 'Osada',
    aliases: 'osada vesnice vesnici trosky',
    layer: 'surface',
    x: 20,
    y: 72,
    exits: { east: 'tree', north: 'tower' },
  },
  tower: {
    name: 'Strážní hláska',
    short: 'Hláska',
    aliases: 'hlaska vez veze rozhledna',
    layer: 'surface',
    x: 20,
    y: 26,
    exits: { south: 'village', east: 'lake' },
  },
  graveyard: {
    name: 'Hřbitov výprav',
    short: 'Hřbitov',
    aliases: 'hrbitov hrbitova hroby nahrobky',
    layer: 'surface',
    x: 64,
    y: 120,
    exits: { north: 'tree', east: 'plain' },
  },
  lake: {
    name: 'Horské jezírko',
    short: 'Jezírko',
    aliases: 'jezirko jezirka jezirku jezero',
    layer: 'surface',
    x: 112,
    y: 26,
    exits: { west: 'tower', south: 'meadow', east: 'stream' },
  },
  stream: {
    name: 'Horská bystřina',
    short: 'Bystřina',
    aliases: 'bystrina bystriny bystrine potok',
    layer: 'surface',
    x: 158,
    y: 26,
    exits: { west: 'lake', east: 'ruins' },
  },
  ruins: {
    name: 'Opuštěná celnice',
    short: 'Celnice',
    aliases: 'celnice ruiny domek',
    layer: 'surface',
    x: 200,
    y: 26,
    exits: { west: 'stream', south: 'quarry' },
  },
  quarry: {
    name: 'Starý lom',
    short: 'Lom',
    aliases: 'lom lomu kamenolom',
    layer: 'surface',
    x: 200,
    y: 72,
    exits: { north: 'ruins', west: 'forest' },
  },
  forest: {
    name: 'Hluboký les',
    short: 'Les',
    aliases: 'les lesa lesu lese',
    layer: 'surface',
    x: 158,
    y: 72,
    exits: { west: 'meadow', east: 'quarry' },
  },
  plain: {
    name: 'Spálená pláň',
    short: 'Pláň',
    aliases: 'plan plane plani strz',
    layer: 'surface',
    x: 112,
    y: 120,
    exits: { west: 'graveyard', north: 'meadow', east: 'mountain' },
  },
  mountain: {
    name: 'Brána pod horou',
    short: 'Brána',
    aliases: 'hora hory hore brana vchod',
    layer: 'surface',
    x: 168,
    y: 120,
    exits: { west: 'plain', north: 'entry' },
  },
  escape: {
    name: 'Údolí za horou',
    short: 'Údolí',
    aliases: 'udoli ven cil voda usvit',
    layer: 'surface',
    x: 20,
    y: 120,
    exits: {},
  },

  // === VRSTVA 2: HORNÍ MĚSTO BELEGOSTU (13 lokací) ===
  entry: {
    name: 'Vstupní sluj',
    short: 'Vstup',
    aliases: 'vstup sluj sluje dovnitr',
    layer: 'upper',
    x: 22,
    y: 74,
    exits: { south: 'mountain', north: 'guardhouse', east: 'cellar' },
  },
  guardhouse: {
    name: 'Okupační vrátnice',
    short: 'Vrátnice',
    aliases: 'vratnice kancelar ohlasovna',
    layer: 'upper',
    x: 22,
    y: 26,
    exits: { south: 'entry', east: 'river' },
  },
  cellar: {
    name: 'Strážnice a spížírna',
    short: 'Strážnice',
    aliases: 'spizirna straznice sklep chodba',
    layer: 'upper',
    x: 68,
    y: 74,
    exits: { west: 'entry', north: 'river', south: 'alchemy', east: 'chasm' },
  },
  river: {
    name: 'Podzemní řeka',
    short: 'Řeka',
    aliases: 'reka reky rece voda vody vodu',
    layer: 'upper',
    x: 68,
    y: 26,
    exits: { west: 'guardhouse', south: 'cellar', north: 'escape' },
  },
  alchemy: {
    name: 'Rozbitá laboratoř',
    short: 'Laboratoř',
    aliases: 'laborator alchymie kobka',
    layer: 'upper',
    x: 68,
    y: 122,
    exits: { north: 'cellar', east: 'barracks' },
  },
  barracks: {
    name: 'Skřetí kasárna',
    short: 'Kasárna',
    aliases: 'kasarna ubikace palandy',
    layer: 'upper',
    x: 114,
    y: 122,
    exits: { west: 'alchemy', north: 'messhall' },
  },
  messhall: {
    name: 'Závodní jídelna',
    short: 'Jídelna',
    aliases: 'jidelna kuchyne gulas',
    layer: 'upper',
    x: 114,
    y: 74,
    exits: { south: 'barracks', north: 'archive' },
  },
  archive: {
    name: 'Zatopený archiv',
    short: 'Archiv',
    aliases: 'archiv spisovna plany',
    layer: 'upper',
    x: 114,
    y: 26,
    exits: { south: 'messhall' },
  },
  chasm: {
    name: 'Bezedná propast',
    short: 'Propast',
    aliases: 'propast propasti sraz',
    layer: 'upper',
    x: 158,
    y: 74,
    exits: { west: 'cellar', down: 'hall' },
  },
  hall: {
    name: 'Síň mrtvých králů',
    short: 'Velká síň',
    aliases: 'sin sine hala haly',
    layer: 'upper',
    x: 200,
    y: 74,
    exits: { up: 'chasm', west: 'crypt', north: 'gallery', south: 'mineEntry', east: 'dark' },
  },
  crypt: {
    name: 'Stará kostnice',
    short: 'Kostnice',
    aliases: 'kostnice kosti hrobka',
    layer: 'upper',
    x: 158,
    y: 122,
    exits: { east: 'hall' },
  },
  gallery: {
    name: 'Galerie run',
    short: 'Galerie',
    aliases: 'galerie runy dvere',
    layer: 'upper',
    x: 158,
    y: 26,
    exits: { south: 'hall', east: 'treasury' },
  },
  treasury: {
    name: 'Severní klenotnice',
    short: 'Klenotnice',
    aliases: 'klenotnice pokladnice',
    layer: 'upper',
    x: 200,
    y: 26,
    exits: { west: 'gallery' },
  },

  // === VRSTVA 3: DŮLNÍ LABYRINT A ŠTOLY (9 lokací) ===
  mineEntry: {
    name: 'Vstup do štol',
    short: 'Štoly',
    aliases: 'stoly dul dolu vstup',
    layer: 'mines',
    x: 34,
    y: 26,
    exits: { north: 'hall', east: 'rails', south: 'checkpoint' },
  },
  rails: {
    name: 'Kolejiště křižovatky',
    short: 'Kolejiště',
    aliases: 'kolejiste koleje krizovatka',
    layer: 'mines',
    x: 108,
    y: 26,
    exits: { west: 'mineEntry', east: 'grotto', south: 'office' },
  },
  grotto: {
    name: 'Křišťálová jeskyně',
    short: 'Křišťály',
    aliases: 'kristaly jeskyne grotta',
    layer: 'mines',
    x: 182,
    y: 26,
    exits: { west: 'rails', south: 'mushroom' },
  },
  checkpoint: {
    name: 'Skřetí závora',
    short: 'Závora',
    aliases: 'zavora kontrola stanice',
    layer: 'mines',
    x: 34,
    y: 74,
    exits: { north: 'mineEntry', east: 'office', south: 'web' },
  },
  office: {
    name: 'Kancelář předáka',
    short: 'Předák',
    aliases: 'predak kancelar uradovna',
    layer: 'mines',
    x: 108,
    y: 74,
    exits: { north: 'rails', west: 'checkpoint', east: 'mushroom', south: 'shaft' },
  },
  mushroom: {
    name: 'Houbová sluj',
    short: 'Houby',
    aliases: 'houby houbova sluj',
    layer: 'mines',
    x: 182,
    y: 74,
    exits: { north: 'grotto', west: 'office', south: 'pump' },
  },
  web: {
    name: 'Pavoučí síň',
    short: 'Pavouk',
    aliases: 'pavouk pavouci pavucina',
    layer: 'mines',
    x: 34,
    y: 122,
    exits: { north: 'checkpoint', east: 'shaft' },
  },
  shaft: {
    name: 'Větrací šachta',
    short: 'Šachta',
    aliases: 'sachta vetrani komin',
    layer: 'mines',
    x: 108,
    y: 122,
    exits: { north: 'office', west: 'web', east: 'pump' },
  },
  pump: {
    name: 'Zatopená strojovna',
    short: 'Strojovna',
    aliases: 'strojovna cerpadlo pumpa',
    layer: 'mines',
    x: 182,
    y: 122,
    exits: { north: 'mushroom', west: 'shaft', east: 'dark' },
  },

  // === VRSTVA 4: HLUBINY BELEGOSTU (9 lokací) ===
  dark: {
    name: 'Černá chodba',
    short: 'Temnota',
    aliases: 'temna tma cerna chodba',
    layer: 'depths',
    x: 34,
    y: 26,
    exits: { west: 'hall', north: 'pump', east: 'forge', south: 'rubble' },
  },
  forge: {
    name: 'Vyhaslá kovárna',
    short: 'Kovárna',
    aliases: 'kovarna pec vyhen',
    layer: 'depths',
    x: 108,
    y: 26,
    exits: { west: 'dark', east: 'winch', south: 'cells' },
  },
  winch: {
    name: 'Strojovna mříže',
    short: 'Naviják',
    aliases: 'navijak paka strojovna',
    layer: 'depths',
    x: 182,
    y: 26,
    exits: { west: 'forge', south: 'ossuary' },
  },
  rubble: {
    name: 'Zavalená krypta',
    short: 'Sutiny',
    aliases: 'sutiny zaval krypta',
    layer: 'depths',
    x: 34,
    y: 74,
    exits: { north: 'dark', east: 'cells', down: 'catacomb' },
  },
  cells: {
    name: 'Trpasličí hladomorna',
    short: 'Hladomorna',
    aliases: 'hladomorna cely vezeni',
    layer: 'depths',
    x: 108,
    y: 74,
    exits: { north: 'forge', west: 'rubble', east: 'ossuary' },
  },
  ossuary: {
    name: 'Síň zapomenutých',
    short: 'Relikviář',
    aliases: 'zapomenuti relikviar kostnice',
    layer: 'depths',
    x: 182,
    y: 74,
    exits: { north: 'winch', west: 'cells' },
  },
  catacomb: {
    name: 'Katakomby výběrčího',
    short: 'Katakomby',
    aliases: 'katakomby vyberci mriz prizrak',
    layer: 'depths',
    x: 34,
    y: 122,
    exits: { up: 'rubble', east: 'bridge' },
  },
  bridge: {
    name: 'Most k svatyni',
    short: 'Most',
    aliases: 'most lavka propast',
    layer: 'depths',
    x: 108,
    y: 122,
    exits: { west: 'catacomb', east: 'vault' },
  },
  vault: {
    name: 'Svatyně Alqualamíru',
    short: 'Svatyně',
    aliases: 'svatyne oltar alqualamir',
    layer: 'depths',
    x: 182,
    y: 122,
    exits: { west: 'bridge' },
  },
} as const

export type Room = keyof typeof rooms

export const objects = {
  // === PŘEDMĚTY DO BATOHU (27 položek) ===
  axe: ['Zrezivělá sekera', 'sekera sekeru sekery sekerou', 'Trpasličí sekera. Čepel je tupá jak vládní vyhláška — na dřevo i na železo zatím slabá.'],
  apple: ['Kyselé jablko', 'jablko jablka jablkem plod', 'Scvrklé, kyselé a lehce načervavělé. Mrchožrouti to zřejmě považují za delikatesu.'],
  key: ['Mosazný klíček', 'klicek klicku klickem klic klice', 'Ošoupaný klíček se značkou belegostské služby: „Vstup pro personál a sebevrahy“.'],
  shovel: ['Hrobařova lopata', 'lopata lopatu lopaty lopatou ryc', 'Dobře zajetá železná lopata ze hřbitova výprav. Podle opotřebení měla poslední století dost práce.'],
  crowbar: ['Železné páčidlo', 'pacidlo pacidla pacidlem pajcr', 'Bytelné důlní páčidlo. Nejrychlejší klíč k zatlučeným bednám a skříním.'],
  flint: ['Ostrý křemen', 'kamen kamene kamenem kresadlo kremen trpytivy', 'Tmavý křemen s ostrou hranou. Z ruky z něj vyletí jiskra dřív než zdravý rozum.'],
  whetstone: ['Břidlicový brousek', 'brousek podlouhly kamenek bridlice', 'Hladký podlouhlý kámen z ledové bystřiny. Na staré ostří jako dělaný.'],
  silverCoin: ['Stříbrný obolus', 'obolus mince minci stribrny stribro peniz', 'Pohřební mince z belegostské mincovny. Na rubu stojí: „Smrt neomlouvá nedoplatek.“'],
  log: ['Těžký kmen', 'kmen kmene kmenem klada kladu most', 'Otesaný kmen z hlubokého lesa. Váží jak špatné svědomí, ale přes propast vydrží.'],
  lamp: ['Důlní kahan', 'kahan kahanu kahanem lampa lampu lucerna', 'Očouzený trpasličí kahan. Knot je suchý jako trpasličí humor — bez paliva neškrtne.'],
  oil: ['Nádoba s olejem', 'olej oleje olejem nadoba nadobu', 'Hliněná nádoba s černým olejem. Hoří ochotně a páchne jako spálená naděje.'],
  flask: ['Prázdná nádoba', 'nadoba nadobu prazdna dzban lahev', 'Mastná prázdná nádoba. Zbyl v ní jen pach oleje a chuť na něco ostřejšího.'],
  alcohol: ['Trpasličí líh', 'alkohol alkoholu alkoholem lih palenka palenku nadoba nadobu', 'Čirý 96% líh. Pít ho samotný je administrativně vedeno jako kremace zevnitř.'],
  herb: ['Sušený durman', 'durman bylina bylinu koreni travu prasek', 'Hořká podzemní bylina. Trpaslíci jí kořenili kořalku pro nevítané hosty; jedno loknutí a noc je tichá.'],
  spicedBrew: ['Kořeněný lektvar', 'lektvar koreneny napoj palenka alkohol nadoba', 'Trpasličí líh okořeněný durmanem. Voní jako skřetí dětství a chutná jako dvanáct hodin bezvědomí.'],
  grease: ['Kelímek loje', 'luj loje lojem kelimek mast mazivo', 'Žluklý trpasličí lůj. Není k jídlu, ale rozhýbe zarezavělé železo i vyschlý knot.'],
  stamp: ['Kulaté razítko', 'razitko razitka razitkem pecet', 'Gumové razítko okupačního výboru s nápisem „SCHVÁLENO – BEZ NÁROKU NA PŘEŽITÍ“. Mocnější než meč.'],
  form: ['Prázdná propustka', 'propustka propustku formular papir tiskopis', 'Tiskopis vzor B-12 „Žádost o vstup do důlních štol“. Chybí mu jen úřední razítko.'],
  stampedPass: ['Orazítkovaná propustka', 'propustka propustku povoleni razitko formular', 'Formulář B-12 s nečitelným podpisem a čerstvým kulatým razítkem. Skřetí byrokracie před ním kleká.'],
  gear: ['Bronzové ozubené kolo', 'kolo kola kolem ozubene kolecko', 'Těžké trpasličí ozubené kolo z navijáku padací mříže. Skřeti ho ukradli do kasáren jako těžítko na ponožky.'],
  fly: ['Mechanická moucha', 'moucha mouchu mouchy mouchou zlata zlatou', 'Hodinářské dílo z mosazi. Po natažení bzučí s takovou vytrvalostí, až z toho bolí oči.'],
  moss: ['Suchý lišejník', 'mech mechu mechem lisejnik troud', 'Chomáč suchého troudu ze skály. Chytí jiskru i v průvanu.'],
  rope: ['Konopné lano', 'lano lana lanem provaz', 'Hrubé, ale zdravé lano. Na krku nepříjemné, kolem kamenného pilíře spolehlivé.'],
  sword: ['Trpasličí meč', 'mec mece mecem zbran cepel', 'Krátká zčernalá čepel. V kostnici ležela sto let a pořád je ostřejší než většina živých.'],
  rod: ['Zlatá tyč', 'tyc tyce tyci zlata zlatou cihla zavazi', 'Masivní prut ryzího zlata. Nepraktický na obranu, ideální na oklamání staré trpasličí váhy.'],
  spear: ['Dlouhý oštěp', 'ostep ostepu ostepem kopi', 'Třímetrové kopí z jasanového dřeva. Vynález pro lidi, kteří si od problémů raději drží odstup.'],
  beams: ['Dřevěné trámy', 'tramy tramu tramy drevo prkna', 'Několik suchých důlních trámů. Samy o sobě jen dřevo, svázané udrží i člověka v plechu.'],
  gem: ['Alqualamír', 'alqualamir drahokam kamen poklad klenot', 'Bájný kámen Belegostu. Chladně tepe v dlani a jeho světlo odhaluje praskliny ve všem, co mělo dávno spadnout.'],

  // === SCÉNICKÉ OBJEKTY A POSTAVY ===
  grass: ['Vysoká tráva', 'trava travy travu trave', 'Hustá horská tráva prorostlá popílkem. Něco kovového se v ní leskne — buď zbraň, nebo plomba minulého dobrodruha.'],
  milestone: ['Oprýskaný milník', 'milnik kamen napis cedule', 'Na kameni někdo vytesal: „BELEGOST – 2 míle. Poslední tři výpravy šly dobrovolně. Čtvrtou jsme museli strčit.“'],
  leaves: ['Hromada listí', 'listi hromada', 'Navátá hromada listí pod šibeniční větví. Něco tvrdého pod ní zacinkalo, ale sedí na tom pták s velmi špatným charakterem.'],
  raven: ['Jednooký krkavec', 'krkavec krkavce krkavci ptak vrana', 'Vypelichaný krkavec s výrazem okresního prokurátora. Očividně pamatuje i lepší popravy.'],
  trunk: ['Šibeniční dub', 'dub strom kmen vetve', 'Mohutný dub, na jehož větvi se dodnes houpe zbytek provazu po výběrčím mimořádných daní. Místní tomu říkali „zjednodušení správy“.'],
  nest: ['Krkavčí hnízdo', 'hnizdo', 'Hnízdo vystlané knoflíky z uniforem a cárkem papíru: „Do katakomb bez stříbrného obolusu nelez. Smrt neomlouvá nedoplatek.“'],
  noticeboard: ['Úřední deska', 'deska nastenka vyhlaska', 'Na ohořelé desce visí vyhláška: „Osada byla osvobozena od majetku i obyvatel. Případné stížnosti podávejte osobně v okupační vrátnici (pouze v úterý 13:00–13:05).“'],
  cart: ['Rozbitý vůz', 'vuz vozu kára kola', 'Převrácený povoz trpasličího stěhováka. Pod nápravou zbyl jen nápis „Pozor, křehká demokracie“.'],
  spyglass: ['Rozbitý dalekohled', 'dalekohled kukatko', 'Přes prasklou čočku je vidět vypálenou celnici na východě, hřbitov plný čerstvých křížů a černý chřtán Belegostu.'],
  deadScout: ['Mrtvý zvěd', 'zved mrtvy mrtvola', 'Sedí opřený o cimbuří se šípem v helmě. Na hrudi má vzkaz: „Hlásím bezchybný stav obrany. Podepsán 7. zvěd.“'],
  gravestones: ['Náhrobky výprav', 'nahrobky hroby pomniky', 'Nekonečné řady šikmých kamenů: „14. výprava – zapomněli sirky“, „19. výprava – chybělo kulaté razítko“, „22. výprava – zkoušeli s trollem vyjednávat“.'],
  pond: ['Horské jezírko', 'jezirko voda hladina bota', 'Průzračná voda a v rákosí jedna kvalitní kožená bota. Její majitel se zřejmě pokusil přeplavat jezero v plátové zbroji — krátký příspěvek k hydrostatice.'],
  skullSurface: ['Lebka revizora', 'lebka kostra revizor', 'Bělavá lebka s vyrytým heslem „Vše proběhlo v souladu se směrnicí“. Zbytek kostry naznačuje drobný nesoulad v terénu.'],
  desk: ['Rozbitý pult', 'pult stul kniha evidence', 'Zborcený celní pult. Skřeti spálili nábytek i celníky, ale formuláře pro zdanění popela kupodivu přežily.'],
  strongbox: ['Železná pokladna', 'pokladna pokladnu pokladny truhla truhlu bedna schranka', 'Státní pokladna se zničeným zámkem. Úředně zapečetěná, prakticky jen čeká na dostatečně ostrý argument.'],
  mound: ['Zasypaná jáma', 'jama jamu jamy jame jamou hromada hlina kufr zaval', 'Čerstvě přihrnutý zához u starého jeřábu. Z hlíny vykukuje roh zrezivělé nářaďové bedny — holýma rukama to nevyhrabeš.'],
  crane: ['Rozpadlý jeřáb', 'jerab kladka', 'Dřevěný jeřáb, který drží pohromadě už jen silou zvyku a tří zrezivělých hřebíků.'],
  pine: ['Statný smrk', 'smrk strom kmen', 'Rovný vysoký smrk. Přežil nájezd skřetů i dvě plánované těžby, ale na ostrou sekeru stačit nebude.'],
  ravine: ['Propastná trhlina', 'strz propast trhlina most', 'Hluboká trhlina ve skále. Přeskočit ji ve zbroji by znamenalo rychlý kariérní postup směrem dolů.'],
  pot: ['Ohořelý kotlík', 'hrnec kotlik zlato zlata', 'Zčernalý kotlík po předchozím hrdinovi. Místo pohádkového zlata je plný bezcenného cínu — jen na dně něco vytrvale tiká.'],
  bush: ['Trnité křoví', 'krovi ker trni trnite', 'Neprostupná spleť trní prorostlá do skály. Skrz větve prosvítá kovaný rám — skřeti zjevně zanedbali údržbu zeleně.'],
  gate: ['Železná brána', 'brana branu brany dvere vchod zamek', 'Masivní železná brána Belegostu. Zevnitř je poškrábaná nehty někoho, kdo si návštěvu rozmyslel o minutu později.'],
  deadOrc: ['Mrtvý skřet', 'mrtvy mrtveho mrtvola skret skreta', 'Zjevně zkusil ochutnat 96% trpasličí líh bez ředění. V ruce pořád svírá volební lístek s jediným kandidátem a razítkem „SCHVÁLENO POSMRTNĚ“.'],
  barrel: ['Sud lihu', 'sud sudu becka lih palenka', 'Dubový sud s nápisem „Belegostský líh 96 % – při požití neručíme za pokračování života ani volebního práva.“'],
  poster: ['Nástěnka výboru', 'nastenka plakat vyhlaska', 'Rudý plakát s heslem: „Občane! Nahlásil jsi už dnes svého souseda? Termín vyprší v pátek. Kdo nemá razítko, jako by nebyl.“'],
  orc: ['Skřetí kaprál', 'skret skreta skretovi kapral straz hlidka', 'Pohrbený skřet ve zrezivělé helmě. Zastupuje v jedné osobě posádku, odbory i místní domobranu a nenávidí všechny tři.'],
  alcove: ['Temná spížírna', 'spizirna spizirnu spizirny vyklenek skrys police', 'Zatuchlý kamenný výklenek. Police jsou vyrabované na kost — jen v zadním rohu se cosi mastně leskne.'],
  alchemist: ['Mrtvý alchymista', 'alchymista kostra mrtvola', 'Alchymista zkoušel namíchat elixír nesmrtelnosti. Soudě podle počtu žeber, která teď větrá, mu chyběla tak jedna až dvě přísady.'],
  notes: ['Ohořelý receptář', 'receptar poznamky kniha svitek', 'Čitelné jsou jen dva řádky: „Na podezřívavou hlídku zabírá špetka durmanu do lihu.“ A na okraji: „Runová pečeť galerie: KÁMEN → PLAMEN → KOVADLINA.“'],
  bunks: ['Skřetí palandy', 'palandy postele', 'Tři patra slámy, která už vyvinula vlastní primitivní civilizaci. Raději na nic nesahej.'],
  locker: ['Zatlučená skříň', 'skrin skrini skrinka bedna', 'Masivní trpasličí skříňka přibitá šesti hřeby. Na dvířkách skřeti napsali „ZABAVENO PRO POTŘEBY POSÁDKY – NEOTVÍRAT“.'],
  cauldron: ['Kotel s gulášem', 'kotel gulas polevka jidlo', 'Bublající šedá hmota. Voní jako rozpuštěná podrážka s bobkovým listem — skřeti tomu říkají „sváteční menu“.'],
  blueprints: ['Plány šachet', 'plany mapy spisy regaly', 'Složka technických výkresů: „Naviják padací mříže v hlubinách je mimo provoz — skřeti odmontovali bronzové ozubené kolo a odnesli ho do kasáren. Průchod ke štolám hlídá závorář posedlý razítky. Nouzový únik při závalu hlavní brány vede po podzemní řece severně od strážnice — nutno svázat vor z důlních trámů a lana.“'],
  pillar: ['Otloukaný pilíř', 'pilir sloup propast sraz', 'Kamenný sloup na samém okraji propasti. Na bocích má hluboké rýhy od lan těch, co slézali dolů — a mnohem míň rýh od těch, co lezli zpátky.'],
  statue: ['Bezhlavá socha', 'socha kral krale napis', 'Skřeti králi urazili hlavu, protože prý kazila výhled z tribun. Na podstavci přežil nápis: „Kdo vezme Alqualamír bez protizávaží, pozná trpasličí strop z velmi osobní vzdálenosti.“'],
  bones: ['Hromada kostí', 'kosti kostra kostlivec', 'Zbytky dobrodruha, který si zřejmě nepřečetl milník venku. Mezi žebry se matně leskne ocel.'],
  skull: ['Mluvící lebka', 'lebka hlava', 'Prasklá lebka na římse. Smrt ji očividně nezbavila potřeby komentovat cizí chyby.'],
  mural: ['Oprýskaná freska', 'freska obraz malba zed', 'Zbytky fresky o trpasličí výrobě: nejdřív vytěžíš kámen, pak ho roztavíš v plameni, a teprve potom biješ na kovadlině.'],
  runeStone: ['Runa Kámen', 'kamen runa', 'Kamenný spínač se znakem skály a surového kamene.'],
  runeFlame: ['Runa Plamen', 'plamen ohen runa', 'Začouzená dlaždice se znakem tavicího plamene.'],
  runeAnvil: ['Runa Kovadlina', 'kovadlina kovadlinu runa', 'Železný reliéf trpasličí kovadliny vedle rámu dveří.'],
  runeDoor: ['Runové dveře', 'dvere brana zamek pecet', 'Těžké kamenné dveře do klenotnice. Zámek nemají — poslouchají jen správné pořadí tří run.'],
  minecart: ['Důlní vozík', 'vozik vagon kolej', 'Vykolejený vozík plný hlušiny. Na boku stojí „Revize provedena v roce 1280“.'],
  signMine: ['Bezpečnostní tabule', 'tabule cedule napis', 'Plechová tabule: „POČET DNÍ OD POSLEDNÍHO ZÁVALU: 0“. Nula je přišroubovaná napevno.'],
  switchTrack: ['Zrezivělá výhybka', 'vyhybka paka koleje', 'Výhybka vede buď do závalu, nebo do jiného závalu. Výběr hodný dnešní doby.'],
  crystals: ['Zářící krystaly', 'kristaly krystaly zila', 'Fialovomodré krystaly z téže žíly jako Alqualamír. První skřet, který se jich dotkl, prý stihl říct jen „hele, hřeje“ a pak z něj zbyl jemný popel.'],
  bureaucratOrc: ['Skřetí závorář', 'zavorar skret skreta urednik hlidka', 'Skřet v brýlích bez skel sedí u dřevěné závory a zuřivě listuje lejistry. Přes závoru nepustí nikoho bez platné orazítkované propustky.'],
  skeletonBoss: ['Kostra předáka', 'predak kostra mrtvola', 'Důlní předák zemřel s tvrdou helmou na hlavě a seznamem směn v ruce. Na čelo mu někdo napsal „NESPLNĚNO“.'],
  mushrooms: ['Světélkující houby', 'houby houba klobouky', 'Obří modrozelené houby. Skřetí kuchaři z nich vaří guláš, po kterém vojáci vidí za roh — a občas i do příštího čtvrtka.'],
  spider: ['Obří pavouk', 'pavouk pavouka pavoukovi pavucina', 'Nafouklé monstrum, které přežilo pád království i dvě inventury. V pavučině má tři helmy s různými jmény a stejným koncem — a dlouhý oštěp.'],
  grate: ['Větrací mříž', 'mriz vetrani pruvan', 'Z hlubin pod mříží táhne ledový průvan a tiché klepání jakéhosi úředního razítka.'],
  pumpMachine: ['Důlní čerpadlo', 'cerpadlo stroj pumpa', 'Monumentální parní čerpadlo, které mělo držet katakomby v suchu. Selhalo přesně v den, kdy skončila záruka.'],
  troll: ['Kamený troll', 'troll trolla trollovi nestvura', 'Slepý kamenný troll. Skřeti ho sem posadili roku 1341 jako dočasné řešení. Nic není trvalejší než dočasné řešení.'],
  furnace: ['Vyhaslá pec', 'pec vyhen popel', 'Trpasličí výheň vyhasla v den dobytí města. V popelu leží zohýbané meče a cedulka „Plán splněn na 112 %“.'],
  anvil: ['Prasklá kovadlina', 'kovadlina', 'Půltunová kovadlina rozštípnutá vejpůl — buď trpasličí silou, nebo reklamovanou slitinou.'],
  lever: ['Naviják mříže', 'navijak paka paku paky pakou tahlo mechanismus', 'Masivní převodovka padací mříže v katakombách. V soukolí zeje prázdné místo po jednom ozubeném kole a celý kloub je navíc zarezivělý na kámen.'],
  prisoner: ['Kostra vězně', 'vezen kostra mrtvola', 'Seděl za nedovolené držení vlastního názoru. Trest si poctivě odseděl dvakrát.'],
  graffiti: ['Škrábance na zdi', 'skrabance napis zed', 'Stovky čárek vyrytých nehtem do kamene a pod nimi: „Zítra nás určitě pustí. – Úterý, rok 1312.“'],
  reliquary: ['Vykradený relikviář', 'relikviar skrinka truhla', 'Prázdný kamenný relikviář. Zloděj uvnitř nechal lísteček: „Děkuji za spolupráci, příště prosím více zlata a méně pavouků.“'],
  debris: ['Hromada sutin', 'sutiny zaval kameni sut', 'Zborcené kamení a polámané výdřevy zatarasily průlez do katakomb. Mezi troskami trčí pár zdravých trámů.'],
  wraith: ['Přízrak výběrčího', 'prizrak prizraka prizrakovi prizrakem duch ducha vyberci vybercimu stin', 'Průsvitný trpasličí úředník s knihou pohledávek a červeným razítkem. Ani sto let po smrti nepolevil v pracovní kázni.'],
  portcullis: ['Padací mříž', 'mriz mrize mrizi brana vrata', 'Těžká železná mříž před mostem ke svatyni. Někdo ji spustil a zapomněl uvést úřední hodiny.'],
  abyss: ['Temná hlubina', 'hlubina propast tma', 'Pod úzkým mostem hučí bezedná tma. Ideální místo, kam házet nesplněné volební sliby.'],
  pedestal: ['Vyvážený podstavec', 'podstavec oltar vaha', 'Stará páková váha zabudovaná do podlahy. Každý gram rozdílu uvolní pojistky ve stropě.'],
  water: ['Podzemní řeka', 'reka voda proud vor', 'Ledová řeka mizící tunelem ke světlu. Bez bytelného voru ze dřeva a pevného provazu je to jen expresní přeprava na onen svět.'],
  hero: ['Rytíř', 'rytir sebe ja hrdina', 'Ocelová přilba, otlučený kyrys a rozhodnutí vlézt do zaminovaného trpasličího města úplně sám. Lékař by tomu řekl diagnóza.'],
} as const

export type Thing = keyof typeof objects

export type Flags = {
  grassSearched: boolean
  leavesSearched: boolean
  ravenFed: boolean
  deskSearched: boolean
  strongboxOpened: boolean
  moundDug: boolean
  axeSharp: boolean
  treeChopped: boolean
  bridged: boolean
  potSearched: boolean
  bushOiled: boolean
  bushBurned: boolean
  gateOpen: boolean
  alcoveSearched: boolean
  orcDrunk: boolean
  lockerOpened: boolean
  passAccepted: boolean
  ropeTied: boolean
  lampFilled: boolean
  lampLit: boolean
  bonesSearched: boolean
  runeStep: number
  runeOpen: boolean
  spiderDistracted: boolean
  spiderGone: boolean
  trollGone: boolean
  gearInstalled: boolean
  leverOiled: boolean
  portcullisOpen: boolean
  debrisSearched: boolean
  rubbleCleared: boolean
  wraithPaid: boolean
  rodPlaced: boolean
  raftBeams: boolean
  raftReady: boolean
}

export type State = {
  room: Room
  items: Thing[]
  seen: Room[]
  taken: Thing[]
  flags: Flags
  moves: number
  message: string
  hintLevel: number
}

export const defaultFlags: Flags = {
  grassSearched: false,
  leavesSearched: false,
  ravenFed: false,
  deskSearched: false,
  strongboxOpened: false,
  moundDug: false,
  axeSharp: false,
  treeChopped: false,
  bridged: false,
  potSearched: false,
  bushOiled: false,
  bushBurned: false,
  gateOpen: false,
  alcoveSearched: false,
  orcDrunk: false,
  lockerOpened: false,
  passAccepted: false,
  ropeTied: false,
  lampFilled: false,
  lampLit: false,
  bonesSearched: false,
  runeStep: 0,
  runeOpen: false,
  spiderDistracted: false,
  spiderGone: false,
  trollGone: false,
  gearInstalled: false,
  leverOiled: false,
  portcullisOpen: false,
  debrisSearched: false,
  rubbleCleared: false,
  wraithPaid: false,
  rodPlaced: false,
  raftBeams: false,
  raftReady: false,
}

export const start: State = {
  room: 'meadow',
  items: [],
  seen: ['meadow'],
  taken: [],
  flags: { ...defaultFlags },
  moves: 0,
  message: 'Stojíš pod štíty Ered Luin. Někde hluboko pod tebou leží okupovaný Belegost, bájný Alqualamír — a také kompletní osazenstvo předchozích dvaadvaceti výprav.',
  hintLevel: 0,
}

export const has = (s: State, id: Thing) => s.items.includes(id)
export const wasTaken = (s: State, id: Thing) => s.taken.includes(id)

export function visible(s: State): Thing[] {
  const f = s.flags
  switch (s.room) {
    case 'meadow':
      return f.grassSearched && !wasTaken(s, 'axe') ? ['milestone', 'grass', 'axe'] : ['milestone', 'grass']
    case 'tree': {
      const list: Thing[] = ['trunk', 'leaves']
      if (!f.ravenFed) list.push('raven')
      if (f.leavesSearched && !wasTaken(s, 'key')) list.push('key')
      return list
    }
    case 'crown':
      return wasTaken(s, 'apple') ? ['nest'] : ['apple', 'nest']
    case 'village':
      return ['noticeboard', 'cart']
    case 'tower':
      return ['spyglass', 'deadScout']
    case 'graveyard':
      return wasTaken(s, 'shovel') ? ['gravestones'] : ['gravestones', 'shovel']
    case 'lake':
      return wasTaken(s, 'flint') ? ['pond'] : ['flint', 'pond']
    case 'stream':
      return wasTaken(s, 'whetstone') ? ['skullSurface'] : ['whetstone', 'skullSurface']
    case 'ruins': {
      const list: Thing[] = ['desk', 'strongbox']
      if (f.strongboxOpened && !wasTaken(s, 'silverCoin')) list.push('silverCoin')
      return list
    }
    case 'quarry': {
      const list: Thing[] = ['crane', 'mound']
      if (f.moundDug && !wasTaken(s, 'crowbar')) list.push('crowbar')
      return list
    }
    case 'forest':
      if (!f.treeChopped) return ['pine']
      return wasTaken(s, 'log') ? [] : ['log']
    case 'plain': {
      const list: Thing[] = ['ravine', 'pot']
      if (f.potSearched && !wasTaken(s, 'fly')) list.push('fly')
      if (f.bridged && !wasTaken(s, 'lamp')) list.push('lamp')
      if (f.bridged && !wasTaken(s, 'oil')) list.push('oil')
      return list
    }
    case 'mountain': {
      const list: Thing[] = []
      if (!wasTaken(s, 'moss')) list.push('moss')
      if (!f.bushBurned) list.push('bush')
      else list.push('gate')
      return list
    }
    case 'entry':
      return wasTaken(s, 'rope') ? ['deadOrc', 'barrel'] : ['rope', 'deadOrc', 'barrel']
    case 'guardhouse':
      return wasTaken(s, 'stamp') ? ['poster'] : ['poster', 'stamp']
    case 'cellar': {
      const list: Thing[] = ['orc', 'alcove']
      if (f.alcoveSearched && !wasTaken(s, 'grease')) list.push('grease')
      return list
    }
    case 'river':
      return ['water']
    case 'alchemy':
      return wasTaken(s, 'herb') ? ['alchemist', 'notes'] : ['alchemist', 'notes', 'herb']
    case 'barracks': {
      const list: Thing[] = ['bunks', 'locker']
      if (f.lockerOpened && !wasTaken(s, 'gear')) list.push('gear')
      return list
    }
    case 'messhall':
      return wasTaken(s, 'form') ? ['cauldron'] : ['cauldron', 'form']
    case 'archive':
      return ['blueprints']
    case 'chasm':
      return f.ropeTied ? ['pillar', 'rope'] : ['pillar']
    case 'hall':
      return ['statue']
    case 'crypt':
      return f.bonesSearched && !wasTaken(s, 'sword') ? ['bones', 'skull', 'sword'] : ['bones', 'skull']
    case 'gallery':
      return f.runeOpen ? ['mural', 'runeDoor'] : ['mural', 'runeStone', 'runeFlame', 'runeAnvil', 'runeDoor']
    case 'treasury':
      return wasTaken(s, 'rod') ? [] : ['rod']
    case 'mineEntry':
      return ['minecart', 'signMine']
    case 'rails':
      return ['switchTrack']
    case 'grotto':
      return ['crystals']
    case 'checkpoint':
      return ['bureaucratOrc']
    case 'office':
      return ['skeletonBoss']
    case 'mushroom':
      return ['mushrooms']
    case 'web':
      if (!f.spiderGone) return ['spider']
      return wasTaken(s, 'spear') ? [] : ['spear']
    case 'shaft':
      return ['grate']
    case 'pump':
      return ['pumpMachine']
    case 'dark':
      return f.trollGone ? [] : ['troll']
    case 'forge':
      return ['furnace', 'anvil']
    case 'winch':
      return ['lever']
    case 'rubble': {
      const list: Thing[] = []
      if (!f.rubbleCleared) list.push('debris')
      if (f.rubbleCleared && !wasTaken(s, 'beams')) list.push('beams')
      return list
    }
    case 'cells':
      return ['prisoner', 'graffiti']
    case 'ossuary':
      return ['reliquary']
    case 'catacomb': {
      const list: Thing[] = []
      if (!f.wraithPaid) list.push('wraith')
      list.push('portcullis')
      return list
    }
    case 'bridge':
      return ['abyss']
    case 'vault':
      return wasTaken(s, 'gem') ? ['pedestal'] : ['pedestal', 'gem']
    case 'escape':
      return []
  }
}

export function description(s: State): string {
  const f = s.flags
  switch (s.room) {
    case 'meadow':
      return (
        'Rozlehlá louka pod štíty Ered Luin. U rozcestí trčí [milestone:oprýskaný milník] a ve větru šumí [grass:vysoká tráva]' +
        (f.grassSearched && !wasTaken(s, 'axe') ? ', ze které kouká [axe:zrezivělá sekera].' : '.')
      )
    case 'tree':
      return (
        'U cesty stojí [trunk:šibeniční dub] s kusem provazu na větvi. Pod kořeny leží [leaves:hromada listí]' +
        (!f.ravenFed
          ? ', ze které tě nenávistně sleduje [raven:jednooký krkavec].'
          : f.leavesSearched && !wasTaken(s, 'key')
            ? ' a v ní leží volný [key:mosazný klíček].'
            : '.') +
        (!f.ravenFed && f.leavesSearched && !wasTaken(s, 'key') ? ' Přímo pod jeho pařáty se leskne [key:klíček].' : '')
      )
    case 'crown':
      return (
        'Vysoko v koruně dubu fičí vítr. V rozsoše drží [nest:krkavčí hnízdo]' +
        (!wasTaken(s, 'apple') ? ' a na větvi visí poslední [apple:kyselé jablko].' : '. Jinak tu zbyla jen závrať.')
      )
    case 'village':
      return 'Ohořelé základy trpasličí osady. Uprostřed návsi trčí [noticeboard:úřední deska] a v příkopu leží [cart:rozbitý vůz]. Na severu se tyčí stará hláska.'
    case 'tower':
      return 'Ochoz napůl zřícené strážní hlásky s výhledem na celé podhůří. U cimbuří drží stráž [deadScout:mrtvý zvěd] vedle [spyglass:rozbitého dalekohledu].'
    case 'graveyard':
      return (
        'Přeplněný hřbitov předchozích výprav do Belegostu. Všude trčí nakloněné [gravestones:náhrobky]' +
        (!wasTaken(s, 'shovel') ? ' a do čerstvé hlíny je zabodnutá [shovel:hrobařova lopata].' : '.')
      )
    case 'lake':
      return (
        'Průzračné [pond:horské jezírko] zrcadlí oblohu.' +
        (!wasTaken(s, 'flint') ? ' Mezi oblázky u břehu se leskne [flint:ostrý křemen].' : '') +
        ' Na východ odtud stéká bystřina, na západ vede cesta k hlásce.'
      )
    case 'stream':
      return (
        'Bystřina vesele šplouchá kolem kostí. V mechu se šklebí [skullSurface:lebka revizora]' +
        (!wasTaken(s, 'whetstone') ? ' a v proudu leží hladký [whetstone:břidlicový brousek].' : '.') +
        ' Dál na východ stojí trosky celnice.'
      )
    case 'ruins':
      return (
        'Vypálená trpasličí celnice bez střechy. U zdi stojí [desk:rozbitý pult] a v rohu leží [strongbox:železná pokladna]' +
        (f.strongboxOpened && !wasTaken(s, 'silverCoin') ? ' s rozraženým víkem, uvnitř se leskne [silverCoin:stříbrný obolus].' : '.') +
        ' Na jih klesá cesta do starého lomu.'
      )
    case 'quarry':
      return (
        'Zapuštěný čedičový lom pod horským hřebenem. Nad [mound:zasypanou jámou] vrže [crane:rozpadlý jeřáb]' +
        (f.moundDug && !wasTaken(s, 'crowbar') ? ' a z vykopané bedny vyčnívá [crowbar:železné páčidlo].' : '.')
      )
    case 'forest':
      if (!f.treeChopped) return 'Hluboký les mezi loukou a lomem. U pěšiny stojí rovný [pine:statný smrk].'
      return !wasTaken(s, 'log')
        ? 'Vedle čerstvého pařezu leží [log:těžký kmen].'
        : 'Holý pařez a ticho. Ani vrány tu nezůstávají déle, než musí.'
    case 'plain':
      return (
        'Kamenitou pláň přetíná [ravine:propastná trhlina]' +
        (f.bridged ? ', přemostěná tvým kmenem k hoře na východě.' : ', přes kterou se pěšky nedostaneš.') +
        ' U balvanu leží [pot:ohořelý kotlík]' +
        (f.potSearched && !wasTaken(s, 'fly') ? ' a kolem něj bzučí [fly:mechanická moucha].' : '.') +
        (f.bridged && (!wasTaken(s, 'lamp') || !wasTaken(s, 'oil'))
          ? ' Za strží leží ' +
            [
              !wasTaken(s, 'lamp') ? '[lamp:důlní kahan]' : '',
              !wasTaken(s, 'oil') ? '[oil:nádoba s olejem]' : '',
            ]
              .filter(Boolean)
              .join(' a ') +
            '.'
          : '')
      )
    case 'mountain':
      return (
        'Stojíš pod kolmou stěnou Ered Luin.' +
        (!wasTaken(s, 'moss') ? ' Na kameni usychá [moss:suchý lišejník].' : '') +
        (!f.bushBurned
          ? f.bushOiled
            ? ' Průrvu ucpává [bush:trnité křoví], po kterém stéká olej.'
            : ' Vchod do hory zcela zarůstá husté [bush:trnité křoví].'
          : f.gateOpen
            ? ' Otevřená [gate:železná brána] vede na sever přímo do Belegostu!'
            : ' V popelu po trní vystoupila zamčená [gate:železná brána].')
      )
    case 'entry':
      return (
        'Vstupní klenba Belegostu čpí dýmem a levnou kořalkou. Před tebou leží [deadOrc:mrtvý skřet] — ten už volit nebude. Vedle něj trůní [barrel:sud lihu]' +
        (!wasTaken(s, 'rope') ? ' a na hřebíku visí [rope:konopné lano].' : '.') +
        (has(s, 'gem')
          ? ' Jižní hlavní bránu ven zavalil čerstvý sesuv skály — ven z hory vede už jen podzemní řeka severně od strážnice.'
          : ' Na severu je okupační vrátnice, na východě strážnice.')
      )
    case 'guardhouse':
      return (
        'Skřetí okupační vrátnice. Na stěně září [poster:nástěnka výboru]' +
        (!wasTaken(s, 'stamp') ? ' a na stole leží těžké [stamp:kulaté razítko].' : '.') +
        ' Dveře na východ vedou k podzemní řece.'
      )
    case 'cellar':
      return (
        (f.orcDrunk
          ? 'Na dlažbě tvrdě spí [orc:skřetí kaprál], poprvé v životě bez nadávek. Východ k propasti je volný.'
          : 'Křižovatku hlídá nevrlý [orc:skřetí kaprál] s palicí přes rameno.') +
        ' U stěny zeje [alcove:temná spížírna]' +
        (f.alcoveSearched && !wasTaken(s, 'grease') ? ' s mastným [grease:kelímkem loje]' : '') +
        '. Na jih vede rozbitá laboratoř, na severu hučí řeka.'
      )
    case 'river':
      return f.raftReady
        ? 'Na dravé [water:podzemní řece] se pohupuje tvůj svázaný vor. Tunel na severu ústí ven ke světlu!'
        : f.raftBeams
          ? 'U břehu [water:podzemní řeky] leží vyrovnané trámy, ještě je pevně svázat lanem.'
          : 'Korytem se valí ledová [water:podzemní řeka] směrem na sever. V dálce prosvítá venkovní obloha — na hladinu se ale bez voru z dřevěných trámů a pevného lana neodvážíš.'
    case 'alchemy':
      return (
        'Podlaha křupe střepy křivulí. U stolu vysedává [alchemist:mrtvý alchymista], před ním leží [notes:ohořelý receptář]' +
        (!wasTaken(s, 'herb') ? ' a na poličce visí svazek [herb:sušeného durmanu].' : '.') +
        ' Na východ vede chodba do skřetích kasáren.'
      )
    case 'barracks':
      return (
        'Smrdutá skřetí kasárna. Podél stěn stojí rozvrzané [bunks:palandy] a v rohu [locker:zatlučená skříň]' +
        (f.lockerOpened && !wasTaken(s, 'gear') ? ', z níž vykukuje těžké [gear:bronzové ozubené kolo].' : '.') +
        ' Na severu to podezřele páchne závodní jídelnou.'
      )
    case 'messhall':
      return (
        'Závodní jídelna okupační posádky. Uprostřed chladne [cauldron:kotel s gulášem]' +
        (!wasTaken(s, 'form') ? ' a na lavičce se válí [form:prázdná propustka].' : '.') +
        ' Na severu zeje vstup do zatopeného archivu.'
      )
    case 'archive':
      return 'Vlhký archiv trpasličí správy. Police se prohýbají pod [blueprints:plány šachet] a století starými účty.'
    case 'chasm':
      return f.ropeTied
        ? has(s, 'gem')
          ? 'Nad hlubokou propastí stojí [pillar:otloukaný pilíř] s pevně uvázaným [rope:lanem]. Dolů do hlubin už se vracet nemusíš — a pevný kus provazu se při úniku přes řeku bude ještě hodit.'
          : 'Nad hlubokou propastí stojí [pillar:otloukaný pilíř] s pevně uvázaným [rope:lanem]. Lze po něm slézt dolů do Velké síně.'
        : 'Chodbu usekla bezedná propast. Kdesi dole se rýsuje dlažba Velké síně. Na okraji drží jen [pillar:otloukaný pilíř].'
    case 'hall':
      return 'Katedrální ticho vypleněné Síně mrtvých králů. Uprostřed ční [statue:bezhlavá socha]. Chodby vedou na západ do kostnice, na sever do galerie run, na jih do důlních štol a na východ do temnoty hlubin.'
    case 'crypt':
      return (
        'Chladná kostnice plná prachu. U stěny leží [bones:hromada kostí]' +
        (f.bonesSearched && !wasTaken(s, 'sword') ? ' a z ní vyčnívá [sword:trpasličí meč]' : '') +
        '. Z římsy si tě bez mrknutí prohlíží [skull:mluvící lebka].'
      )
    case 'gallery':
      return f.runeOpen
        ? 'Pod [mural:oprýskanou freskou] jsou [runeDoor:runové dveře] odsunuté dokořán. Severní klenotnice na východě je otevřená.'
        : 'Stěnu kryje [mural:oprýskaná freska]. Východ do klenotnice uzavírají [runeDoor:runové dveře] se třemi vyrytými runami: [runeStone:Kámen], [runeFlame:Plamen] a [runeAnvil:Kovadlina].'
    case 'treasury':
      return !wasTaken(s, 'rod')
        ? 'Vyrabovaná klenotnice. Skřeti pobrali všechno kromě jediné věci na kamenném stolku — těžké [rod:zlaté tyče].'
        : 'Prázdná klenotnice. Jen rozházené olověné plomby a starý prach.'
    case 'mineEntry':
      return 'Vstup do rozsáhlého důlního labyrintu Belegostu. Na kolejích stojí vykolejený [minecart:důlní vozík] pod [signMine:bezpečnostní tabulí]. Na východě pokračuje kolejiště, na jihu skřetí závora.'
    case 'rails':
      return 'Křižovatka důlních kolejí s [switchTrack:zrezivělou výhybkou]. Východní štola se modravě třpytí, na jihu je kancelář důlního předáka.'
    case 'grotto':
      return 'Stěny jeskyně prorůstají obří [crystals:zářící krystaly] téže žíly, z níž trpaslíci vybrousili Alqualamír. Na jih vede vlhký průchod do houbové sluje.'
    case 'checkpoint':
      return f.passAccepted
        ? '[bureaucratOrc:Skřetí závorář] uctivě salutuje tvému razítku a dřevěná závora na jih do pavoučí síně je zvednutá.'
        : 'Průchod na jih blokuje dřevěná závora. Za pultíkem sedí [bureaucratOrc:skřetí závorář] v brýlích bez skel a neúprosně vyžaduje úřední propustku.'
    case 'office':
      return 'Rozvrácená kancelář důlního předáka. Za stolem sedí [skeletonBoss:kostra předáka] a pořád svírá seznam směn. Chodby odtud vedou do všech čtyř stran labyrintu.'
    case 'mushroom':
      return 'Vlhké sklepení plné obřích [mushrooms:světélkujících hub]. Na jihu hučí zatopená strojovna.'
    case 'web':
      if (!f.spiderGone) {
        return f.spiderDistracted
          ? '[spider:Obří pavouk] bez hnutí civí na bzučící mosaznou mouchu. Tolik klidu v pavoučí síni ještě nebylo.'
          : 'Celou klenbu škrtí šedé pavučiny. Uprostřed visí [spider:obří pavouk] a pod nohama střeží dlouhý oštěp.'
      }
      return !wasTaken(s, 'spear')
        ? 'Pavouk zmizel v průrvě a v potrhané síti nechal ležet [spear:dlouhý oštěp].'
        : 'V prázdné komnatě se kývají jen cáry šedého vlákna.'
    case 'shaft':
      return 'Kruhová důlní místnost s obří [grate:větrací mříží] v podlaze. Propojuje pavoučí síň, kancelář i zatopenou strojovnu.'
    case 'pump':
      return 'Zatopená strojovna s obřím zrezivělým [pumpMachine:důlním čerpadlem]. Na východě vede tajný průchod přímo do Černé chodby hlubin!'
    case 'dark':
      return f.trollGone
        ? 'Kužel tvého kahanu ozařuje prázdnou Černou chodbu. Na východě čpí vyhaslá kovárna, na jihu zavalená krypta.'
        : 'Kahan vyrval ze tmy zavalitou siluetu — [troll:kamený troll] sedí přímo před jižním průchodem. Na východě zeje vstup do kovárny.'
    case 'forge':
      return 'Studená trpasličí kovárna. Vedle [furnace:vyhaslé pece] stojí [anvil:prasklá kovadlina]. Na východě je strojovna padací mříže, na jihu hladomorna.'
    case 'winch':
      return (
        'Strojovna s mohutnými řetězy vedoucími do hlubin. Ze zdi trčí [lever:naviják mříže]' +
        (f.portcullisOpen
          ? ', stažený až nadoraz — padací mříž dole je vytažená!'
          : f.gearInstalled && f.leverOiled
            ? ', opravený a promazaný, připravený k zatažení.'
            : f.gearInstalled
              ? ' s nasazeným bronzovým kolem, ale kloub je pořád zarezivělý.'
              : f.leverOiled
                ? ', promazaný lojem, ale v soukolí chybí jedno ozubené kolo.'
                : '.')
      )
    case 'cells':
      return 'Řada železných klecí po skřetích výsleších. V jedné odpočívá [prisoner:kostra vězně] vedle stěny pokryté [graffiti:škrábanci].'
    case 'ossuary':
      return 'Tichá síň zapomenutých obránců Belegostu. Uprostřed stojí [reliquary:vykradený relikviář].'
    case 'rubble':
      if (!f.rubbleCleared) return 'Průlez dolů zcela ucpala [debris:hromada sutin] a zlámané důlní výdřevy.'
      return (
        'Rozsekaným závalem se otevírá černý průlez dolů do katakomb.' +
        (!wasTaken(s, 'beams') ? ' Stranou leží několik zdravých [beams:dřevěných trámů].' : '')
      )
    case 'catacomb':
      return (
        'Zatopené katakomby pod svatyní.' +
        (!f.wraithPaid ? ' V průchodu ti stojí bledý [wraith:přízrak výběrčího] s účetní knihou a červeným razítkem.' : ' Výběrčí se rozplynul v šeru.') +
        (f.portcullisOpen
          ? ' Železná [portcullis:padací mříž] je vytažená — na východě vede most ke Svatyni Alqualamíru.'
          : ' Východ k mostu blokuje spuštěná železná [portcullis:padací mříž].')
      )
    case 'bridge':
      return 'Úzký kamenný most přes [abyss:temnou hlubinu]. Z východu proudí mrazivý modrozlatý jas Svatyně Alqualamíru.'
    case 'vault':
      return !wasTaken(s, 'gem')
        ? f.rodPlaced
          ? 'Zlatá tyč sedí na [pedestal:podstavci] bez jediného skřípnutí. Chladně tepající [gem:Alqualamír] čeká na tvou ruku.'
          : 'Klenba září mrtvým modrým svitem. Na citlivě [pedestal:vyváženém podstavci] spočívá [gem:Alqualamír].'
        : 'Na [pedestal:podstavci] leží zlatá tyč a hora nad tebou zlověstně sténá. Belegost vyhlašuje okamžitou demolici — rychle k podzemní řece!'
    case 'escape':
      return 'Vor tě vyvrhl z bortícího se Belegostu přímo do ranní mlhy. Za zády se hora s duněním sesula dovnitř — včetně skřetí posádky, jejích předpisů a poslední nevyřízené žádosti. Alqualamír září v tvé dlani. Poprvé za sto let se z Belegostu někdo vrátil, a navíc bez potvrzení!'
  }
}

export function hint(s: State, direct = false): string {
  const f = s.flags
  const pick = (subtle: string, clear: string) => (direct ? clear : subtle)

  if (s.room === 'escape') return 'Výprava skončila a přežil jsi. V Belegostu je to naprostý nadstandard.'
  if (has(s, 'gem')) {
    if (!has(s, 'beams') && !f.raftBeams)
      return pick('Z vody v plechu nevyplaveš — něco plovoucího leželo pod sutinami.', 'V Zavalené kryptě seber dřevěné trámy na vor.')
    if (!has(s, 'rope') && !f.raftReady)
      return pick('Volné trámy proud jen rozláme. Vzpomeň si, kde jsi nechal kus dobrého provazu.', 'Vylez zpět k Propasti a odvaž si lano zpátky do batohu.')
    if (!f.raftReady)
      return pick('Cesta ven vede přes vodu severně od strážnice.', 'U Podzemní řeky spoj dřevěné trámy s lanem a postav vor.')
    return pick('Vor drží na hladině. Na co ještě čekáš?', 'V Podzemní řece vypluj na sever do údolí.')
  }
  if (!f.gateOpen) {
    if (!wasTaken(s, 'axe')) return pick('Pod nohama na louce leží víc než jen popel.', 'Prozkoumej vysokou trávu na Louce pod horou a vezmi sekeru.')
    if (!wasTaken(s, 'apple') && !f.ravenFed) return pick('Krkavec u dubu nepustí kořist zadarmo. Podívej se výš.', 'Vylez do koruny dubu, utrhni kyselé jablko a dej ho krkavci.')
    if (!wasTaken(s, 'key')) return pick('Pod listím u šibeničního dubu něco cinklo.', 'Prozkoumej listí u dubu, podplať krkavce jablkem a vezmi mosazný klíček.')
    if (!wasTaken(s, 'shovel')) return pick('Jižně od šibeničního dubu mají předchozí výpravy vlastní pozemek — a nářadí.', 'Na Hřbitově výprav (jih od dubu) seber hrobařovu lopatu.')
    if (!wasTaken(s, 'flint')) return pick('K založení ohně nestačí dobrá vůle. Prohledej břeh jezírka.', 'U Horského jezírka na severu seber ostrý křemen.')
    if (!wasTaken(s, 'whetstone')) return pick('Tupou čepelí nepokácíš ani proutek. Kámen z proudu umí divy.', 'U Horské bystřiny východně od jezírka seber břidlicový brousek.')
    if (!f.axeSharp) return pick('Dva předměty v batohu by si měly promluvit — ostří a kámen.', 'Spoj břidlicový brousek se sekerou v batohu.')
    if (!wasTaken(s, 'silverCoin')) return pick('Za bystřinou stojí opuštěná celnice a v ní zavřené železo.', 'V Opuštěné celnici rozraz železnou pokladnu ostrou sekerou a vezmi stříbrný obolus.')
    if (!wasTaken(s, 'crowbar')) return pick('Pod celnicí leží starý lom a čerstvě zasypaná jáma.', 'Ve Starém lomu (jih od celnice) vykopej zasypanou jámu lopatou a vezmi železné páčidlo.')
    if (!f.bridged) return pick('Hluboký les nabízí dlouhé dřevo; na jihu chybí most.', 'Pokácej smrk v Hlubokém lese, vezmi kmen a přemosti strž na Spálené pláni.')
    if (!wasTaken(s, 'lamp') || !wasTaken(s, 'oil') || !wasTaken(s, 'fly'))
      return pick('Spálená pláň ukrývá víc než jen strž — prohlédni okolí i kotlík.', 'Na Spálené pláni seber kahan, olej a prozkoumej kotlík pro mechanickou mouchu.')
    if (!wasTaken(s, 'moss')) return pick('Pod horou roste něco suchého, co dobře chytá jiskru.', 'U Brány pod horou seber suchý lišejník.')
    if (!f.bushOiled) return pick('Trnité křoví u hory potřebuje hořlavé přesvědčování.', 'Polej křoví u hory nádobou s olejem (nezapomeň předtím či potom naplnit i kahan).')
    if (!f.bushBurned) return pick('Olej už stéká po trní. Chybí jen troud a jiskra.', 'Zapal naolejované křoví křemenem a suchým lišejníkem.')
    return pick('Trní je pryč, zůstalo jen zamčené železo.', 'Odemkni železnou bránu pod horou mosazným klíčkem.')
  }
  if (!wasTaken(s, 'rope')) return pick('Ve vstupní sluji visí na zdi něco, co se hodí nad hlubiny.', 'Ve Vstupní sluji vezmi konopné lano.')
  if (!wasTaken(s, 'stamp')) return pick('Severně od vstupní sluje sídlí skřetí byrokracie — bez kulatého znamení se tu daleko nedostaneš.', 'V Okupační vrátnici (sever od vstupu) vezmi kulaté razítko.')
  if (!f.orcDrunk) {
    if (!has(s, 'alcohol') && !has(s, 'spicedBrew'))
      return pick('Prázdná nádoba a sud 96% lihu mají společnou budoucnost.', 'Načepuj trpasličí líh ze sudu ve Vstupní sluji do prázdné nádoby.')
    if (!has(s, 'herb') && !has(s, 'spicedBrew'))
      return pick('Skřet samotnému lihu nevěří. Jižně od strážnice leží zásoby alchymisty.', 'V Rozbité laboratoři (jih ze Strážnice) vezmi sušený durman.')
    if (!has(s, 'spicedBrew'))
      return pick('V batohu máš líh i uspávací bylinu — spoj je.', 'Spoj sušený durman s trpasličím lihem v batohu.')
    return pick('Kořeněný lektvar je hotový. Skřet má sucho v krku.', 'Dej kořeněný lektvar skřetímu kaprálovi ve Strážnici.')
  }
  if (!wasTaken(s, 'grease') && !f.leverOiled)
    return pick('Ve spížírně u strážnice zbylo něco mastného — zarezavělé stroje to ocení.', 'Prozkoumej temnou spížírnu ve Strážnici a vezmi kelímek loje.')
  if (!wasTaken(s, 'gear') && !f.gearInstalled)
    return pick('Východně od laboratoře leží kasárna a zatlučená skříň s ukradenou součástkou.', 'Ve Skřetích kasárnách vypač skříň železným páčidlem a vezmi bronzové ozubené kolo.')
  if (!wasTaken(s, 'form') && !f.passAccepted)
    return pick('Severně od kasáren je závodní jídelna a na lavičce zbyly nevyplněné tiskopisy.', 'V Závodní jídelně seber prázdnou propustku a spoj ji v batohu s kulatým razítkem.')
  if (has(s, 'form') && has(s, 'stamp') && !f.passAccepted)
    return pick('Prázdný formulář bez razítka nikoho nedojme.', 'Spoj kulaté razítko s prázdnou propustkou v batohu.')
  if (!f.ropeTied && rooms[s.room].layer !== 'mines' && rooms[s.room].layer !== 'depths' && s.room !== 'hall' && s.room !== 'crypt' && s.room !== 'gallery' && s.room !== 'treasury')
    return pick('Propast nepřeskočíš, ale pilíř na okraji unese provaz.', 'U Bezedné propasti uvaž lano k pilíři a slez dolů.')
  if (!wasTaken(s, 'sword')) return pick('Na západ od Velké síně leží památka po předchozím dobrodruhovi.', 'V Staré kostnici prozkoumej hromadu kostí a vezmi trpasličí meč.')
  if (!f.runeOpen) return pick('Tři runy v Galerii sledují trpasličí výrobu. Odpověď byla v celnici a laboratoři.', 'V Galerii run klikni na runy v pořadí: Kámen → Plamen → Kovadlina.')
  if (!wasTaken(s, 'rod')) return pick('Za runovými dveřmi zbylo něco těžkého a zlatého.', 'V Severní klenotnici vezmi zlatou tyč.')
  if (!f.passAccepted)
    return pick('Jižně od Velké síně jsou štoly a skřetí závora — úředník chce papír s razítkem.', 'U Skřetí závory ve štolách ukaž závoráři orazítkovanou propustku.')
  if (!wasTaken(s, 'spear')) {
    if (!f.spiderDistracted) return pick('V Pavoučí síni za závorou čeká osm očí, co milují lesklé bzučící hračky.', 'V Pavoučí síni použij mechanickou mouchu na pavouka.')
    if (!f.spiderGone) return pick('Pavouk ztuhl fascinací. Teď promluví studená ocel.', 'V Pavoučí síni použij trpasličí meč na pavouka.')
    return pick('Pavučina je rozsekaná, zbraň leží na zemi.', 'Seber dlouhý oštěp v Pavoučí síni.')
  }
  if (!f.lampFilled) return pick('Kahan je suchý jak poušť — chce olej nebo lůj.', 'Naplň důlní kahan olejem nebo kelímkem loje.')
  if (!f.lampLit) return pick('Kahan má palivo, ale pořád nesvítí.', 'Zapal naplněný kahan ostrým křemenem.')
  if (!f.portcullisOpen) {
    if (!f.gearInstalled) return pick('Východně od kovárny je strojovna navijáku mříže — v soukolí chybí zub.', 'Ve Strojovně mříže (východ z kovárny) nasaď bronzové ozubené kolo do navijáku.')
    if (!f.leverOiled) return pick('Naviják má kolo, ale rez s ním nepohne nasucho.', 'Ve Strojovně mříže namaž naviják kelímkem loje.')
    return pick('Naviják je opravený a namazaný — stačí za něj zatáhnout.', 'Ve Strojovně mříže zatáhni za naviják, čímž zvedneš padací mříž.')
  }
  if (!f.trollGone) return pick('V Černé chodbě sedí troll s krátkýma rukama. Drž si odstup.', 'V Černé chodbě použij dlouhý oštěp na trolla.')
  if (!f.rubbleCleared) return pick('Cestu dolů zavalily sutiny a dřevo.', 'V Zavalené kryptě rozsekej sutiny ostrou sekerou.')
  if (!f.wraithPaid) return pick('Dole v katakombách čeká úředník, který bere jen tvrdou pohřební měnu.', 'Dej stříbrný obolus přízraku výběrčího v Katakombách.')
  if (!f.rodPlaced) return pick('Alqualamír spočívá na citlivé váze. Vezmeš-li ho naprázdno, strop spadne.', 'Ve Svatyni polož zlatou tyč na vyvážený podstavec.')
  return pick('Podstavec je vyvážený. Drahokam čeká.', 'Vezmi Alqualamír z podstavce ve Svatyni!')
}
