import { rooms, has, objects, hint, visible, type Direction, type State, type Thing, type Room } from './world.ts'

export const verbs = {look:'Prozkoumat',talk:'Mluvit',take:'Vzít',use:'Použít',go:'Jít'}
export type Verb = keyof typeof verbs
export type Action = {verb:'go';to:Room} | {verb:'use';id:Thing;on?:Thing} | {verb:Exclude<Verb,'go'|'use'>;id:Thing} | {verb:'hint'|'around'|'inventory'|'unknown'|'absent'|'lost'|'eat'}
export function choices(s:State,verb:Verb):Thing[]{
  if(verb==='look')return [...visible(s),...s.items,'hero']
  if(verb==='talk')return [...visible(s),...s.items].filter(i=>['guard','host','dragon','rooster','well'].includes(i))
  if(verb==='take')return visible(s)
  if(verb==='use')return [...s.items,...visible(s)]
  return []
}
export function exits(s:State){return Object.entries(rooms[s.room].exits) as [Direction,Room][]}
export function act(s:State,a:Action):State {
  const reply=(message:string,changes:Partial<State>={}):State=>({...s,message,moves:s.moves+1,...changes})
  switch(a.verb){
    case 'go':
      if(!exits(s).some(([,r])=>r===a.to))return reply('Odtud tam cesta nevede. Zkus se podívat na mapu.')
      if(a.to==='yard'&&!s.open)return reply('Zamčeno. K odemčení potřebuješ strážného v provozuschopném stavu.')
      return reply('',{room:a.to,seen:s.seen.includes(a.to)?s.seen:[...s.seen,a.to]})
    case 'hint':return reply(hint(s))
    case 'around':return reply('')
    case 'absent':return reply('Nic takového tu nevidíš. Zkus „rozhlédni se“.')
    case 'lost':return reply('Tudy to nepůjde. Cesty najdeš pod tlačítkem Jít.')
    case 'unknown':return reply('Tomu nerozumím. Zkus třeba „prozkoumej bránu“, „jdi na západ“ nebo „pomoc“.')
    case 'eat':return reply('Přes hledí neprojde ani hrášek. Máš to vyzkoušené.')
    case 'inventory':return reply('V batohu máš '+s.items.map(i=>objects[i][0].toLowerCase()).join(', ')+'.')
  }
  const id=a.id
  if(![...visible(s),...s.items,'hero'].includes(id))return reply('Tady nic takového není.')
  if(a.verb==='look'){
    if(s.open&&id==='guard')return reply('Nespí. Jen velmi pomalu mrká.')
    if(s.open&&id==='door')return reply('Je otevřeno! Stačí jít na sever.')
    if(has(s,'sun')&&id==='host')return reply('Zatím ani jednou neškytnul. Napínavé.')
    return reply(objects[id][2])
  }
  if(a.verb==='talk'){
    switch(id){
      case 'guard':return reply(s.open?'„Pohni, ať můžu zase hlídat se zavřenýma očima.“':'„Chrrr… až kohout zakokrhá… chrrr… odbory…“')
      case 'host':return reply(has(s,'sun')?'„Díky! Už mě z toho bolelo celé patro. I to nad námi.“':'„Za něco proti škytavce ti dám i to zlaté… škyt… slunce!“')
      case 'well':return reply('„Haló!“ „Haló!“ „Je tam někdo?“ „Ne, jen ozvěna. A přestaň mi sem házet drobné.“')
      case 'rooster':return reply(has(s,id)?'„Bez slunce nekokrhám. Mám zásady.“':'„Kokoko… kousek chleba by nebyl?“')
      case 'dragon':return reply('„A kdyby se ptala královna, jsem na školení.“')
      default:return reply('Odpovědí je ti výmluvné ticho.')
    }
  }
  if(a.verb==='take'){
    if(has(s,id))return reply('To už máš v batohu.')
    if(id==='sun')return reply('„Ruce pryč! Leda výměnou za něco na škytavku,“ brání se hostinský.')
    if(id==='rooster')return reply('Kohout uhnul. Nejdřív si ho budeš muset získat něčím k snědku.')
    return reply('Do batohu se to nevejde. Zkusil jsi to i naštorc.')
  }
  function trade(from:Thing,to:Thing,message:string) {
    return reply(message,{items:s.items.map(i=>i===from?to:i)})
  }
  const on = a.verb === 'use' ? a.on : undefined
  if(id==='bread'&&on==='hero')return act(s,{verb:'eat'})
  if(id==='bread'&&on&&on!=='rooster')return reply(on==='well'?'Žába ze studny chleba nejí. Prý drží bezlepkovou.':'O chléb tady nikdo nestojí. Někde na západě se ale ozvalo nadějné kdáknutí.')
  if(id==='potion'&&on&&on!=='host'&&on!=='hero')return reply('Tady na škytavku nikdo netrpí. Zkus hostinec na východě.')
  if((id==='bread'||id==='rooster')&&s.room==='well'&&has(s,'bread'))
    return trade('bread','rooster','Kohout zhltnul chleba a nastěhoval se ti do batohu. Prý ho máš vzbudit za svítání.')
  if((id==='potion'||id==='host')&&s.room==='pub'&&has(s,'potion'))
    return trade('potion','sun','Hostinský přestal škytat už při pohledu na složení. Za odměnu ti věnoval zlaté slunce.')
  if(id==='door'&&s.open)return act(s,{verb:'go',to:'yard'})
  if(id==='sign')return reply(objects.sign[2])
  if(id==='well')return reply('Vytáhl jsi vědro. Kromě vody obsahuje žádost o klid a soukromí.')
  if(id==='sword')return reply('Meč cinkl. Zní to draze, ale na souboj to dnes nevypadá.')
  if(id==='potion')return reply('Na škytavku netrpíš. Na východě se ale ozývá podezřelé „škyt“!')
  if(id==='bread')return reply('Pár drobků ti spadlo do boty. Někde na západě se ozvalo nadějné kdáknutí.')
  if(id==='guard'||id==='door'||id==='rooster'||id==='sun'){
    if(s.open)return reply('Jedno falešné svítání denně úplně stačí.')
    if(!has(s,'rooster'))return reply('Potřebuješ budíček. Nejlépe takový, co má peří.')
    if(!has(s,'sun'))return reply('Kohout odmítá kokrhat potmě. Kde jen sehnat náhradní slunce?')
    if(s.room!=='gate')return reply('První řadu na tenhle koncert si zaslouží strážný u brány.')
    return reply('Nad hlavou zvedáš zlaté slunce. „KYKYRIKÍ!“ Strážný vyskočí, zasalutuje a odemkne bránu.',{open:true})
  }
  return reply('Tohle raději nech na pokoji.')
}
export function normalize(text:string){
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9?]+/g,' ').trim()
}
const words:Record<Verb,string> = {
  go:'jdi jit bez jdu prejdi vejdi projdi jdeme odejdi vydej dojdi vrat vstup',
  look:'prozkoumat prozkoumej zkoumat prohledni prohledat prohledej podivej omrkni koukni precti cti zkoumej',
  talk:'mluvit mluv promluv rekni oslov zeptej popovidej pokecat pokec',
  take:'vezmi vzit vem seber sebrat zvedni zvednout ukradni chyt chytni',
  use:'pouzit pouzij dej ukaz nabidni nakrm krm probud vzbud otevri odemkni zazvon vymen vytahni'
}
const directions:Record<Direction,string>={north:'sever s severu severem',east:'vychod v vychodem vychodu',south:'jih j jihu jihem',west:'zapad z zapadem zapadu'}
export function parse(s:State,input:string):Action{
  const cmd=normalize(input)
  const [first,...rest]=cmd.split(' ')
  if(['pomoc','napoveda','help','?','rada'].includes(first))return {verb:'hint'}
  if(['rozhledni','okoli','popis','rozhlednout'].includes(first)||cmd==='koukni se'||cmd==='podivej se')return {verb:'around'}
  if(first==='i'||first==='inventar'||first==='batoh')return {verb:'inventory'}
  if(['snez','kousni','vypij','snist','jez','jist'].includes(first))return {verb:'eat'}
  const verb=(Object.keys(words) as Verb[]).find(k=>words[k].split(' ').includes(first))
  const tokens=verb?rest:[first,...rest]
  const matches=(names:string)=>names.split(' ').some(n=>tokens.includes(n))
  if(!verb||verb==='go'){
    const dir=(Object.keys(directions) as Direction[]).find(k=>matches(directions[k]))
    const to=dir?exits(s).find(([d])=>dir===d)?.[1]:(Object.keys(rooms) as Room[]).find(r=>matches(rooms[r].aliases))
    if(to==='gate'&&s.room==='gate')return {verb:'go',to:'yard'}
    if(to)return {verb:'go',to}
    if(dir||verb)return {verb:'lost'}
  }
  if(!verb)return {verb:'unknown'}
  if(verb==='look'&&(!rest.length||rest[0]==='okoli'))return {verb:'around'}
  const ids:Thing[]=[...s.items,...visible(s),'hero']
  for(const token of rest){
    const id=ids.find(i=>objects[i][1].split(' ').includes(token))
    if(id)return {verb,id}
  }
  return {verb:'absent'}
}
