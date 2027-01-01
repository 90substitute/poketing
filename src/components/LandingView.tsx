import {ROSTER} from '../data/roster';
import {CreatorPromoBar} from './CreatorPromoBar';
import {LCD,Window} from './Pixel';
interface LandingViewProps {
  isDemoMode: boolean;
  isSignedIn: boolean;
  hasProfile: boolean;
  onStartTest: () => void;
  onOpenDating: () => void;
}


export function LandingView({onStartTest,onOpenDating,isSignedIn,hasProfile}:LandingViewProps){
 return <div className="pk-view-stack"><Window title="POKETING.EXE">
 <div className="splash"><LCD species={ROSTER.species[448]}/><h1>POKETING</h1></div>
 <div><h2>첫인상은 포켓몬으로.</h2><p>사진 대신 닮은 포켓몬으로 만나는 소개팅.</p></div>
 <div className="pk-row"><button className="pk-action" onClick={onStartTest}>▶ 시작하기</button>
 <button onClick={onOpenDating}>{hasProfile?'매칭 보기':isSignedIn?'참여하기':'로그인'}</button></div>
 <small><b>■</b> 사진은 이 기기에서만 분석하고 저장하지 않아요.</small>
 </Window>
 <CreatorPromoBar variant="taskbar"/></div>
}