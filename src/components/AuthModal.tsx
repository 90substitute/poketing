import {Modal} from './Pixel';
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


 return <Modal title="LOGIN.EXE" close={onClose}>
 {isSupabaseConfigured?<><button disabled={isSubmitting} onClick={handleGoogleLogin}>Google 로그인</button>
 <form onSubmit={handleMagicLink}><input type="email" required aria-label="이메일" value={email} onChange={e=>setEmail(e.target.value)}/>
 <button disabled={isSubmitting}>로그인 링크 받기</button></form>
 {magicLinkSent&&<small>메일함을 확인해 주세요.</small>}</>:<>
 <p>샘플 프로필로 매칭을 체험합니다. 가상 ID를 입력해 주세요.</p>
 <button className="pk-action" onClick={onDemoLogin}>데모 로그인</button></>}
 {errorMsg}</Modal>
}