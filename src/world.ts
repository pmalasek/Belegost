export const rooms = {
  gate: { name:'Před hradní branou', aliases:'brana hradu brany branou brane branu hrad', x:61, y:49,
    exits: { west:'well', east:'pub', north:'yard' } },
  well: { name:'Lesní studna', aliases:'studna studne studny studnu les lesa', x:18, y:68, exits:{ east:'gate' } },
  pub: { name:'U Zlatého slunce', aliases:'hostinec hospoda hospody hostince vycep vycepu hostinci hospode zlateho', x:105,y:68, exits:{ west:'gate' } },
  yard: { name:'Hradní nádvoří', aliases:'nadvori dovnitr', x:61,y:14,exits:{south:'gate'} }
} as const
export type Room = keyof typeof rooms
export const directions = { north:'Sever', east:'Východ', south:'Jih', west:'Západ' }
export type Direction = keyof typeof directions
export const objects = {
  sword:['Meč','mec mecem zbran','V rodině se dědí po osm generací. Zatím s ním všichni jen mazali chleba.'],
  potion:['Lektvar','lektvar lektvarem lahvicku lahev lahvicka napoj','Zaručený lék na škytavku. Na etiketě stojí „Před užitím vylekat.“'],
  bread:['Chléb','chleb chleba pecivo chlebem bochnik','Pod kůrkou to podezřele cvrliká. Nejspíš celozrnný.'],
  rooster:['Kohout','kohout kohouta kohoutem kohoutovi ptak kokrhace slepice','Na kroužku má vyryto „Budík. Spouští se při východu slunce.“'],
  sun:['Zlaté slunce','slunce sluncem stit vyvesni ceduli erb cedule','Vývěsní štít ve tvaru slunce. Zblízka mosaz, z dálky svítání.'],
  guard:['Strážný','strazny strazneho straznemu straznym straz strazce strazcem skret skreta skretem hlidac hlidace','Za opaskem má služební předpis. „Bránu odemknout při prvním zakokrhání.“'],
  door:['Brána','brana branu brany branou vrata dvere brane','Zevnitř je slyšet mohutné chrápání. Strážný je proti tomu úplné ticho.'],
  sign:['Rozcestník','rozcestnik ukazatel cedule ceduli sipka smerovka','Na západě je studna, na východě hostinec. Pod tím někdo připsal „Vodu na vlastní nebezpečí.“'],
  well:['Studna','studna studny studnu studne studnou','V hlubině sedí žába s korunou. „Ani na to nemysli. Jsem šťastně vdaná.“'],
  host:['Hostinský','hostinsky hostinskeho hostinskemu hostinskym hospodsky hospodskeho hospodskym vycepni krcmar','Škytá tak silně, že s každým škytnutím přibude v pivu pěna.'],
  dragon:['Drak','drak draka drakovi drakem','Na krku má rolničku. Patrně aby neplašil zvěř, když loví knedlíky.'],
  hero:['Rytíř','rytir rytire sebe ja hrdina','Přilba po dědovi, plášť po babičce. Odvaha má přijít poštou.'],
} as const
export type Thing = keyof typeof objects
export type State = { room:Room; items:Thing[]; seen:Room[]; open:boolean; moves:number; message:string }
export const start: State = {room:'gate',items:['sword','bread','potion'],seen:['gate'],moves:0,open:false,message:''}
export const has = (s:State, id:Thing) => s.items.includes(id)
export function visible(s:State):Thing[] {
  switch(s.room) {
    case 'gate':return ['guard','door','sign']
    case 'well':return has(s,'rooster')?['well']:['rooster','well']
    case 'pub':return has(s,'sun')?['host']:['host','sun']
    case 'yard':return ['dragon']
  }
}
export function description(s:State) {
  switch(s.room) {
    case 'gate':return s.open ? 'Rozespalý [guard:strážný] odemkl [door:bránu]. Na severu tě čeká královská odměna. Nebo něco s podobným počtem zubů.' :
      'Stojíš před mohutnou [door:bránou]. Vedle ní podřimuje [guard:strážný] a ze spánku mumlá cosi o přesčasech. Vlevo trčí nakřivo [sign:rozcestník].'
    case 'well':return 'Uprostřed lesa stojí [well:studna]. '+(has(s,'rooster')?'Na kamenech zůstalo pár drobků a jedno úředně ověřené pírko.':'Na kraji přešlapuje hladový [rooster:kohout]. Na tvůj batoh hledí s neskrývanou úctou.')
    case 'pub':return has(s,'sun')?'[host:Hostinský] si užívá ticho. Podnik právě přejmenoval na U Dvou Hřebíků.':'Za pultem škytá [host:hostinský]. Nad hlavou se mu při každém „škyt“ nebezpečně houpe [sun:zlaté slunce].'
    case 'yard':return 'Za branou čeká [dragon:drak] v noční čepici. „Sláva, střídání! Tady máš klíče, v šest vzbuď krále.“ Gratulujeme, máš práci!'
  }
}
export function hint(s:State) {
  if(s.room==='yard')return 'Dobrodružství je u konce. Ještě si můžeš popovídat s drakem.'
  if(s.open)return 'Projdi otevřenou branou na sever.'
  if(!has(s,'rooster'))return 'Strážný vstává, až zakokrhá kohout. U studny na západě jeden je. Zkus ho nakrmit chlebem.'
  if(!has(s,'sun'))return 'Kohout potřebuje slunce. V hostinci na východě jedno mají. Nabídni hostinskému lék na škytavku.'
  return 'U brány ukaž kohoutovi zlaté slunce. Kdo říká, že svítání musí být pravé?'
}
