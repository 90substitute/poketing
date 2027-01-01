import { resolvePhysiqueGate } from './engine/physiqueGate';
import { matchPokemonInBucket } from './engine/matcher';
import { useCallback, useEffect, useState } from 'react';
import { AnalyzeView } from './components/AnalyzeView';
import { AuthModal } from './components/AuthModal';
import { CreatorHeaderLogo } from './components/CreatorPromoBar';
import { DebugPanel } from './components/DebugPanel';
import { LandingView } from './components/LandingView';
import { MatchingView } from './components/MatchingView';
import { OnboardingView } from './components/OnboardingView';
import { ResultView } from './components/ResultView';
import {
  demoSignIn,
  demoSignOut,
  fetchMyProfile,
  getDemoSignedIn,
  upsertMyProfile,
} from './services/dating';
import {
  type AuthSessionState,
  isSupabaseConfigured,
  mapSupabaseUser,
  signOutSupabase,
  supabase,
} from './services/supabase';
import type {
  DatingProfile,
  MatchAnalysisResult,
  PrivateContact,
  ProfileRegistrationInput,
} from './types/poketing';
import { isDebugEnabledInUrl } from './utils/debugParam';

type AppView = 'landing' | 'analyze' | 'result' | 'onboarding' | 'matching';

export function App() {
  const [view, setView] = useState<AppView>('landing');
  const [debugEnabled, setDebugEnabled] = useState<boolean>(() => isDebugEnabledInUrl());
  const [analysis, setAnalysis] = useState<MatchAnalysisResult | null>(null);

  const [session, setSession] = useState<AuthSessionState | null>(() => {
    if (!isSupabaseConfigured && getDemoSignedIn()) {
      return { userId: 'demo-me', email: 'demo@poketing.app', isDemo: true };
    }
    return null;
  });
  const [myProfile, setMyProfile] = useState<DatingProfile | null>(null);
  const [myContact, setMyContact] = useState<PrivateContact | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [postAuthTarget, setPostAuthTarget] = useState<'onboarding' | 'matching'>('matching');

  useEffect(() => {
    const syncUrlFlags = () => {
      setDebugEnabled(isDebugEnabledInUrl());
    };
    window.addEventListener('hashchange', syncUrlFlags);
    window.addEventListener('popstate', syncUrlFlags);
    return () => {
      window.removeEventListener('hashchange', syncUrlFlags);
      window.removeEventListener('popstate', syncUrlFlags);
    };
  }, []);

  const loadUserProfile = useCallback(async (userId: string) => {
    try {
      const { profile, contact } = await fetchMyProfile(userId);
      setMyProfile(profile);
      setMyContact(contact);
      return profile;
    } catch {
      return null;
    }
  }, []);

  // Initialize Auth state (Supabase or Demo fallback)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      if (getDemoSignedIn()) {
        void fetchMyProfile('demo-me').then(({ profile, contact }) => {
          setMyProfile(profile);
          setMyContact(contact);
        });
      }
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const mapped = mapSupabaseUser(data.session?.user ?? null);
      setSession(mapped);
      if (mapped) {
        void loadUserProfile(mapped.userId);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      const mapped = mapSupabaseUser(nextSession?.user ?? null);
      setSession(mapped);
      if (mapped) {
        setAuthModalOpen(false);
        void loadUserProfile(mapped.userId).then((loadedProfile) => {
          if (loadedProfile && postAuthTarget === 'matching') {
            setView('matching');
          } else if (analysis) {
            setView('onboarding');
          }
        });
      } else {
        setMyProfile(null);
        setMyContact(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [analysis, loadUserProfile, postAuthTarget]);

  const handleOpenDatingFromLanding = async () => {
    if (session) {
      const profile = myProfile ?? (await loadUserProfile(session.userId));
      if (profile) {
        setView('matching');
      } else if (analysis) {
        setView('onboarding');
      } else {
        setView('analyze');
      }
      return;
    }
    setPostAuthTarget('matching');
    setAuthModalOpen(true);
  };

  const handleJoinPoketingFromResult = () => {
    if (session) {
      setView('onboarding');
      return;
    }
    setPostAuthTarget('onboarding');
    setAuthModalOpen(true);
  };

  const handleDemoLogin = async () => {
    const demoUser = demoSignIn();
    setSession(demoUser);
    setAuthModalOpen(false);
    const existing = await loadUserProfile(demoUser.userId);
    if (postAuthTarget === 'onboarding' && analysis) {
      setView('onboarding');
    } else if (existing) {
      setView('matching');
    } else if (analysis) {
      setView('onboarding');
    } else {
      setView('analyze');
    }
  };

  const handleSaveProfile = async (form: ProfileRegistrationInput) => {
    if (!session || (!analysis && !myProfile)) return;
    const updated = analysis && analysis.physique.heightCm !== form.height_cm
      ? matchPokemonInBucket({
          physique: resolvePhysiqueGate({gender: form.gender, heightCm: form.height_cm, silhouette: analysis.physique.silhouette}),
          rawFeatures: analysis.rawFeatures, photoCount: analysis.photoCount,
          qualityReports: analysis.qualityReports, isDemoVector: analysis.isDemoVector,
        })
      : analysis;
    const saved = await upsertMyProfile({
      userId: session.userId,
      analysis: updated,
      existingProfile: myProfile,
      form,
    });
    setAnalysis(updated);
    setMyProfile(saved.profile);
    setMyContact(saved.contact);
    setView('matching');
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured) {
      await signOutSupabase();
    } else {
      demoSignOut();
    }
    setAnalysis(null);
    setSession(null);
    setMyProfile(null);
    setMyContact(null);
    setView('landing');
  };


  return (<div className="pk-os" data-skin="1"><div className="pk-frame">
    <div className="system">
      <div className="pk-system-brand">
        <CreatorHeaderLogo />
        <button className="pk-home-btn" onClick={()=>setView('landing')}>♥ POKETING</button>
      </div>
      <div className="pk-system-meta">
        <small>{isSupabaseConfigured?'ONLINE':'DEMO'} <b>■</b></small>
        {session&&<button onClick={handleSignOut}>로그아웃</button>}
      </div>
    </div>
        <main >
          {view === 'landing' && (
            <LandingView
              isDemoMode={!isSupabaseConfigured}
              isSignedIn={Boolean(session)}
              hasProfile={Boolean(myProfile)}
              onStartTest={() => setView('analyze')}
              onOpenDating={handleOpenDatingFromLanding}
            />
          )}

          {view === 'analyze' && (
            <AnalyzeView
              onBack={() => setView('landing')}
              onComplete={(result) => {
                setAnalysis(result);
                setView('result');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {view === 'result' && analysis && (
            <ResultView
              result={analysis}
              onRetest={() => setView('analyze')}
              onJoinPoketing={handleJoinPoketingFromResult}
            />
          )}

          {view === 'onboarding' && (analysis || myProfile) && (
            <OnboardingView
              analysis={analysis}
              existingProfile={myProfile}
              existingContact={myContact}
              onBack={() => setView(analysis ? 'result' : 'matching')}
              onSubmit={handleSaveProfile}
            />
          )}

          {view === 'matching' && session && myProfile && (
            <MatchingView
              myProfile={myProfile}
              onVisibility={v=>setMyProfile({...myProfile,is_active:v})}
              onDeleted={()=>{setSession(null);setMyContact(null);setMyProfile(null);setAnalysis(null);setView('landing')}}
              userId={session.userId}
              onEditProfile={() => setView('onboarding')}
              onRetestPokemon={() => setView('analyze')}
            />
          )}
        </main>
      </div>

      {/* Developer Calibration & Roster Audit Panel (?debug=1) */}
      {debugEnabled && <DebugPanel analysis={analysis} />}

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onDemoLogin={handleDemoLogin}
      />
    </div>
  );
}

export default App;
