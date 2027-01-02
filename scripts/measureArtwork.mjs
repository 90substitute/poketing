// Optional maintenance script: npm install --no-save pngjs then node scripts/measureArtwork.mjs.
// Only the center and the safe fit values are retained, never the source images.
import {readFile, writeFile} from 'node:fs/promises';
import {PNG} from 'pngjs';

const roster=JSON.parse(await readFile('src/data/roster.generated.json','utf8'));
const output={};
const list=Object.values(roster.species);
const round=x=>Number(x.toFixed(5));
async function measure(species){
  const url=new URL(species.artworkUrl);
  if(url.origin!=='https://raw.githubusercontent.com'||!url.pathname.startsWith('/PokeAPI/sprites/'))throw Error('Unexpected artwork URL');
  let image;
  for(let i=0;i<4;i++){
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(18000)});
      if(!response.ok)throw Error(String(response.status));
      image=PNG.sync.read(Buffer.from(await response.arrayBuffer()));
      break;
    }catch(error){
      if(i===3)throw Error(species.koName+' '+error);
      await new Promise(resolve=>setTimeout(resolve,500*2**i));
    }
  }
  const {width:w,height:h,data}=image;
  if(w!==h)throw Error('Expected square artwork for '+species.id);
  let m=0,sx=0,sy=0,x0=w,x1=0,y0=h,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(y*w+x);
    if(!data[i+3])continue;
    x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1);
    // Opaque area dominates. A small contrast weight accounts for darker, more prominent details on the LCD.
    const contrast=Math.hypot(data[i]-220,data[i+1]-226,data[i+2]-216)/385;
    const weight=data[i+3]*(.76+.24*contrast);
    sx+=weight*(x+.5);sy+=weight*(y+.5);m+=weight;
  }
  if(!m)throw Error('Empty artwork: '+species.id);
  const cx=sx/m,cy=sy/m;
  const rx=Math.max(cx-x0,x1-cx)/w,ry=Math.max(cy-y0,y1-cy)/h;
  // The large LCD has extra horizontal space, the five miniatures are square.
  const main=Math.min(.685/rx,.473/ry,1.16);
  const mini=Math.min(.47/rx,.47/ry,1.12);
  output[species.id]=[round(cx/w),round(cy/h),round(main),round(mini)];
  const [u,v,s,t]=output[species.id];
  if(Math.max(Math.abs(cx/w-u),Math.abs(cy/h-v))*Math.max(s,t)>.00001 ||
      rx*s>.686 || ry*s>.474 || Math.max(rx,ry)*t>.471)throw Error('Fit failed: '+species.id);
}

let cursor=0;
await Promise.all(Array.from({length:6},async()=>{
  while(cursor<list.length)await measure(list[cursor++]);
}));
if(Object.keys(output).length!==list.length)throw Error('Incomplete artwork measurements');
const entries=Object.entries(output);
const json='{\n'+entries.map(([id,row])=>'  "'+id+'": '+JSON.stringify(row)).join(',\n')+'\n}\n';
await writeFile('src/data/artworkFit.generated.json',json);
console.log('PASS artwork optical centers and safe bounds',entries.length);
