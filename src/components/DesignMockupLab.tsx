import { useEffect, useRef, useState } from 'react';
import { ROSTER } from '../data/roster';
import type { PokemonSpecies } from '../types/poketing';
import '../styles/y2kDarkTokens.css';

type ImageMode = 'pixel' | 'framed';

const SAMPLE_CONFIGS = [
  {
    slug: 'lucario',
    physiqueLabel: '표준 × 슬림탄탄',
    syncRate: 91,
    stats: [
      { label: '눈매', value: 88 },
      { label: '윤곽', value: 82 },
      { label: '무드', value: 91 },
    ],
    drySummary: '각진 카리스마형 · 샤프 눈매. 말수는 적어도 인상은 확실한 편.',
    matchPersona: {
      nickname: '도현',
      age: 28,
      region: '서울',
      mutualRate: 94,
      bio: '성수동 조용한 카페랑 한강 러닝 좋아함. 첫인상은 차가워도 말 걸면 잘 웃음.',
    },
  },
  {
    slug: 'pikachu',
    physiqueLabel: '아담 × 표준밸런스',
    syncRate: 93,
    stats: [
      { label: '눈매', value: 92 },
      { label: '윤곽', value: 78 },
      { label: '무드', value: 95 },
    ],
    drySummary: '둥근 동안형 · 강아지 눈매. 어색한 첫 자리도 금방 푸는 타입.',
    matchPersona: {
      nickname: '재윤',
      age: 25,
      region: '대전',
      mutualRate: 89,
      bio: '보드게임이랑 방탈출 좋아함. 맛집 지도 저장해 둔 곳만 120개 넘음.',
    },
  },
  {
    slug: 'meowscarada',
    physiqueLabel: '표준 × 슬림탄탄',
    syncRate: 90,
    stats: [
      { label: '눈매', value: 94 },
      { label: '윤곽', value: 86 },
      { label: '무드', value: 88 },
    ],
    drySummary: '샤프 V라인 · 고양이 눈매. 도도해 보여도 친해지면 장난기 많음.',
    matchPersona: {
      nickname: '지우',
      age: 27,
      region: '서울',
      mutualRate: 92,
      bio: '필라테스 끝나고 아아 마시는 루틴. 전시회나 LP바 같이 갈 사람 찾는 중.',
    },
  },
  {
    slug: 'snorlax',
    physiqueLabel: '장신 × 포근듬직',
    syncRate: 89,
    stats: [
      { label: '눈매', value: 76 },
      { label: '윤곽', value: 84 },
      { label: '무드', value: 94 },
    ],
    drySummary: '둥근 포근형 · 반달 눈매. 같이 있으면 이유 없이 마음이 편해짐.',
    matchPersona: {
      nickname: '성민',
      age: 30,
      region: '서울',
      mutualRate: 91,
      bio: '주말 핸드드립 커피랑 낮잠이 행복. 느긋하게 오래 볼 사람 선호.',
    },
  },
] as const;

const pixelSpriteCache = new Map<string, string>();
const pixelSpriteInFlight = new Map<string, Promise<string>>();

async function pixelateArtworkTo64(url: string): Promise<string> {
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


const samples = SAMPLE_CONFIGS.map(config => ({
  ...config,
  species: Object.values(ROSTER.species).find(p => p.slug === config.slug) ?? ROSTER.species[448],
}));
const skins = ['V1. 코발트 OS', 'V2. 미드나잇 퍼플-슬레이트', 'V3. 스틸 모노'];
const pages = ['랜딩', '분석 입력', '결과 카드', '매칭 카드', '성사 팝업'];
const shapes = ['슬림', '표준', '탄탄', '근육', '포근'];

function Choices({label, items, value, change}: {
  label: string; items: string[]; value: number; change: (i: number) => void;
}) {
  return <div className="pk-row" role="group" aria-label={label}>
    {items.map((item,i) => <button key={item} aria-pressed={i===value}
      onClick={()=>change(i)}>{item}</button>)}
  </div>;
}

function Meter({value}: {value: number}) {
  return <span className="pk-meter" aria-hidden="true">
    {Array.from({length:24},(_,i)=><i key={i} data-lit={i<Math.round(value*.24)}/>)}
  </span>;
}

function Contact({close}: {close:()=>void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [kind,setKind] = useState(0);
  const [status,setStatus] = useState('');
  useEffect(()=>{
    const el = dialog.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  async function copy(){
    const input = field.current!;
    try {
      await navigator.clipboard.writeText(input.value);
      setStatus('복사 완료');
    } catch {
      input.focus();
      input.select();
      setStatus('선택한 ID를 직접 복사해 주세요.');
    }
  }
  return <dialog ref={dialog} onCancel={close} className="pk-window" aria-label="매칭 성사">
    <header>MATCH_CONFIRMED.MSG<button aria-label="닫기" onClick={close}>×</button></header>
    <section>
      <h2><em>♥</em> 서로 하트를 보냈어요.</h2>
      <Choices label="연락처" items={['오픈카톡','인스타']} value={kind}
        change={i=>{setKind(i); setStatus('');}}/>
      <div className="pk-row">
        <input ref={field} aria-label="샘플 ID" readOnly value={kind?'@pkt_demo_042':'PKT_DEMO_042'}/>
        <button onClick={copy}>복사</button>
      </div>
      <small role="status">{status || '샘플 ID · 먼저 인사해 볼까요?'}</small>
    </section>
  </dialog>;
}

export function DesignMockupLab(){
  const [skin,setSkin] = useState(0);
  const [page,go] = useState(2);
  const [mode,setMode] = useState(0);
  const [dark,setDark] = useState(0);
  const [index,pick] = useState(0);
  const [sex,setSex] = useState(0);
  const [height,setHeight] = useState('172');
  const [shape,setShape] = useState(2);
  const [levels,setLevels] = useState([64,40]);
  const [photo,setPhoto] = useState('');
  const [note,setNote] = useState('');
  const card = useRef<HTMLElement>(null);
  useEffect(()=>()=>{if(photo) URL.revokeObjectURL(photo);},[photo]);

  const sample = samples[page>=3?index:0];
  const {species,matchPersona:user} = sample;
  const dex = String(species.id).padStart(3,'0');
  const id = String(42+index).padStart(3,'0');
  const tier = +height - (sex ? 0 : 12);
  const bucket = ('h'+(tier<158?0:tier<169?1:2)+'_s'+shape) as keyof typeof ROSTER.buckets;
  const result = page===2;
  const title = ['POKETING.EXE','SCAN_INPUT.SYS','RESULT_NO'+dex+'.DAT','USER_'+id+'.PKT'][Math.min(page,3)];
  function upload(file?:File){
    if(!file) return;
    if(!file.type.startsWith('image/')) { setNote('이미지 파일을 골라 주세요.'); return; }
    setPhoto(URL.createObjectURL(file));
    setNote('');
  }
  async function save(){
    const root = card.current!;
    const style = getComputedStyle(root);
    const color = (name:string)=>style.getPropertyValue('--pk-'+name).trim();
    const canvas = document.createElement('canvas');
    canvas.width=1080;
    canvas.height=1350;
    const ctx = canvas.getContext('2d');
    if(!ctx) return;
    try {
      const img = new Image();
      img.crossOrigin='anonymous';
      img.src=mode?species.artworkUrl:await pixelateArtworkTo64(species.artworkUrl);
      await Promise.all([img.decode(),document.fonts.ready]);
      ctx.scale(3,3);
      function rect(x:number,y:number,w:number,h:number,c:string){
        ctx!.fillStyle=color(c);
        ctx!.fillRect(x,y,w,h);
      }
      function print(t:string,x:number,y:number,size=12,c='ink'){
        ctx!.font=size+'px Galmuri11, monospace';
        ctx!.fillStyle=color(c);
        ctx!.fillText(t,x,y,324);
      }
      rect(0,0,360,450,'face');
      rect(4,4,352,32,'title');
      print(title,16,25);
      print('□ ×',316,25);
      rect(16,48,328,204,'lcd');
      for(let x=20;x<344;x+=8) for(let y=52;y<252;y+=8) rect(x,y,1,1,'dot');
      ctx.imageSmoothingEnabled=!!mode;
      if(dark){
        ctx.filter='drop-shadow(3px 0 0 #c4cbdb88) drop-shadow(-3px 0 0 #c4cbdb88) drop-shadow(0 3px 0 #c4cbdb77) drop-shadow(0 -3px 0 #c4cbdb77)';
      }
      ctx.drawImage(img,84,54,192,192);
      ctx.filter='none';
      print('No.'+dex,16,277,12,'muted');
      print(species.koName,16,307,24);
      print(sample.syncRate+'%',248,305,36,skin===2?'ink':'heart');
      sample.stats.forEach(({label,value},i)=>{
        const y=326+i*22;
        print(label,16,y+10);
        for(let j=0;j<24;j++) rect(56+j*10,y,8,10,j<Math.round(value*.24)?'ink':'hi');
        print(String(value),320,y+10);
      });
      print(sample.drySummary,16,406);
      print('POKETING   /   PROFILE  '+dex,16,435,11,'muted');
      const link=document.createElement('a');
      link.download=title.replace('.DAT','.png');
      link.href=canvas.toDataURL();
      link.click();
      setNote('');
    } catch { setNote('이미지를 저장하지 못했어요.'); }
  }

  const viewport = <div className="pk-lcd">
    <span>+<br/>+</span>
    <PokemonPixelSprite species={species} mode={mode?'framed':'pixel'} size={192}/>
    <span>+<br/>+</span>
  </div>;

  return <main className="pk-os" data-skin={skin} data-dark={dark}>
    <nav aria-label="시안 설정">
      <Choices label="테마" items={skins} value={skin} change={setSkin}/>
      <div className="pk-row">
        <Choices label="이미지" items={['64px 도트화 필터','원본 일러스트']} value={mode} change={setMode}/>
        <Choices label="배경" items={['라이트 LCD 창','다크 그리드 창']} value={dark} change={setDark}/>
      </div>
      <Choices label="화면" items={pages.map((p,i)=>i+1+'. '+p)} value={page}
        change={i=>{go(i); setNote('');}}/>
    </nav>
    <div className="pk-frame">
      {page===0 && <div className="pk-icons">
        <button onClick={()=>go(2)}>
          <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="currentColor" d="M1 2h6v2h8v10H1z"/>
            <path fill="var(--pk-title)" d="M2 6h12v7H2z"/>
          </svg>내 도감
        </button>
      </div>}
      <article className="pk-window" ref={card}>
        <header>{title}<span aria-hidden="true">_　□</span>
          <button aria-label={page?'첫 화면':'분석 입력 열기'} onClick={()=>go(page?0:1)}>{page?'×':'□'}</button>
        </header>
        <section>
          {page===0 && <>
            <div className="pk-logo"><em>♥</em> POKETING</div>
            <p>사진 대신 닮은 포켓몬으로 만나는 소개팅.</p>
            <div className="pk-row">
              <button className="pk-action" onClick={()=>go(1)}>▶ 시작하기</button>
              <button onClick={()=>go(3)}>로그인</button>
            </div>
            <small>■ 사진은 저장하지 않아요.</small>
          </>}
          {page===1 && <>
            <label className="pk-drop" onDragOver={e=>e.preventDefault()}
              onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files[0]);}}>
              <input type="file" accept="image/*" aria-label="사진 선택" onChange={e=>upload(e.target.files?.[0])}/>
              {photo?<img src={photo} alt="선택한 사진" onError={()=>{setPhoto('');setNote('사진을 읽을 수 없어요.');}}/>:'+ 사진을 끌어오거나 눌러서 선택'}
            </label>
            <div>
              <div className="pk-row">
                <Choices label="성별" items={['남성','여성']} value={sex} change={setSex}/>
                <label>키 <input type="number" min={100} max={250} value={height}
                  onChange={e=>setHeight(e.target.value)}/> cm</label>
              </div>
              <div className="pk-row pk-shapes" role="group" aria-label="실루엣">
                {shapes.map((name,i)=><button key={name} aria-pressed={i===shape} onClick={()=>setShape(i)}>
                  <svg width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
                    <path d="M6 0h4v4H6zM5 10h2v6H5zm4 0h2v6H9z"/>
                    <rect x={6-i} y="5" width={4+i*2} height={i===3?4:6}/>
                    <rect x={5-i} y="5" width={6+i*2} height={i===3?4:2}/>
                    <rect x="5" y="8" width="6" height="3"/>
                  </svg>{name}
                </button>)}
              </div>
            </div>
            <div>{levels.map((v,i)=><label className="pk-stat" key={i}>
              {i?'텐션':'온도감'}
              <span><Meter value={v}/><input type="range" value={v}
                onChange={e=>setLevels(levels.map((n,j)=>j===i?+e.target.value:n))}/></span>{v}
            </label>)}</div>
            <div>
              <button className="pk-action" disabled={+height<100||+height>250}
                onClick={()=>{pick(0);go(2);setNote('');}}>▶ 샘플 결과 보기</button>
              <small aria-live="polite">{+height>=100&&+height<=250?
                'BUCKET: '+bucket+' · '+ROSTER.buckets[bucket].length+'종 대기':'키를 확인해 주세요.'}</small>
            </div>
          </>}
          {page>=2 && <>
            {viewport}
            <div className="pk-name">
              <div><small>{result?'No.'+dex:'USER_'+id+' / '+user.region}</small>
                <h2>{result?species.koName:user.nickname+' · '+user.age}</h2></div>
              <div><small>{result?'일치율':'상호 일치율'}</small>
                <strong>{result?sample.syncRate:user.mutualRate}%</strong></div>
            </div>
            <div>
              {result?sample.stats.map(stat=><div key={stat.label} className="pk-stat">
                {stat.label}<Meter value={stat.value}/>{stat.value}
              </div>):<><Meter value={user.mutualRate}/><small>{species.koName} · {sample.physiqueLabel}</small></>}
              <p>{result?sample.drySummary:user.bio}</p>
            </div>
            <div className="pk-row">
              {result?<><button onClick={save}>이미지 저장</button>
                <button className="pk-action" onClick={()=>{pick(0);go(3);setNote('');}}>포켓팅 참여</button></>:
                <><button className="pk-action" onClick={()=>go(4)}>♥ 하트</button>
                <button onClick={()=>pick((index+1)%samples.length)}>▶ 패스</button></>}
            </div>
          </>}
          {note && <small role="status">{note}</small>}
        </section>
      </article>
      {page===4 && <Contact close={()=>go(3)}/>}
      <footer>POKETING OS　/　DEMO <span>0{page+1}　■</span></footer>
    </div>
  </main>;
}
