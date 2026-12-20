// Integer coordinates keep even the diagonals sharp at the native resolution.
export type Ctx = CanvasRenderingContext2D
export const ink = '#100e20'
export function pen(c:Ctx, seed=3) {
  function random(n:number) {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    return Math.floor(n*seed/4294967296)
  }
  function rect(x:number,y:number,w:number,h:number,color:string) {
    c.fillStyle=color
    c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function line(x:number,y:number,X:number,Y:number,color:string,w=1) {
    const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1)
    for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,color)
  }
  function oval(x:number,y:number,a:number,b:number,color:string) {
    for(let i=-b;i<=b;i++){
      const l=Math.round(a*Math.sqrt(1-i*i/(b*b)))
      rect(x-l,y+i,2*l+1,1,color)
    }
  }
  function poly(points:number[],color:string) {
    const ys=points.filter((_,i)=>i%2)
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      const xs:number[]=[]
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
        if((points[i+1]>y)!==(points[j+1]>y)){
          xs.push(Math.round(points[i]+(points[j]-points[i])*(y-points[i+1])/(points[j+1]-points[i+1])))
        }
      }
      xs.sort((a,b)=>a-b)
      for(let i=0;i<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,color)
    }
  }
  function glow(x:number,y:number,r:number,color:string){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function sprite(x:number,y:number,rows:string[],palette:Record<string,string>,scale=1){
    rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
      if(palette[ch])rect(x+i*scale,y+j*scale,scale,scale,palette[ch])
    }))
  }
  function star(x:number,y:number,color:string,size=1) {
    rect(x-size,y,2*size+1,1,color);rect(x,y-size,1,2*size+1,color)
  }
  return {rect,line,oval,poly,random,glow,sprite,star}
}
