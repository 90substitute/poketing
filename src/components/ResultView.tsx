import { audienceById, cardBorder } from '../data/audience';
import { useState } from 'react';
import type { MatchAnalysisResult, PokemonSpecies } from '../types/poketing';
import { resultPng, type CardFormat } from '../utils/shareCard';
import { shareUrl } from '../utils/shareLink';
import { CreatorPromoBar, Instagram, Arrow } from './CreatorPromoBar';
import { Window, Modal, Meter, LCD, Artwork } from './Pixel';

function shareablePng(src:string, name:string) {
  if (!navigator.canShare || !navigator.share) return null;
  try {
    const bytes=Uint8Array.from(atob(src.split(',')[1]), c=>c.charCodeAt(0));
    const png=new File([bytes],name,{type:'image/png'});
    return navigator.canShare({files:[png]}) ? png : null;
  } catch {
    return null;
  }
}

interface Props {
  card: {species:PokemonSpecies; syncRate:number; compatible:PokemonSpecies[]};
  result?: MatchAnalysisResult;
  restart:()=>void;
}

export function ResultView({card, result, restart}:Props) {
  const {species,syncRate,compatible}=card;
  const dex=String(species.id).padStart(3,'0');
  const title='RESULT_NO'+dex;
  const [file,setFile]=useState<{src:string;name:string;png:File|null;missing:boolean}|null>(null);
  const [busy,setBusy]=useState<CardFormat|null>(null);
  const [note,setNote]=useState('');
  const [link,setLink]=useState('');

  async function save(format: CardFormat) {
    if (!result || busy) return;
    setNote('');
    setBusy(format);
    try {
      const image=await resultPng(result,format);
      const name=title+'_'+format+'.png';
      setFile({...image,name,png:shareablePng(image.src,name)});
    } catch {
      setNote('이미지를 만들지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(null);
    }
  }

  async function copy() {
    if (!result) return;
    const url=shareUrl(result);
    try {
      await navigator.clipboard.writeText(url);
      setNote('링크를 복사했어요.');
    } catch {
      setLink(url);
    }
  }

  async function share() {
    if (!file?.png) return;
    try {
      await navigator.share({files:[file.png]});
    } catch (err) {
      if (!(err instanceof Error && err.name==='AbortError')) setNote('이 브라우저에서는 이미지를 길게 눌러 저장해 주세요.');
    }
  }

  return <div className="stack result">
    <Window title={title+'.DAT'} back={restart}>
      <LCD species={species} size={156}/>
      <div>
        <div className="pk-name">
          <div><small>No.{dex}</small><h2>{species.koName}</h2></div>
          <div><small>일치율</small><strong>{syncRate}%</strong></div>
        </div>
        {result && <>
          <b className="impression">{result.impressionSummary.summaryBadge}</b>
          {result.radarAxes.slice(0,3).map(a=><div key={a.key} className="pk-stat">
            {a.label}<Meter value={a.score}/>{a.score}
          </div>)}
        </>}
        <p className="dex-entry">{species.tagline}</p>
      </div>
      <div className="companions">
        <h3>잘 맞는 포켓몬</h3>
        <ul>{compatible.map(p=><li key={p.id} style={{borderColor:cardBorder(p.id)}}
          aria-label={p.koName+' '+({male:'남성',female:'여성',shared:'공통'}[audienceById[p.id]])}>
          <Artwork species={p} size={56}/><span>{p.koName}</span>
        </li>)}</ul>
      </div>
      {result ? <div>
        <div className="commands">
          <button className="pk-action" disabled={!!busy} onClick={()=>save('story')}>스토리 저장 (9:16)</button>
          <button disabled={!!busy} onClick={()=>save('feed')}>피드 저장 (4:5)</button>
          <button onClick={copy}>링크 복사</button>
          <button onClick={restart}>다시하기</button>
        </div>
        <small className="share-hint" role="status">{busy?'카드 만드는 중…':note||'링크에 결과·상성·체격 코드가 포함돼요.'}</small>
      </div> : <button className="pk-action" onClick={restart}>나도 해보기</button>}
    </Window>
    <CreatorPromoBar/>
    {link && <Modal title="SHARE.URL" close={()=>setLink('')}>
      <label>주소를 길게 눌러 복사해 주세요.
        <input readOnly value={link} onFocus={e=>e.target.select()} onClick={e=>e.currentTarget.select()}/>
      </label>
    </Modal>}
    {file && <Modal title={file.name} close={()=>{setFile(null);setNote('')}}>
      <img className="export-image" src={file.src} alt="결과 카드"/>
      <small>이미지를 길게 눌러 저장<span className="desktop-tip"> · PC는 우클릭</span></small>
      {note && <small role="status">{note}</small>}
      {file.missing && <small>불러오지 못한 그림은 도감 번호로 표시했어요.</small>}
      <div className="pk-row">
        <a className="raised open-instagram" href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">
          <Instagram/>인스타 열기<Arrow/>
        </a>
        {file.png && <button onClick={share}>이미지 공유</button>}
      </div>
    </Modal>}
  </div>;
}
