import { memo, useLayoutEffect, useRef, useState } from 'react'
import { backdrop, icon, label, logo } from './art'
import type { Ctx } from './pixels'

export function Bitmap({w, h, draw}: {w:number; h:number; draw:(c:Ctx)=>void}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const c = ref.current?.getContext('2d')
    if (!c) return
    c.clearRect(0,0,w,h)
    draw(c)
  }, [draw,w,h])
  return <canvas ref={ref} aria-hidden width={w} height={h}/>
}
export const Icon = memo(({name}:{name:string}) =>
  <span className="pixel-icon"><Bitmap w={18} h={18} draw={c=>icon(c,name)}/></span>)
export const Logo = memo(() =>
  <h1 className="wordmark" aria-label="Belegost – Noční směna"><Bitmap w={140} h={17} draw={logo}/></h1>)
export const Heading = memo(({text,scale=2}:{text:string;scale?:number}) => {
  const w=[...text.toUpperCase()].reduce((sum,ch)=>sum+('IÍ '.includes(ch)?5:7),-2)
  return <h2 className="pixel-heading" aria-label={text} style={{width:w*scale}}>
    <Bitmap w={w} h={10} draw={c=>label(c,text)}/>
  </h2>
})
export const Sky = memo(() => {
  const [dimensions,set] = useState([innerWidth,innerHeight])
  useLayoutEffect(()=>{
    const resize=()=>set([innerWidth,innerHeight])
    addEventListener('resize',resize)
    return ()=>removeEventListener('resize',resize)
  },[])
  return <div className="sky"><Bitmap w={Math.ceil(dimensions[0]/3)} h={Math.ceil(dimensions[1]/3)} draw={backdrop}/></div>
})
