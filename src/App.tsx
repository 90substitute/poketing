import { lazy, Suspense, useEffect, useState } from 'react';
import { CreatorHeaderLogo } from './components/CreatorPromoBar';
import { LandingView } from './components/LandingView';
import { AnalyzeView } from './components/AnalyzeView';
import { ResultView } from './components/ResultView';
import type { MatchAnalysisResult } from './types/poketing';
import { isDebugEnabledInUrl } from './utils/debugParam';
import { parsePreview } from './utils/shareLink';

const DebugPanel = lazy(async () => ({default:(await import('./components/DebugPanel')).DebugPanel}));

export function App() {
  const [result, setResult] = useState<MatchAnalysisResult | null>(null);
  const [input, setInput] = useState(false);
  const [preview, setPreview] = useState(() => parsePreview(location.hash));
  const [debug, setDebug] = useState(isDebugEnabledInUrl);

  useEffect(() => {
    const route = () => {
      setDebug(isDebugEnabledInUrl());
      setPreview(parsePreview(location.hash));
      setInput(false);
      setResult(null);
    };
    window.addEventListener('hashchange',route);
    window.addEventListener('popstate',route);
    return () => {
      window.removeEventListener('hashchange',route);
      window.removeEventListener('popstate',route);
    };
  }, []);

  useEffect(() => { window.scrollTo(0,0); }, [input, preview, result]);

  function restart(analyze: boolean) {
    if (location.hash) history.replaceState(null, '', location.pathname + (debug?'?debug=1':''));
    setPreview(null);
    setResult(null);
    setInput(analyze);
  }

  return <>
    <div className="pk-os">
      <div className="pk-frame">
        <div className="system">
          <button className="brand" onClick={()=>restart(false)} aria-label="POKETING 홈">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
              <path fill="var(--pk-heart)" d="M3 2h3v1h1v1h2V3h1V2h3v1h2v5h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V8H1V3h2z"/>
            </svg>POKETING
          </button>
          <CreatorHeaderLogo/>
        </div>
        <main>
          {preview ? <ResultView key={preview.species.id} card={preview} restart={()=>restart(true)}/> :
           result ? <ResultView card={{species:result.topMatch.species, syncRate:result.topMatch.syncRate,
              compatible:result.compatiblePokemon, split:result.physique.gender!=='other'}} result={result} restart={()=>restart(true)}/> :
           input ? <AnalyzeView onBack={()=>restart(false)} onComplete={setResult}/> :
           <LandingView start={()=>restart(true)}/>}
        </main>
      </div>
    </div>
    {debug && <Suspense fallback={null}><DebugPanel analysis={result}/></Suspense>}
  </>;
}

export default App;
