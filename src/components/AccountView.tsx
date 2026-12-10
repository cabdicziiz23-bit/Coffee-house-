import React, { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Check, LogOut, MailCheck, Package, User as UserIcon } from 'lucide-react';
import { auth, db, getAuthErrorMessage, handleFirestoreError, OperationType } from '../firebase';
import { Translations } from '../i18n/translations';
import { AppView, Language, Order, Product, UserProfile } from '../types';
import { clampString, formatCurrency, formatTimestamp } from '../utils/validation';
import { ProductCard } from './ProductCard';

interface AccountViewProps {
  user: User | null;
  profile: UserProfile | null;
  products: Product[];
  lang: Language;
  t: Translations;
  favoriteIds: string[];
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onSignInGoogle: () => Promise<void>;
  onSelectOrderToTrack: (order: Order) => void;
  onLanguageChange: (lang: Language) => void;
  onNavigate: (view: AppView) => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  profile,
  products,
  lang,
  t,
  favoriteIds,
  onToggleFavorite,
  onAddToCart,
  onSignInGoogle,
  onSelectOrderToTrack,
  onLanguageChange,
  onNavigate,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'favorites'>('profile');
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editLang, setEditLang] = useState<Language>(lang);
  const [profileSaved, setProfileSaved] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName || user?.displayName || '');
      setEditPhone(profile.phone || '');
      setEditAddress(profile.defaultAddress || '');
      setEditLang(profile.preferredLanguage || lang);
    } else if (user) {
      setEditName(user.displayName || '');
    }
  }, [profile, user, lang]);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid),
      limit(25)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as Order);
        list.sort((a, b) => {
          const toMs = (v: unknown) => {
            if (v && typeof v === 'object' && 'toMillis' in v && typeof (v as { toMillis: () => number }).toMillis === 'function') {
              return (v as { toMillis: () => number }).toMillis();
            }
            return 0;
          };
          return toMs(b.createdAt) - toMs(a.createdAt);
        });
        setOrders(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );
    return unsub;
  }, [user]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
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
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await onSignInGoogle();
    } catch (err) {
      setAuthError(getAuthErrorMessage(err, lang));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: clampString(editName, 100, user.displayName || 'Guest'),
        phone: clampString(editPhone, 40, ''),
        defaultAddress: clampString(editAddress, 300, ''),
        preferredLanguage: editLang,
        updatedAt: serverTimestamp(),
      });
      onLanguageChange(editLang);
      setProfileSaved(true);
      window.setTimeout(() => setProfileSaved(false), 2000);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    await sendEmailVerification(user);
    setVerificationSent(true);
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-2xl p-7 sm:p-8">
          <h1 className="text-2xl font-display font-semibold text-[#1A130E] mb-1">
            {t.account.title}
          </h1>
          <p className="text-sm text-[#594131] mb-6">{t.account.subtitle}</p>

          <button
            type="button"
            disabled={authLoading}
            onClick={() => void handleGoogleLogin()}
            className="w-full py-3 px-4 bg-[#1A130E] text-[#FAF6F0] text-sm font-semibold rounded-lg hover:bg-[#291D15] transition-colors cursor-pointer disabled:opacity-60"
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
                  className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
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
                className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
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
                className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
              />
            </div>

            {authError && (
              <p className="text-xs text-[#991B1B] bg-[#FEE2E2] p-3 rounded-lg leading-relaxed">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 bg-[#C69749] text-[#110B08] text-sm font-semibold rounded-lg hover:bg-[#D8AD60] transition-colors cursor-pointer"
            >
              {authMode === 'login' ? t.account.loginBtn : t.account.registerBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const favoriteProducts = products.filter((p) => favoriteIds.includes(p.id));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5D9C8]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#1A130E] text-[#D8AD60] flex items-center justify-center shrink-0">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-semibold text-[#1A130E]">
              {profile?.displayName || user.displayName || 'COFFEE HOUSE Guest'}
            </h1>
            <p className="text-xs text-[#594131]">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void signOut(auth)}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#E5D9C8] bg-[#FDFBF7] text-xs font-semibold text-[#1A130E] rounded-lg hover:border-[#C69749] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.account.signOut}</span>
        </button>
      </div>

      {!user.emailVerified && (
        <div className="p-4 bg-[#FDFBF7] border border-[#C69749] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-[#1A130E]">
            <MailCheck className="w-4 h-4 text-[#A77A31] shrink-0" />
            <span>{t.account.unverifiedBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => void handleResendVerification()}
            className="px-4 py-2 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            {verificationSent ? t.account.verificationSent : t.account.resendVerification}
          </button>
        </div>
      )}

      {/* Account Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E5D9C8]">
        {(['profile', 'orders', 'favorites'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab
                ? 'border-[#1A130E] text-[#1A130E]'
                : 'border-transparent text-[#594131] hover:text-[#1A130E]'
            }`}
          >
            {tab === 'profile'
              ? t.account.profileTab
              : tab === 'orders'
              ? `${t.account.ordersTab} (${orders.length})`
              : `${t.account.favoritesTab} (${favoriteProducts.length})`}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-[#594131] mb-1">
              {t.cart.fullName}
            </label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#594131] mb-1">
              {t.cart.phone}
            </label>
            <input
              type="tel"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#594131] mb-1">
              {t.cart.address}
            </label>
            <input
              type="text"
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#594131] mb-1">
              {t.account.languagePreference}
            </label>
            <select
              value={editLang}
              onChange={(e) => setEditLang(e.target.value as Language)}
              className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
            >
              <option value="en">English</option>
              <option value="so">Af-Soomaali</option>
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-sm font-semibold rounded-lg hover:bg-[#C69749] hover:text-[#110B08] transition-colors cursor-pointer"
          >
            {profileSaved && <Check className="w-4 h-4" />}
            <span>{profileSaved ? t.account.profileSaved : t.account.saveProfile}</span>
          </button>
        </form>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-10 text-center">
              <Package className="w-8 h-8 text-[#594131] mx-auto mb-3" />
              <p className="text-sm text-[#594131] mb-4">{t.account.noOrders}</p>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="px-5 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg cursor-pointer"
              >
                {t.cart.browseMenu}
              </button>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#594131]">
                    <span className="font-mono font-semibold text-[#1A130E]">
                      {order.orderNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatTimestamp(order.createdAt, lang)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#A77A31]">
                      {t.tracking.statuses[order.status]}
                    </span>
                  </div>
                  <p className="text-sm text-[#1A130E]">
                    {order.items
                      .map((i) => `${i.quantity}× ${lang === 'so' ? i.nameSo || i.name : i.name}`)
                      .join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-base font-semibold tabular-nums text-[#1A130E]">
                    {formatCurrency(order.total)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectOrderToTrack(order)}
                    className="px-4 py-2 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#C69749] hover:text-[#110B08] transition-colors cursor-pointer"
                  >
                    {t.account.trackOrderBtn}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'favorites' && (
        <div>
          {favoriteProducts.length === 0 ? (
            <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-10 text-center">
              <p className="text-sm text-[#594131] mb-4">{t.account.noFavorites}</p>
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="px-5 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg cursor-pointer"
              >
                {t.cart.browseMenu}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoriteProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  t={t}
                  isFavorite={true}
                  onToggleFavorite={onToggleFavorite}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
