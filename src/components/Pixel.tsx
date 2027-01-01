import {useEffect,useState,useRef,type ReactNode} from 'react';
import type {PokemonSpecies} from '../types/poketing';
type ImageMode='pixel'|'framed';
const pixelSpriteCache = new Map<string, string>();
const pixelSpriteInFlight = new Map<string, Promise<string>>();

export async function pixelateArtworkTo64(url: string): Promise<string> {
  const cached = pixelSpriteCache.get(url);
  if (cached) return cached;

  const existingPromise = pixelSpriteInFlight.get(url);
  if (existingPromise) return existingPromise;

  const job = (async () => {
    const res = await fetch(url, { mode: 'cors', cache: 'force-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();

    const SIZE = 64;
    const INNER = 60;
    const PAD = 2;

    let srcWidth = 1;
    let srcHeight = 1;
    let bitmap: ImageBitmap | null = null;
    let imgEl: HTMLImageElement | null = null;
    let objectUrl: string | null = null;

    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(blob);
      srcWidth = bitmap.width;
      srcHeight = bitmap.height;
    } else {
      objectUrl = URL.createObjectURL(blob);
      imgEl = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => { URL.revokeObjectURL(img.src); reject(new Error('Image decode failed')); };
        img.src = objectUrl!;
      });
      srcWidth = imgEl.naturalWidth || imgEl.width;
      srcHeight = imgEl.naturalHeight || imgEl.height;
    }

    const scale = Math.min(INNER / Math.max(1, srcWidth), INNER / Math.max(1, srcHeight));
    const dw = Math.max(1, Math.round(srcWidth * scale));
    const dh = Math.max(1, Math.round(srcHeight * scale));
    const dx = PAD + Math.floor((INNER - dw) / 2);
    const dy = PAD + Math.floor((INNER - dh) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    try {
      if (!ctx) return url;
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';

      if (bitmap) {
        ctx.drawImage(bitmap, dx, dy, dw, dh);
      } else if (imgEl) {
        ctx.drawImage(imgEl, dx, dy, dw, dh);
      }

      // Quantize to crisp 15-bit GBA-like palette & hard alpha silhouette
      const imgData = ctx.getImageData(0, 0, SIZE, SIZE);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 115) {
          d[i + 3] = 0;
        } else {
          d[i] = Math.min(255, Math.round(d[i] / 8) * 8);
          d[i + 1] = Math.min(255, Math.round(d[i + 1] / 8) * 8);
          d[i + 2] = Math.min(255, Math.round(d[i + 2] / 8) * 8);
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(imgData, 0, 0);

      const dataUrl = canvas.toDataURL('image/png');
      pixelSpriteCache.set(url, dataUrl);
      return dataUrl;
    } finally {
      bitmap?.close();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      canvas.width = 0;
      canvas.height = 0;
    }
  })();

  pixelSpriteInFlight.set(url, job);
  try {
    return await job;
  } finally {
    pixelSpriteInFlight.delete(url);
  }
}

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
