import { CheckCircle2, Loader2, Lock, Mail, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { isSupabaseConfigured, signInWithGoogle, signInWithMagicLink } from '../services/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDemoLogin: () => void;
}

export function AuthModal({ isOpen, onClose, onDemoLogin }: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await signInWithMagicLink(email.trim());
      setMagicLinkSent(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '매직링크 발송에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google 로그인에 실패했습니다.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-[2px] sm:items-center"
    >
      <div className="animate-fade-up w-full max-w-[420px] rounded-3xl border border-[#E8E2D6] bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <span className="font-mono-num text-[11px] font-bold text-[#E5483F]">
              POKETING SIGN IN
            </span>
            <h2 id="auth-modal-title" className="mt-1 text-[20px] font-extrabold text-[#1A1D24]">
              포켓팅 소개팅 시작하기
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F4F1EA] text-[#58606E] hover:bg-[#EAE4D9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-[13px] leading-relaxed text-[#58606E]">
          얼굴 사진은 저장되지 않으며, 닮은 포켓몬 결과와 이상형 조건만으로 안전하게 매칭합니다.
        </p>

        {!isSupabaseConfigured ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl border border-[#EAE4D9] bg-[#FAF8F4] p-3.5 text-[12.5px] leading-relaxed text-[#58606E]">
              <div className="flex items-center gap-1.5 font-bold text-[#1A1D24]">
                <Lock className="h-4 w-4 text-[#1E8759]" />
                로컬 데모 모드 활성화됨
              </div>
              <p className="mt-1">
                Supabase 환경변수가 설정되지 않아 로컬 목업 프로필(16명)과 즉시 상호
                매칭·연락처 해제 UX를 체험할 수 있습니다.
              </p>
            </div>

            <button
              id="btn-demo-signin"
              type="button"
              onClick={onDemoLogin}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E5483F] px-4 py-3.5 text-[14.5px] font-bold text-white transition-colors hover:bg-[#CE3B32]"
            >
              <Sparkles className="h-4.5 w-4.5" />
              데모 계정으로 바로 시작하기
            </button>
          </div>
        ) : magicLinkSent ? (
          <div className="mt-4 rounded-2xl border border-[#CBE7D8] bg-[#EAF6F0] p-4 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#1E8759]" />
            <p className="mt-2 text-[14.5px] font-bold text-[#176944]">
              로그인 링크를 발송했어요!
            </p>
            <p className="mt-1 text-[12.5px] text-[#176944]/85">
              <strong>{email}</strong> 메일함에서 매직링크를 클릭하면 자동으로 로그인됩니다.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <button
              id="btn-google-oauth"
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleLogin}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#DDD6C8] bg-white px-4 py-3 text-[14px] font-bold text-[#1A1D24] transition-colors hover:bg-[#FAF8F4] disabled:opacity-60"
            >
              Google 계정으로 계속하기
            </button>

            <div className="flex items-center gap-2 py-0.5 text-[11.5px] text-[#8A919E]">
              <span className="h-px flex-1 bg-[#EAE4D9]" />
              또는 이메일 매직링크
              <span className="h-px flex-1 bg-[#EAE4D9]" />
            </div>

            <form onSubmit={handleMagicLink} className="space-y-2.5">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A919E]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-[#DDD6C8] bg-[#FAF8F4] py-3 pl-10 pr-3.5 text-[14px] text-[#1A1D24] placeholder:text-[#9CA2AE] focus:border-[#E5483F] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#E5483F] px-4 py-3.5 text-[14px] font-bold text-white transition-colors hover:bg-[#CE3B32] disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    발송 중...
                  </>
                ) : (
                  '이메일 매직링크 받기'
                )}
              </button>
            </form>

            {errorMsg && (
              <p className="rounded-xl bg-[#FDF0EE] px-3 py-2 text-[12px] font-medium text-[#B82D25]">
                {errorMsg}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
