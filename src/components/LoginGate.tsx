import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { Coffee } from 'lucide-react';
import { STUDIO_IMAGES } from '../data/sampleProducts';
import { auth, getAuthErrorMessage } from '../firebase';
import { Translations } from '../i18n/translations';
import { Language } from '../types';

interface LoginGateProps {
  lang: Language;
  t: Translations;
  onLanguageChange: (lang: Language) => void;
  onSignInGoogle: () => Promise<void>;
}

export const LoginGate: React.FC<LoginGateProps> = ({
  lang,
  t,
  onLanguageChange,
  onSignInGoogle,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogle = async () => {
    setAuthError(null);
    setLoading(true);
    try {
      await onSignInGoogle();
    } catch (err) {
      setAuthError(getAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    try {
      if (authMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        await sendEmailVerification(cred.user);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err: unknown) {
      setAuthError(getAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#110B08] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="max-w-5xl w-full bg-[#FAF6F0] rounded-2xl overflow-hidden border border-[#291D15] grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-2xl">
        {/* Left Editorial Photography Column */}
        <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[580px] bg-[#1A130E] flex flex-col justify-between p-8 text-[#FAF6F0]">
          <img
            src={STUDIO_IMAGES.hero}
            alt="COFFEE HOUSE Roastery"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#110B08]/95 via-[#110B08]/55 to-[#110B08]/40" />

          <div className="relative z-10 flex items-center gap-2.5">
            <Coffee className="w-5 h-5 text-[#D8AD60]" />
            <span className="text-lg font-display font-bold tracking-[0.08em]">
              {t.brand}
            </span>
          </div>

          <div className="relative z-10 mt-12">
            <p className="text-xs uppercase tracking-[0.18em] text-[#D8AD60] font-medium mb-2">
              {t.authGate.kicker}
            </p>
            <h1 className="text-3xl sm:text-4xl font-display font-semibold leading-tight text-balance mb-3">
              {t.authGate.title}
            </h1>
            <p className="text-sm text-[#FAF6F0]/80 leading-relaxed max-w-md">
              {t.authGate.subtitle}
            </p>
          </div>
        </div>

        {/* Right Sign-In Column */}
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between bg-[#FAF6F0] text-[#1A130E]">
          <div>
            {/* Language Switch */}
            <div className="flex items-center justify-between gap-4 mb-8">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#594131]">
                {t.account.title}
              </span>
              <div className="flex items-center gap-1 bg-[#F2EAE0] p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer transition-colors ${
                    lang === 'en' ? 'bg-[#1A130E] text-[#FAF6F0]' : 'text-[#594131]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('so')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer transition-colors ${
                    lang === 'so' ? 'bg-[#1A130E] text-[#FAF6F0]' : 'text-[#594131]'
                  }`}
                >
                  SO
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleGoogle()}
              className="w-full py-3.5 px-4 bg-[#1A130E] text-[#FAF6F0] text-sm font-semibold rounded-lg hover:bg-[#C69749] hover:text-[#110B08] transition-colors cursor-pointer disabled:opacity-60"
            >
              {t.account.signInGoogle}
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-[#594131]/70">
              <div className="h-px bg-[#E5D9C8] flex-1" />
              <span>{t.account.orEmail}</span>
              <div className="h-px bg-[#E5D9C8] flex-1" />
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2EAE0] rounded-lg mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md cursor-pointer ${
                  authMode === 'login' ? 'bg-[#FDFBF7] text-[#1A130E]' : 'text-[#594131]'
                }`}
              >
                {t.account.loginTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-semibold rounded-md cursor-pointer ${
                  authMode === 'register' ? 'bg-[#FDFBF7] text-[#1A130E]' : 'text-[#594131]'
                }`}
              >
                {t.account.registerTab}
              </button>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3.5">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.account.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#594131] mb-1">
                  {t.account.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#594131] mb-1">
                  {t.account.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
                />
              </div>

              {authError && (
                <p className="text-xs text-[#991B1B] bg-[#FEE2E2] p-3 rounded-lg leading-relaxed">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#C69749] text-[#110B08] text-sm font-semibold rounded-lg hover:bg-[#D8AD60] transition-colors cursor-pointer disabled:opacity-60"
              >
                {authMode === 'login' ? t.account.loginBtn : t.account.registerBtn}
              </button>
            </form>
          </div>

          <p className="text-[11px] text-[#594131]/80 mt-6 pt-4 border-t border-[#E5D9C8]">
            {t.authGate.secureNote}
          </p>
        </div>
      </div>
    </div>
  );
};
