import { artworkFit } from '../utils/artworkFit';
import {useEffect,useRef,type ReactNode} from 'react';
import type {PokemonSpecies} from '../types/poketing';
export function Artwork({species,size=192,thumbnail=false}:{species:PokemonSpecies;size?:number;thumbnail?:boolean}) {
  const {left,top,scale}=artworkFit(species.id,thumbnail);
  return <div className="pk-art-slot" style={thumbnail ? undefined : {width:size}}>
    <img src={species.artworkUrl} alt={species.koName} draggable={false}
      style={{left:left*100+'%', top:top*100+'%', width:scale*100+'%', height:scale*100+'%'}}/>
  </div>;
}

export function Meter({value}: {value: number}) {
  return <span className="pk-meter" aria-hidden="true">
    {Array.from({length:24},(_,i)=><i key={i} data-lit={i<Math.round(value*.24)}/>)}
  </span>;
}


export function LCD({species,size=192}:{species:PokemonSpecies;size?:number}){
 return <div className="pk-lcd"><span>+<br/>+</span><Artwork species={species} size={size}/><span>+<br/>+</span></div>
}
export function Window({title,children,back}:{title:string;children:ReactNode;back?:()=>void}){
 return <article className="pk-window"><header>
 <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" shapeRendering="crispEdges">
 <path fill="currentColor" d="M1 3h5v2h4V3h5v6h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1z"/></svg>
 {title}<span aria-hidden="true">_　□</span>{back&&<button aria-label="닫기" onClick={back}>×</button>}</header>
 <section>{children}</section></article>
}
export function Modal({title,children,close}:{title:string;children:ReactNode;close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=ref.current!;d.showModal();return ()=>d.close()},[]);
 return <dialog ref={ref} aria-label={title} onCancel={close}><Window title={title} back={close}>{children}</Window></dialog>
}
