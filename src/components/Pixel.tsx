import {useEffect,useState,useRef,type ReactNode} from 'react';
import type {PokemonSpecies} from '../types/poketing';
type ImageMode='pixel'|'framed';
import {pixelSpriteCache,pixelateArtworkTo64} from '../utils/pixelate';
function PokemonPixelSprite({
  species,
  mode,
  size = 152,
  altPrefix = '',
}: {
  species: PokemonSpecies;
  mode: ImageMode;
  size?: number;
  altPrefix?: string;
}) {
  const [loadedMap, setLoadedMap] = useState<Record<string, string>>({});
  const cachedOrLoaded =
    pixelSpriteCache.get(species.artworkUrl) ?? loadedMap[species.artworkUrl] ?? null;

  useEffect(() => {
    if (mode !== 'pixel') return;
    if (pixelSpriteCache.has(species.artworkUrl)) return;
    let active = true;
    void pixelateArtworkTo64(species.artworkUrl)
      .then((resUrl) => {
        if (active) {
          setLoadedMap((prev) => ({ ...prev, [species.artworkUrl]: resUrl }));
        }
      })
      .catch(() => {
        if (active) {
          setLoadedMap((prev) => ({ ...prev, [species.artworkUrl]: species.artworkUrl }));
        }
      });
    return () => {
      active = false;
    };
  }, [species.artworkUrl, mode]);

  const src = mode === 'pixel' ? (cachedOrLoaded ?? species.artworkUrl) : species.artworkUrl;

  return (
    <img
      src={src}
      alt={`${altPrefix}${species.koName}`}
      width={size}
      height={size}
      className={`block object-contain select-none ${mode === 'pixel' ? 'pixelated-img' : ''}`}
      style={{ width: size, height: size }}
    />
  );
}


export function Meter({value}: {value: number}) {
  return <span className="pk-meter" aria-hidden="true">
    {Array.from({length:24},(_,i)=><i key={i} data-lit={i<Math.round(value*.24)}/>)}
  </span>;
}


export function LCD({species,size=192}:{species:PokemonSpecies;size?:number}){
 return <div className="pk-lcd"><span>+<br/>+</span><PokemonPixelSprite species={species} size={size} mode="pixel"/><span>+<br/>+</span></div>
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
