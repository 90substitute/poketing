import {useState} from 'react';
import {resultPng} from '../utils/shareCard';
import type {MatchAnalysisResult} from '../types/poketing';
import {CreatorPromoBar} from './CreatorPromoBar';
import {Window,Modal,Meter,LCD,Artwork} from './Pixel';

export function ResultView({result,onRetest,onJoinPoketing}:{result:MatchAnalysisResult;onRetest:()=>void;onJoinPoketing:()=>void}){
 const [png,set]=useState('');
 const [error,fail]=useState('');
 const {species,syncRate}=result.topMatch;
 const title='RESULT_NO'+String(species.id).padStart(3,'0');
 async function share(){
   try{
    const blob=await (await fetch(png)).blob();
    const files=[new File([blob],title+'.png',{type:'image/png'})];
    if(!navigator.canShare?.({files}))throw Error();
    await navigator.share({files});
   }catch{fail('공유가 어려우면 이미지를 길게 눌러 저장해 주세요.')}
 }
 return <div className="pk-view-stack"><Window title={title+'.DAT'} back={onRetest}>
 <LCD species={species}/>
 <div className="pk-name"><div><small>No.{species.id} · {result.isDemoVector?'DEMO':'분석 완료'}</small><h2>{species.koName}</h2></div>
 <div><small>일치율</small><strong>{syncRate}%</strong></div></div>
 <div><b>{result.impressionSummary.summaryBadge}</b>
 {result.radarAxes.slice(0,3).map(a=><div key={a.key} className="pk-stat">{a.label}<Meter value={a.score}/>{Math.round(a.score)}</div>)}
 <p>{result.rationaleSentences.join(' ')}</p>
 <details><summary>다른 닮은꼴과 잘 맞는 포켓몬</summary>
 {result.subCharms.map(m=><div className="pk-related" key={m.rank}><Artwork species={m.species} size={56}/><span>{m.species.koName} · {m.syncRate}%</span></div>)}
 {result.compatiblePokemon.map(m=><div className="pk-related" key={m.species.id}><Artwork species={m.species} size={56}/><span>{m.species.koName} · {m.reason}</span></div>)}</details></div>
 <div className="pk-row"><button onClick={()=>{fail('');resultPng(result).then(set).catch(()=>fail('이미지 로딩을 확인해 주세요.'))}}>이미지 저장</button>
 <button className="pk-action" onClick={onJoinPoketing}>포켓팅 참여</button></div>
 {!png&&error}
 {png&&<Modal title={title+'.PNG'} close={()=>{set('');fail('')}}>
 <img src={png} alt="결과 카드"/><small>{error||'이미지를 길게 눌러 저장'}</small>
 <div className="pk-row"><a download={title+'.png'} href={png}>PNG 다운로드</a><button onClick={share}>공유</button></div></Modal>}
 </Window>
 <CreatorPromoBar variant="result"/></div>
}