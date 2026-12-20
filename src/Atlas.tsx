import { useRef } from 'react'
import { Bitmap, Heading, Icon } from './Artwork'
import { cartography } from './art'
import { exits } from './engine'
import { rooms, directions, type Room, type State } from './world'

export function Atlas({state,onTravel}:{state:State; onTravel:(to:Room)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const paths=exits(state)
  function go(to:Room) {
    if (dialog.current?.open) dialog.current.close()
    onTravel(to)
  }
  const map=<div className="atlas">
    <Bitmap w={124} h={91} draw={c=>cartography(c,state)}/>
    {(Object.keys(rooms) as Room[]).map(r=>{
      const {x,y,name}=rooms[r]
      const path=paths.find(([,to])=>to===r)
      const title=state.room===r?'Jsi zde – '+name:state.seen.includes(r)?name:'Neznámé místo'
      return <button key={r} title={title} aria-label={path?directions[path[0]]+' – '+title:title}
        disabled={!path} onClick={()=>go(r)} style={{left:x/124*100+'%',top:y/91*100+'%'}}/>
    })}
  </div>
  return <section className="panel map-panel">
    <div className="panel-head"><Icon name="map"/><Heading text="Mapa"/>
      <button title="Zvětšit mapu" onClick={()=>dialog.current?.showModal()}><Icon name="expand"/></button>
    </div>
    {map}
    <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="panel-head"><Heading text="Mapa"/><button title="Zavřít" onClick={()=>dialog.current?.close()}><Icon name="close"/></button></div>
      {map}
      <div className="target-tray">{paths.map(([d,r])=><button key={d} className="target-pill" onClick={()=>go(r)}>{directions[d]} · {rooms[r].name}</button>)}</div>
    </dialog>
  </section>
}
