import {useEffect,useState,useRef} from 'react';
import {fetchRecommendedMatches,fetchMutualMatches,sendLike,moderate,visibility,withdraw} from '../services/dating';
import {ROSTER} from '../data/roster';
import {formatBucketShortLabel} from '../engine/physiqueGate';
import type {DatingProfile,RecommendedMatch,MutualMatch} from '../types/poketing';
import {Window,Modal,LCD,Meter} from './Pixel';

export function MatchingView({myProfile,userId,onEditProfile,onRetestPokemon,onVisibility,onDeleted}:{
 myProfile:DatingProfile;userId:string;onEditProfile:()=>void;onRetestPokemon:()=>void;onVisibility:(active:boolean)=>void;onDeleted:()=>void;
}){
 const [cards,set]=useState<RecommendedMatch[]>([]);
 const [pairs,mutual]=useState<MutualMatch[]>([]);
 const [selected,select]=useState('');
 const [note,status]=useState('');
 const [busy,wait]=useState(false);
 const epoch=useRef(0);
 const active=myProfile.is_active!==false;
 const pair=pairs.find(p=>p.profile.id===selected);
 const card=cards[0];
 async function reload(){
   const key=++epoch.current;
   const [a,b]=await Promise.all([fetchRecommendedMatches(),fetchMutualMatches()]);
   if(key===epoch.current){set(a);mutual(b)}
 }
 useEffect(()=>{
   function sync(){
     if(document.hidden){epoch.current++;mutual([]);return}
     reload().catch(()=>{mutual([]);status('목록을 다시 불러와 주세요.')});
   }
   sync();
   document.addEventListener('visibilitychange',sync);
   const timer=setInterval(sync,15000);
   return ()=>{epoch.current++;clearInterval(timer);document.removeEventListener('visibilitychange',sync)};
 },[]);
 async function run(action:()=>Promise<void>){
   if(busy)return;
   wait(true);status('');
   try{await action()}catch{status('요청을 처리하지 못했어요. 다시 시도해 주세요.')}finally{wait(false)}
 }
 function controls(id:string){
   return <div className="pk-row">
    <button disabled={busy} onClick={()=>{
     const why=prompt('신고 사유 (300자 이내)')?.trim();
     if(why)void run(async()=>{await moderate(userId,id,why.slice(0,300));status('신고를 접수했어요.')})
    }}>신고</button>
    <button disabled={busy} onClick={()=>confirm('이 상대를 차단할까요?')&&run(async()=>{
      await moderate(userId,id);select('');mutual([]);set([]);await reload();
    })}>차단</button></div>
 }
 return <Window title={card?'USER_'+card.profile.id.slice(-4)+'.PKT':'MATCH.PKT'}>
 {active&&card?<><LCD species={ROSTER.species[card.profile.pokemon_id]}/>
 <div><div className="pk-name"><h2>{card.profile.nickname} · {card.profile.age}</h2><strong>{card.match_score}%</strong></div>
 <Meter value={card.match_score}/><small>{card.profile.region} · {formatBucketShortLabel(card.profile.physique_bucket)} · {card.profile.pokemon_name}</small>
 <p>{card.profile.bio}</p></div>
 <div><div className="pk-row"><button disabled={busy} className="pk-action" onClick={()=>run(async()=>{
   const id=card.profile.id;
   const {isMutual}=await sendLike(userId,id);await reload();
   if(isMutual)select(id);else status('하트를 보냈어요.');
 })}>♥ 하트</button>
 <button disabled={busy} onClick={()=>set([...cards.slice(1),card])}>▶ 패스</button></div>
 {controls(card.profile.id)}</div></>:<p>{active?'추천을 기다리는 중입니다.':'현재 매칭을 쉬고 있어요.'}</p>}
 <div>
 <small role="status">{note}</small>
 {active&&pairs.map(p=><button key={p.profile.id} onClick={()=>run(async()=>{await reload();select(p.profile.id)})}>♥ {p.profile.nickname}</button>)}
 <details><summary>내 프로필 · 설정</summary>
 <div className="pk-row"><button onClick={onEditProfile}>프로필 수정</button><button onClick={onRetestPokemon}>다시 분석</button>
 <button disabled={busy} onClick={()=>run(async()=>{await visibility(userId,!active);onVisibility(!active);mutual([]);await reload()})}>매칭 노출 {active?'끄기':'켜기'}</button>
 <button disabled={busy} onClick={()=>confirm('계정과 프로필, 인스타 ID, 하트를 즉시 삭제합니다. 탈퇴할까요?')&&run(async()=>{await withdraw();onDeleted()})}>즉시 탈퇴</button></div>
 </details></div>
 {active&&pair&&<Modal title="MATCH_CONFIRMED.MSG" close={()=>select('')}>
 <LCD species={ROSTER.species[pair.profile.pokemon_id]} size={128}/>
 <h2>{pair.profile.nickname} ♥ {pair.contact_value}</h2>
 <div className="pk-row"><button onClick={()=>run(async()=>{
 const current=(await fetchMutualMatches()).find(p=>p.profile.id===selected);
 if(!current){mutual([]);return}
 await navigator.clipboard.writeText(current.contact_value);status('복사 완료')
 })}>ID 복사</button>
 <a target="_blank" rel="noopener noreferrer" href={'https://instagram.com/'+pair.contact_value.slice(1)}>인스타 열기</a></div>
 {controls(selected)}{note}</Modal>}
 </Window>
}