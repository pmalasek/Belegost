import {ink,pen,type Ctx} from './pixels'
import {pine} from './scene'
import {rooms,type Room,type State} from './world'

const letters:Record<string,string>={
  A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110f',
  H:'1111111f111111',I:'07020202020207',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',
  O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',
  V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000'
}
export function label(c:Ctx,text:string){
  const {rect}=pen(c)
  let x=0
  for(const char of text.toUpperCase()){
    const [base,accent]=char.normalize('NFD')
    const width=base==='I'||base===' '?3:5
    const code=letters[base]
    if(!code)continue
    for(let i=0;i<7;i++){
      const row=parseInt(code.slice(i*2,i*2+2),16)
      for(let j=0;j<width;j++)if(row&(1<<(width-j-1)))rect(x+j,i+3,1,1,'#ffda82')
    }
    if(accent){
      const mid=x+Math.floor(width/2)
      rect(mid,1,1,1,'#ffda82');rect(mid+1,0,1,1,'#ffda82')
      if(accent==='\u030c')rect(mid-1,0,1,1,'#ffda82')
    }
    x+=width+2
  }
  return x-2
}
const logoRows=[
  '111111100 111111111 111100000 111111111 001111110 011111110 011111111 1111111111',
  '011111110 011111111 011000000 011111111 011111111 111111111 111111110 1111111111',
  '011000111 011000011 011000000 011000011 111000011 111000111 111000011 1101110011',
  '011000111 011001000 011000000 011001000 111000000 111000111 111000000 0001110000',
  '011111110 011111000 011000000 011111000 111011111 111000111 011111110 0001110000',
  '011111110 011111000 011000000 011111000 111001111 111000111 001111111 0001110000',
  '011000111 011001000 011000000 011001000 111000111 111000111 000000111 0001110000',
  '011000111 011000011 011000011 011000011 111000111 111000111 110000111 0001110000',
  '011111110 011111111 011111111 011111111 011111111 111111111 011111111 0001110000',
  '111111100 111111111 111111111 111111111 001111110 011111110 111111110 0011111000',
]
export function logo(c:Ctx){
  const {rect,star,poly,line}=pen(c)
  const map=logoRows.map(row=>row.replaceAll(' ','0'))
  const gold=['#fffac1','#ffeb86','#ffe074','#ffda60','#ffca43','#ffb332','#fca32d','#ffb830','#ffcf4d','#ffdf77']
  for(const d of [3,2,1,0])map.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if(ch==='1')rect(30+i,3+j+d,1,1,d===0?gold[j]:['','#d77920','#8d3921','#371e2b'][d])
  }))
  for(let i=0;i<2;i++){
    c.save()
    if(i){c.translate(140,0);c.scale(-1,1)}
    poly([1,8,7,6,23,6,23,11,7,11],'#934027')
    rect(7,7,15,2,'#ffbb3c');line(2,8,7,7,'#ffdd74')
    rect(9,4,11,1,'#c68234');rect(14,12,8,1,'#c68234')
    star(24,8,'#ffca4a',3);rect(23,7,3,3,'#ffce4d');rect(24,7,1,2,'#fffada')
    star(17,1,'#ffdd6a');star(7,13,'#c88642')
    c.restore()
  }
}
const colors:Record<string,string>={
  '#':'#110f22',w:'#fffbea',l:'#d6f1ff',s:'#88c7ed',b:'#5285bc',B:'#304263',
  g:'#ffbf42',y:'#ffed84',o:'#d87328',d:'#8e412a',n:'#573143',r:'#bd2944',R:'#ff4a54',p:'#ff9993',
  m:'#7046a8',M:'#b380ec',P:'#e1bcff',G:'#9be371',v:'#459866',t:'#3c695f',a:'#b9bfd7',c:'#838cae'
}
const icons:Record<string,string[]>={
  sword:[
    '.............###','............#ww#','...........#wwl#','..........#wwls#','.........#wwls#','........#wwls#','.......#wwls#','..##..#wwls#',
    '.#yg##wlls#','..#yg#sbb#','...#gygo#','...#oRygo#','..#on##ygg#','.#on#..##o#','#yg#.....#','#go#','###'],
  bread:[
    '.........#####','.......##yyggo#','.....##ygoyyygg#','....#yyggdggggo#','...#yggyggoggoo#','..#yggogygggoo#',
    '.#ygggdogggooo#','#ygggggoggooood#','#ygggggggooood#','#ggggggoooood#','#oggggoooood#','#doooooood#','.##dddd##','...####'],
  potion:[
    '.....######','.....#yggd#','.....#oodd#','....#wlllls#','....##sBBb##','.....#s..b#','...##wl..bs##','..#wls....Bbs#',
    '.#wlrRRRRRrrbb#','.#wlRppRRRRrrb#','#wlRpwwRRRRRrrs#','#slRRpRRRRRrrrs#','#slRRRRRRRrrnbs#','.#bsrrrrrrrnbs#',
    '..#bsnnnnnnbb#','...##sssss##','.....#####'],
  sun:['.......gg','....g..yy..g','..g.gggggggg.g','...gyyyyyyyyg','..gyyggggggyyg','..gygnggggngyg','ggyggnggggnggygg',
    'ggyggggggggggygg','..gyggnggnggyg','..gyyggnnggyyg','...gyyyyyyyyg','..g.gggggggg.g','....g..yy..g','.......gg'],
  rooster:['....R.R','...RRRRr','....wwwl....vG','..gw#wwwl..Gv','ogggwwwws.Gv.Gv','...Rwwwwllsvv','...wwwwllssv',
    '..wwwwlllss','..wwwlssss','...llllss','....g..g','...gg.gg'],
  look:['...ssssss','..swwlllbs','.swllsssbbB','swlwsssssbbB','swlsssssbbbB','swlsssssbbbB','sllsssbbbbBB','slsbbbbbbbsB',
    '.sbbbbbbbsaB','..bsbbbsasoo','...BssssBngo','..........oyg','...........oyg','............oyg','.............o'],
  talk:['..wwwwwwwwww','..wsssssssssw','.wswwwwwwwwwsw','wswwwwwwwwwwwws','wswBBwBBwBBwwws','wswBBwBBwBBwwws',
    'wswwwwwwwwwwwws','.wswwwwwwwwwsw','..sssssssssss','....slls','...sls','...s'],
  take:['......yy','......yg.gg','...yy.yg.yg','...yg.yg.yg.gg','...yg.yg.yg.yo','...ygyygyygygo','g..yyyyyyyyggo','yg.yyyyyyyyggo',
    '.ygyyyyyyyyggo','.oyyyyyyyygggo','..ogyyyyygggo','...ogggggggo','....ooooooo','....bbbbbbb','....sssssss'],
  use:['...........P','..........PMP','..P.......M...P','.PMP....PM','..P....PMP','......PMP...M','.....PMP...MPM',
    '....gyg.....M','...ggg','..ggo...P','.ggo...PMP','ogo.....P'],
  go:['....ssssssss','...slllllllbs','...slBBBBBlbs','...slB...Blbs','...slB...Blbs','...slB..gBlbs','...slB..gglbs','...slByyyyyg',
    '...slByyyyyygg','...slBgggggg','...slB..gglbs','...slB..gBlbs','...slB...Blbs','..slll...lllbs','.sssssssssssss'],
  bag:['.....oooooo','....oyggggoo','...oddnnnndo','..ogggggggggo','.oyyyyyyyyyygo','.oggggggggggoo','odooooooooooood',
    'gooddyyyydddoog','godddyooyddddog','gogooyyyyooogog','goggggoogggggog','ooggddddddgggoo','.oggggggggggoo','..oooooooooo'],
  map:['....goo.....gg','..ggyoggo.ggyo','ogygyoggyyggyo','oyygyoggyyggyo','oyvgyoggggggyo','oyvvyoggvrggyo','oyggyogvvgggyo',
    'oyggyobgggbbyo','oybbybbbbbggyo','oyggyoggggggyo','oyggyoggggggyo','oyggyogggggygo','oogggo.oggygo','..oo.....oo'],
  pin:['...gggg','..gyyyyg','.gyyyyyyg','.gyg..gyg','.gyg..gyg','.gyyggyyg','..gyyyyg','..ggyygg','...gyyg','....gg'],
  undo:['...a','..aa','.aaa','aaaaaaaaaa','.aaaaaaaaaa','..aa.....aaa','...a......aa','..........aa','.........aaa','........aaa','..aaaaaaaa','..aaaaaaa'],
  sound:['......a','.....aa....a','....aaa..a..a','...aaaa...a..a','aaaaaaa...a..a','aaaaaaa...a..a','aaaaaaa...a..a','...aaaa..a..a','....aaa....a','.....aa','......a'],
  mute:['......a','.....aa','....aaa..a...a','...aaaa...a.a','aaaaaaa....a','aaaaaaa...a.a','aaaaaaa..a...a','...aaaa','....aaa','.....aa','......a'],
  help:['..aaaaaa','.aaaaaaaa','aa......aa','aa......aa','.......aaa','.....aaaa','....aaa','....aa','....aa','','....aa','....aa'],
  expand:['aaaa....aaaa','a..........a','a..........a','a..........a','','','','','a..........a','a..........a','a..........a','aaaa....aaaa'],
  enter:['............aa','............aa','...a........aa','..aa........aa','.aaa........aa','aaaaaaaaaaaaaa','aaaaaaaaaaaaa','.aaa','..aa','...a'],
  save:['GGGGGGGGGGG','GvGGtttGGvGG','GvGGtttGGvGG','GvGGtttGGvvG','GvvvvvvvvvvG','GvvvvvvvvvvG','GvGGGGGGGGvG','GvGvvvvvvGvG','GvGGGGGGGGvG','GvGvvvvvvGvG','GGGGGGGGGGGG'],
  reset:['.....aaaaaa','a..aa......a','a.aa........a','aaa','aaaa','aaaaaa','............a','............a','.a.........a','..aa.....aa','....aaaaa'],
  close:['aa.......aa','aaa.....aaa','.aaa...aaa','..aaa.aaa','...aaaaa','....aaa','...aaaaa','..aaa.aaa','.aaa...aaa','aaa.....aaa','aa.......aa'],
}
export function icon(c:Ctx,name:string){
  const rows=icons[name]
  const x=Math.floor((18-Math.max(...rows.map(r=>r.length)))/2)
  pen(c).sprite(x,Math.floor((18-rows.length)/2),rows,colors)
}
export function backdrop(c:Ctx) {
  const {width:w,height:h}=c.canvas
  const {random,rect,star,poly}=pen(c,86)
  rect(0,0,w,h,'#090b18')
  for(let i=0;i<w*h/350;i++){
    const x=random(w),y=random(h)
    star(x,y,['#2d3251','#626185','#3b3e5a','#24293f','#393858'][random(5)],random(22)?0:1)
  }
  for(let j=0;j<2;j++){
    for(let i=-20;i<w+40;i+=20){
      const base=h-(j?0:20)
      poly([i-45,base,i,base-25-random(50),i+65,base],j?'#121429':'#0e1022')
    }
  }
  for(let i=0;i<w;i+=4)pine(c,i,h,random(60)+14,'#070916')
}
export function cartography(c:Ctx,s:State) {
  const {rect,random,poly,oval,line,glow,star}=pen(c,28)
  rect(0,0,124,91,'#141829')
  for(let i=0;i<380;i++)rect(random(124),random(91),1+random(4),1,'#20253a')
  // An old road winds north into the mountains.
  for(const [x,y,w] of [[6,30,17],[24,24,16],[39,32,12],[82,24,12],[95,29,20],[117,34,15],[53,99,13],[71,97,9]]){
    poly([x-w,y,x,y-w-4,x+w,y],'#39405b')
    poly([x,y-w-4,x+w,y,x+2,y,x+3,y-5,x,y-4],'#24283f')
    poly([x-w*.5|0,y-w/2-4|0,x,y-w-4,x+4,y-w+2,x+1,y-w,x-1,y-w+3,x-2,y-w+1],'#737b99')
  }
  for(let i=0;i<91;i++){
    const x=88+Math.round(Math.sin(i/9)*4)
    rect(x,i,4,1,'#234060');rect(x+1,i,1,1,'#2c5277')
  }
  for(let i=0;i<90;i++){
    const x=random(124),y=random(79)+11
    if(Math.abs(x-61)<11||Math.abs(x-90)<6||y<30 || (y>44&&y<76))continue
    for(const j of [0,3,6]){
      poly([x-3,y+j-6,x,y+j-11,x+3,y+j-6],'#325259')
      line(x,y+j-10,x+2,y+j-7,'#213d47')
    }
    rect(x,y,1,2,'#203044')
  }
  for(const [x,y] of [[4,55],[12,45],[29,43],[33,39],[73,45],[104,42],[115,49],[120,56],[50,72],[65,75],[40,79]]){
    pine(c,x,y,15,'#2d4d52','#3a615c')
  }
  for(const key of ['well','pub','yard'] as Room[]){
    const r=rooms[key]
    for(let i=0;i<9;i++){
      const n=i/9
      const x=61+(r.x-61)*n,y=49+(r.y-49)*n+(key==='yard'?0:Math.sin(n*Math.PI*2)*3)
      rect(x,y,2,2,s.seen.includes(key)?'#e0b469':'#848298')
    }
  }
  for(const key of Object.keys(rooms) as Room[]){
    const {x,y}=rooms[key]
    const here=s.room===key
    const known=s.seen.includes(key)
    const col=here?'#ffcd52':known?'#9ccedd':'#898ca8'
    if(here)glow(x,y,19,'#ffb42c62')
    oval(x,y,6,6,ink);oval(x,y,5,5,col);oval(x,y,4,4,'#1c2036')
    if(here){
      oval(x,y,3,3,col);rect(x-1,y-1,2,2,'#fffada')
      poly([x-4,y-13,x+4,y-13,x,y-7],'#ffe477')
    }else if(known)rect(x-1,y-1,3,3,col)
    else pen(c).sprite(x-1,y-2,['aaa','..a','.a.','...','.a.'],{a:'#b6b9ce'})
  }
  star(112,12,'#8a7892',5);star(112,12,'#e1ba76',2)
}
