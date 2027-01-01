import { ROSTER } from '../data/roster';
import { LCD, Window } from './Pixel';
import { Arrow, CreatorPromoBar } from './CreatorPromoBar';

export function LandingView({start}:{start:()=>void}){
  return <div className="stack landing">
    <Window title="POKETING.EXE">
      <div className="splash">
        <LCD species={ROSTER.species[448]}/>
        <h1>POKETING</h1>
      </div>
      <p>사진으로 찾는 내 닮은 포켓몬 &amp; 찰떡 상성</p>
      <button className="pk-action start" onClick={start}><Arrow/>시작하기</button>
      <small><b>■</b> 사진은 이 기기에서만 분석하고 저장하지 않아요.</small>
    </Window>
    <CreatorPromoBar compact/>
    <small className="rights">비공식 팬 프로젝트 · Pokémon 및 캐릭터 권리는 원저작권자에게 있습니다</small>
  </div>;
}
