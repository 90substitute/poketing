import { Heart, LogOut, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AnalyzeView } from './components/AnalyzeView';
import { AuthModal } from './components/AuthModal';
import { DebugPanel } from './components/DebugPanel';
import { DesignMockupLab } from './components/DesignMockupLab';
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
import { isDebugEnabledInUrl, isMockupsEnabledInUrl } from './utils/debugParam';

type AppView = 'landing' | 'analyze' | 'result' | 'onboarding' | 'matching';

export function App() {
  const [mockupsEnabled, setMockupsEnabled] = useState<boolean>(() => isMockupsEnabledInUrl());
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

  // Re-evaluate ?debug=1 and ?mockups=1 on hashchange / popstate (supports both search and hash query)
  useEffect(() => {
    const syncUrlFlags = () => {
      setDebugEnabled(isDebugEnabledInUrl());
      setMockupsEnabled(isMockupsEnabledInUrl());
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
    const saved = await upsertMyProfile({
      userId: session.userId,
      analysis,
      existingProfile: myProfile,
      form,
    });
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
    setSession(null);
    setMyProfile(null);
    setMyContact(null);
    setView('landing');
  };

  if (mockupsEnabled) {
    return <DesignMockupLab />;
  }

  return (
    <div className="min-h-dvh pb-6">
      <div className="poketing-shell flex flex-col">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#EAE4D9] bg-[#FAF8F4]/92 px-5 py-3.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="flex cursor-pointer items-center gap-2 text-left"
          >
            <img src="./favicon.svg" alt="" className="h-7 w-7" />
            <span className="font-display text-[17px] font-extrabold tracking-tight text-[#1A1D24]">
              포켓팅
            </span>
            <span className="font-display text-[11px] font-bold tracking-wider text-[#E5483F]">
              POKETING
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            {view !== 'analyze' && (
              <button
                type="button"
                onClick={() => setView('analyze')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-bold transition-colors ${
                  view === 'result'
                    ? 'bg-[#FDF0EE] text-[#E5483F]'
                    : 'bg-[#F0ECE3] text-[#58606E] hover:text-[#1A1D24]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                분석
              </button>
            )}

            {session && myProfile && (
              <button
                type="button"
                onClick={() => setView('matching')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-bold transition-colors ${
                  view === 'matching'
                    ? 'bg-[#E5483F] text-white'
                    : 'bg-[#F0ECE3] text-[#58606E] hover:text-[#1A1D24]'
                }`}
              >
                <Heart className="h-3.5 w-3.5" />
                매칭
              </button>
            )}

            {session && (
              <button
                type="button"
                onClick={handleSignOut}
                title="로그아웃"
                aria-label="로그아웃"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F0ECE3] text-[#58606E] transition-colors hover:bg-[#E5DFD2] hover:text-[#1A1D24]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </header>

        {/* State-Based View Switcher (No BrowserRouter -> zero GitHub Pages 404 on refresh) */}
        <main className="flex-1">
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
