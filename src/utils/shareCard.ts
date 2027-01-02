import { splitLabel } from '../data/audience';
import { CREATOR } from '../config/creator';
import type { MatchAnalysisResult, PokemonSpecies } from '../types/poketing';

export type CardFormat = 'story' | 'feed';

async function loadArt(species: PokemonSpecies) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(species.artworkUrl, {mode:'cors',signal:controller.signal});
    if (!res.ok) throw Error(String(res.status));
    const url = URL.createObjectURL(await res.blob());
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  } finally {
    clearTimeout(timer);
  }
}

const ink='#F1EFF7', muted='#bbb6cc', pink='#FF5C8A', mint='#7CE0B8';
const bg='#121118', face='#1D1B26', title='#4C3F91', hi='#514c65', lo='#0b0910';

export async function resultPng(result: MatchAnalysisResult, format: CardFormat) {
  const {species,syncRate} = result.topMatch;
  const dex = String(species.id).padStart(3,'0');
  const party = [species, ...result.compatiblePokemon];
  const [images] = await Promise.all([
    Promise.allSettled(party.map(loadArt)),
    document.fonts.load('12px Galmuri11','포켓몬 ABC').catch(()=>[]),
    document.fonts.load('bold 24px Galmuri11','포켓몬 91%').catch(()=>[]),
  ]);
  const canvas = document.createElement('canvas');
  const story = format === 'story';
  canvas.width = 1080;
  canvas.height = story ? 1920 : 1350;
  const c = canvas.getContext('2d')!;
  c.scale(3,3);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';

  function rect(x:number,y:number,w:number,h:number,color:string) {
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  }
  function text(value:string,x:number,y:number,size:number,color=ink,max=328,
                align:CanvasTextAlign='left',bold=false) {
    c.fillStyle=color;
    c.textAlign=align;
    c.font=(bold?'bold ':'')+size+'px Galmuri11,monospace';
    c.fillText(value,x,y,max);
  }
  function bevel(x:number,y:number,w:number,h:number,fill:string,inset=true) {
    rect(x,y,w,h,inset?hi:lo);
    rect(x,y,w-2,h-2,inset?lo:hi);
    rect(x+2,y+2,w-4,h-4,fill);
  }
  function art(index:number,x:number,y:number,side:number) {
    const item=images[index];
    if(item.status==='fulfilled') {
      const img=item.value;
      const scale=side/Math.max(img.naturalWidth,img.naturalHeight);
      const w=img.naturalWidth*scale, h=img.naturalHeight*scale;
      c.drawImage(img,x+(side-w)/2,y+(side-h)/2,w,h);
    } else {
      text('No.'+party[index].id,x+side/2,y+side/2+4,index?9:16,hi,side,'center');
    }
  }

  rect(0,0,360,640,bg);
  for(let y=4;y<640;y+=8) for(let x=4;x<360;x+=8) rect(x,y,1,1,'#302d40');
  // Story content spans y=249..1671 physical pixels. No text or artwork in the UI bands.
  if(story) c.translate(0,79);
  const extra=story?32:0;
  bevel(6,4,348,442+extra,face,false);
  rect(12,10,336,25,title);
  text('RESULT_NO'+dex+'.DAT',20,27,12,ink,240,'left',true);
  text('_  □  ×',340,27,12,ink,64,'right');
  bevel(16,42,328,138+extra,'#DCE2D8');
  for(let y=48;y<178+extra;y+=8) for(let x=22;x<342;x+=8) rect(x,y,1,1,'#bdc6bb');
  for(const x of [28,332]) for(const y of [54,168+extra]) {
    rect(x-3,y,7,1,hi); rect(x,y-3,1,7,hi);
  }
  art(0,116-extra/2,47,128+extra);
  c.translate(0,extra);
  text('No.'+dex,16,196,11,muted);
  text(species.koName,16,218,21,ink,210,'left',true);
  text('일치율',344,195,10,muted,60,'right');
  text(syncRate+'%',344,224,28,pink,102,'right',true);
  text(result.impressionSummary.summaryBadge,16,234,11,mint,220);
  result.radarAxes.slice(0,3).forEach(({label,score},i)=>{
    const y=242+i*15;
    text(label,16,y+9,10,ink,70);
    for(let j=0;j<24;j++) rect(92+j*9,y,7,9,j<Math.round(score*.24)?ink:hi);
    text(String(score),344,y+9,10,ink,28,'right');
  });

  bevel(16,286,328,39,bg);
  const line=species.tagline;
  c.font='11px Galmuri11,monospace';
  if(c.measureText(line).width<=310) text(line,25,310,11,ink,310);
  else {
    const mid=Math.floor(line.length/2);
    const spaces=Array.from(line.matchAll(/ /g),m=>m.index);
    const cut=spaces.sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid))[0]??mid;
    text(line.slice(0,cut),25,302,11,ink,310);
    text(line.slice(cut).trim(),25,317,11,ink,310);
  }
  text('잘 맞는 포켓몬',16,341,11,ink,220,'left',true);
  if (result.physique.gender !== 'other') text(splitLabel,344,341,10,mint,112,'right');
  result.compatiblePokemon.forEach((p,i)=>{
    const x=16+i*66;
    bevel(x,348,62,49,'#DCE2D8');
    art(i+1,x+10,351,42);
    text(p.koName,x+31,411,10,ink,62,'center');
  });
  rect(16,419,328,1,hi);
  text('POKETING',16,436,10,muted,94);
  text('MADE BY @'+CREATOR.instagramHandle,344,436,11,ink,224,'right');
  return {src:canvas.toDataURL('image/png'),missing:images.some(item=>item.status==='rejected')};
}
