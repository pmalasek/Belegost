import {ink,pen,type Ctx} from './pixels'
const palette = {
  '#':ink, w:'#fff8d9',l:'#d5eef9',s:'#91afd5',a:'#627bae',b:'#3a406b',c:'#262544',
  y:'#fff18b',g:'#ffbd40',o:'#d87328',d:'#883c22',t:'#522338',
  r:'#b42041',R:'#ff4346',p:'#ff8663',m:'#741832',
  G:'#b4e657',v:'#76bd43',f:'#448543',h:'#285144',n:'#5b3532',
}
export function knight(c:Ctx,x:number,y:number,t:number,facing:1|-1=1,walking=false) {
  const {oval,sprite,line,rect}=pen(c)
  oval(x,y+1,18,3,'#151326b0')
  if(walking&&t%2===0){
    rect(x-facing*14,y-1,3,2,'#d5c29d99')
    rect(x-facing*18,y-3,2,2,'#d5c29d66')
  }
  c.save()
  if(facing===-1){
    c.translate(x,0)
    c.scale(-1,1)
    c.translate(-x,0)
  }
  c.translate(x-16,y-39)
  const stride=walking?(t%4<2?-2:2):0
  // boots and cloak
  sprite(-3,22,[
    '...........#####',
    '.........##Rrrrm#####',
    '.......##RRrrmm#abab#',
    '....###RRrrrm##asasb##',
    '..##pRRrrrmm#lssabbbab#',
    '.#RRRrrrmmm#lsaabcbbaa#',
    '#rrrmmm####babbcccbabb#',
    '.#######.#bbb#########',
    '........#cbc#...#cbc#',
    '........#asb#...#asb#',
    '.......#bsaab#..#asabb#',
    '.......#asssab#.#asssab#',
    '.......#######..#######',
  ],palette,1)
  sprite(5+stride,34,['.#####','#lsaab##','#aaaabb#','########'],palette)
  sprite(15-stride,34,['.#####','#lsaab##','#aaaabb#','########'],palette)
  c.translate(0,walking?(t%2?0:-2):(t%8<4?0:1))
  sprite(1,0,[
    '......########',
    '....##ppRRRRRr##',
    '...#pRRRRrrrRRRr#',
    '..#RRrrrmm###rRR#',
    '..#Rrm##....#mrr#',
    '.#Rrm#.....######',
    '.#rm#.....#ygogo#',
    '#rm#....###########',
    '###...##llwwllssssb##',
    '.....#lwwllsssssasssa#',
    '....#lwllssssaaabbassa#',
    '....#llsssaaabbbbbcasa#',
    '...#llssaaaabbbbbcccasb#',
    '...#lssaaabbbcccccccaab#',
    '...######################',
    '..#wllssssssllllllllllssb#',
    '..#lsaaabbsaaaaaaaaaaaaab#',
    '...#######b##############',
    '...#ls#gg#b###ww###ww##',
    '...#sa#go#b###ww###ww##',
    '...#sa###ab###ww###ww##',
    '...#aabbb#s###########',
    '....#bab#llsssssssssss#',
    '.....#b#lsa#ss#ss#ss#a#',
    '......##saa#sa#sa#sa#b#',
    '.......#baaaaaaaaaabb#',
    '........#############',
    '.......#RRRRrrrrrmm#',
    '......#pRrrmmmrrrRRr#',
    '.....#rrmm#####gg####',
    '.....#####lsab#go#ba#',
    '......#ll#asbb###baa#',
    '......#sa#bbbbbbb#bb#',
    '.......###ggggggg###',
    '........##ooooooo#',
  ],palette)
  if(t%22===3)line(15,19,22,19,ink,2)
  sprite(3,28,[
    '....######','..##wwllsa#','.#wllssaab#','.#lsaaabb#',
    '..##bbb##','..#looog#','..#saaab#','...#####',
  ],palette)
  // weapon
  sprite(20,21,[
    '...........##','..........#w#','.........#wl#','........#wls#',
    '.......#wls#','......#wls#','.....#wls#','..##.##s#',
    '..#g##a#','...#yg#','..##ogo#','.#sa##gg#','.#ab#.##','..##',
  ],palette)
  c.restore()
}
export function goblin(c:Ctx,x:number,y:number,t:number,awake:boolean,host=false) {
  const {oval,sprite,rect,line}=pen(c)
  if(!host)oval(x,y+1,20,3,'#181124b0')
  c.save()
  c.translate(x-19,y-40)
  sprite(7,25,[
    '......############',
    '....##ffaaassaabbb##',
    '...#Gvfsslaaaasaaaba#',
    '..#Gvfllsaaasaaaaabb#',
    '..#vf#asaaaaaaaabb#f#',
    '.#vf#babaaaaaaabb#Gvf#',
    '.#hf#nnnnygggnnnn#vfhh#',
    '..#####ttgoogtttt#ffh#',
    '.....################',
    '.....#vfhh#..#vfh#',
    '.....#fhhn#..#fhh#',
    '...###nttt#..#nttt##',
    '..#ooonnnt#..#oonnnt#',
    '..#nnntttt#..#nntttt#',
    '..#########..########',
  ],palette)
  c.translate(0,(t%10<5?0:1)+(host&&t%11===1?-2:0))
  sprite(0,0,[
    '.................#####',
    '................#wyggg#',
    '.................#ogo#',
    '..............###########',
    '............##wwlllllssss##',
    '...........#wwllssaaaassssa#',
    '..........#wlllssaaaabbbassa#',
    '.........#wllssaaaabbbbbbaasa#',
    '.........#llssaaabbbbbbbbbaab#',
    '........#llsaaaabbbcccccccbaab#',
    '........#######################',
    '##.....#wlllllsssssaaasssssaaab#.....##',
    '#G##...#lsoasaaaaaoaaaaaaasaoab#...##G#',
    '#vGG##..#######################..##GGv#',
    '.#vGGG##GvGGGGGGGGGGGvvvvvvvfff##GGGv#',
    '.#vfGGGGvGvvvGGGGGGGvvffvvvfffGGGGffv#',
    '..#vffvvvffffvvvGGvfffffvvvfffGGfffv#',
    '...#vhffvGGGGvGGGvvGGGGGvvvffvvfhfv#',
    '....#fhhvGGGGGGGGGvGGGGGvvvffffhfv#',
    '.....#ffvG###GGGGGGv####vvvfffhff#',
    '......##vGGGvvGGGGGvvvGGvvvfff###',
    '........#vvvvGGGGGvvfvvvvvffhh#',
    '........#vvvGGGGGvvfvvvvvvfff#',
    '.........#vfvvvvfffvvvwwvvfff#',
    '.........#vwwfffhhfvvvwwvfff#',
    '..........#ww#########wvfff#',
    '...........#vvvvvvvvvvvfff#',
    '............##ffffffhhhh##',
    '..............##########',
  ],palette)
  if(awake)for(const i of [9,18]){
    rect(i,17,5,4,palette.w);rect(i+1,18,2,3,ink)
  }
  if(!awake){
    oval(18,25,3,2,ink)
    rect(19,27,2,3,'#8de1ff')
    if(t%10>5)rect(19,30+(t%10-6)*2,2,2,'#90dfff')
    for(let i=0;i<3;i++){
      const X=31+i*5,Y=4-i*7-Math.floor((t%8)/4),w=2+i
      for(const [color,d] of [[ink,1],['#fff4c4',0]] as const) {
        line(X,Y+d,X+w,Y+d,color)
        line(X+w,Y+d,X,Y+w+d,color)
        line(X,Y+w+d,X+w,Y+w+d,color)
      }
    }
  }
  if(!host) {
    line(6,-1,6,39,ink,3);line(7,-1,7,38,'#cc7838')
    sprite(1,-9,['......#','.....#l#','.....#ls#','....#wls#','...#wllsa#','...#wlssa#','..#wllssa#','..#llsbba#','...#ssbb#','....####','....#gg#','....#oo#'],palette)
    sprite(4,28,['.#####','#GGvvf#','#vvfff#','.#####'],palette)
  }
  c.restore()
}
export function chicken(c:Ctx,x:number,y:number,t:number) {
  const {sprite,oval}=pen(c)
  oval(x,y,12,2,'#18142c99')
  sprite(x-10,y-18+(t%6<3?0:1),[
    '.....##.##','....#Rr#Rr#','...#rRRRrr#','....######......##','...#wwwwws#...##fG#',
    '..#ww#wwws#..#vf##','.#ggwwwlls#.#vf###','##oo#wwwwls##f#ffG#','..#r#wwwwlls##hf##',
    '..#r#wwwwwwllsf#','...#wwwlllllss#','...#wwllsssss#','....#lssssss#',
    '.....#######','......#g#.#g#','.....#gg#.#gg#','......##...##',
  ],palette)
}
