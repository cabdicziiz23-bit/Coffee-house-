import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AccountView } from './components/AccountView';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { LoginGate } from './components/LoginGate';
import { MenuView } from './components/MenuView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { SAMPLE_PRODUCTS } from './data/sampleProducts';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { translations } from './i18n/translations';
import { AppView, CartItem, Language, Order, Product, UserProfile } from './types';
import { clampString } from './utils/validation';

function MainApp() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = window.localStorage.getItem('coffee_house_lang');
    return saved === 'so' ? 'so' : 'en';
  });
  const [view, setView] = useState<AppView>('home');
  const [menuInitialSearch, setMenuInitialSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[] | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('coffee_house_cart');
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [localFavorites, setLocalFavorites] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('coffee_house_favs');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);

  const t = translations[lang];

  useEffect(() => {
    window.localStorage.setItem('coffee_house_lang', lang);
  }, [lang]);

  useEffect(() => {
    window.localStorage.setItem('coffee_house_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem('coffee_house_favs', JSON.stringify(localFavorites));
  }, [localFavorites]);

  // Listen to Firebase Auth state and sync user profile + admin status
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setProfile(null);
        setIsAdmin(false);
        return;
      }

      const isBootstrappedAdmin =
        nextUser.emailVerified && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(isBootstrappedAdmin || adminSnap.exists());
      } catch {
        setIsAdmin(isBootstrappedAdmin);
      }

      try {
        const userRef = doc(db, 'users', nextUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const loaded = userSnap.data() as UserProfile;
          setProfile(loaded);
          if (loaded.preferredLanguage) {
            setLang(loaded.preferredLanguage);
          }
        } else if (nextUser.emailVerified) {
          const newProfile: UserProfile = {
            userId: nextUser.uid,
            displayName: clampString(nextUser.displayName || 'Coffee Guest', 100, 'Coffee Guest'),
            email: clampString(nextUser.email || 'guest@coffeehouse.app', 150, 'guest@coffeehouse.app'),
            phone: '',
            defaultAddress: '',
            preferredLanguage: lang,
            favoriteProductIds: localFavorites.slice(0, 50),
            role: 'customer',
          };
          await setDoc(userRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(newProfile);
        }
      } catch (err) {
        const code = (err as { code?: string })?.code || '';
        if (code === 'permission-denied') {
          handleFirestoreError(err, OperationType.GET, `users/${nextUser.uid}`);
        } else {
          console.warn('Transient profile sync warning:', err);
        }
      }
    });

    return unsubAuth;
  }, []);

  // Subscribe to Firestore products catalog (falls back to SAMPLE_PRODUCTS if empty)
  useEffect(() => {
    const q = query(collection(db, 'products'), limit(60));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setFirestoreProducts([]);
        } else {
          setFirestoreProducts(snap.docs.map((d) => d.data() as Product));
        }
      },
      (err) => {
        console.warn('Products listener fallback to local catalog:', err.message);
        setFirestoreProducts([]);
      }
    );
    return unsub;
  }, []);

  const products = useMemo(() => {
    if (firestoreProducts && firestoreProducts.length > 0) {
      return firestoreProducts;
    }
    return SAMPLE_PRODUCTS;
  }, [firestoreProducts]);

  const favoriteIds = profile ? profile.favoriteProductIds : localFavorites;

  const handleSignInGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleToggleFavorite = async (productId: string) => {
    const current = favoriteIds;
    const next = current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId].slice(0, 50);

    setLocalFavorites(next);
    if (user && profile) {
      setProfile({ ...profile, favoriteProductIds: next });
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          favoriteProductIds: next,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(50, item.quantity + 1) }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navigateTo = (target: AppView) => {
    setView(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchToMenu = (q: string) => {
    setMenuInitialSearch(q);
    navigateTo('menu');
  };

  const handleOrderCreated = (order: Order) => {
    setActiveTrackingOrder(order);
    setCartOpen(false);
    navigateTo('track');
  };

  const handleSelectOrderToTrack = (order: Order) => {
    setActiveTrackingOrder(order);
    navigateTo('track');
  };

  const navLinks: { id: AppView; label: string }[] = isAdmin
    ? [
        { id: 'home', label: t.nav.home },
        { id: 'menu', label: t.nav.menu },
        { id: 'offers', label: t.nav.offers },
        { id: 'account', label: t.nav.account },
        { id: 'admin', label: t.nav.admin },
      ]
    : [
        { id: 'home', label: t.nav.home },
        { id: 'menu', label: t.nav.menu },
        { id: 'offers', label: t.nav.offers },
        { id: 'track', label: t.nav.track },
        { id: 'account', label: t.nav.account },
      ];

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#110B08] text-[#D8AD60] flex items-center justify-center text-sm font-display tracking-widest">
        COFFEE HOUSE...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginGate
        lang={lang}
        t={t}
        onLanguageChange={setLang}
        onSignInGoogle={handleSignInGoogle}
      />
    );
  }

  const signedInName = profile?.displayName || user.displayName || user.email || '';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#1A130E]">
      {/* Slim Utility & Language Bar (<= 36px) */}
      <div className="bg-[#110B08] text-[#FAF6F0] text-xs px-4 py-2 border-b border-[#291D15]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="truncate text-[#FAF6F0]/85">{t.promoBanner}</p>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo('account')}
              className="hidden sm:inline text-[11px] font-medium text-[#D8AD60] hover:text-[#FAF6F0] truncate max-w-[180px] cursor-pointer"
            >
              {signedInName}
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  lang === 'en' ? 'bg-[#C69749] text-[#110B08]' : 'text-[#FAF6F0]/75 hover:text-[#FAF6F0]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('so')}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  lang === 'so' ? 'bg-[#C69749] text-[#110B08]' : 'text-[#FAF6F0]/75 hover:text-[#FAF6F0]'
                }`}
              >
                SO
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#E5D9C8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="text-xl font-display font-bold tracking-[0.06em] text-[#1A130E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brand}
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#594131]">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  if (link.id === 'menu') setMenuInitialSearch('');
                  navigateTo(link.id);
                }}
                className={`whitespace-nowrap shrink-0 pb-0.5 border-b-2 transition-colors cursor-pointer ${
                  view === link.id
                    ? 'border-[#1A130E] text-[#1A130E] font-semibold'
                    : 'border-transparent hover:text-[#1A130E]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action (Cart Bag) + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#C69749] hover:text-[#110B08] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.nav.cart}</span>
              <span className="tabular-nums">({totalCartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2.5 rounded-lg border border-[#E5D9C8] text-[#1A130E] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E5D9C8] bg-[#FDFBF7] px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => navigateTo(link.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  view === link.id
                    ? 'bg-[#1A130E] text-[#FAF6F0]'
                    : 'text-[#1A130E] hover:bg-[#F2EAE0]'
                }`}
              >
                {link.label}
              </button>
            ))}
            {activeTrackingOrder && (
              <button
                type="button"
                onClick={() => navigateTo('track')}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#A77A31]"
              >
                {t.nav.track} ({activeTrackingOrder.orderNumber})
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {!authReady ? (
          <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-[#594131]">
            COFFEE HOUSE...
          </div>
        ) : view === 'home' ? (
          <HomeView
            products={products}
            lang={lang}
            t={t}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
            onNavigate={navigateTo}
            onSearchToMenu={handleSearchToMenu}
          />
        ) : view === 'menu' ? (
          <MenuView
            key={`menu-${menuInitialSearch}`}
            products={products}
            lang={lang}
            t={t}
            favoriteIds={favoriteIds}
            initialSearch={menuInitialSearch}
            initialOffersOnly={false}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
          />
        ) : view === 'offers' ? (
          <MenuView
            key="offers"
            products={products}
            lang={lang}
            t={t}
            favoriteIds={favoriteIds}
            initialSearch=""
            initialOffersOnly={true}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
          />
        ) : view === 'track' ? (
          <OrderTrackingView
            orderId={activeTrackingOrder?.id || null}
            initialOrder={activeTrackingOrder}
            lang={lang}
            t={t}
            onNavigate={navigateTo}
          />
        ) : view === 'account' ? (
          <AccountView
            user={user}
            profile={profile}
            products={products}
            lang={lang}
            t={t}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onAddToCart={handleAddToCart}
            onSignInGoogle={handleSignInGoogle}
            onSelectOrderToTrack={handleSelectOrderToTrack}
            onLanguageChange={setLang}
            onNavigate={navigateTo}
          />
        ) : (
          <AdminDashboard
            user={user}
            isAdmin={isAdmin}
            products={products}
            lang={lang}
            t={t}
            onSignInGoogle={handleSignInGoogle}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#110B08] text-[#FAF6F0] border-t border-[#291D15]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#291D15]">
            <div className="md:col-span-5">
              <p className="text-xl font-display font-bold tracking-[0.06em] mb-2">
                {t.brand}
              </p>
              <p className="text-sm text-[#FAF6F0]/70 max-w-sm leading-relaxed">
                {t.footer.tagline}
              </p>
            </div>
            <div className="md:col-span-3">
              <p className="text-xs uppercase tracking-[0.14em] text-[#D8AD60] font-semibold mb-2">
                {t.footer.hoursTitle}
              </p>
              <p className="text-sm text-[#FAF6F0]/80">{t.footer.hoursText}</p>
            </div>
            <div className="md:col-span-4">
              <p className="text-xs uppercase tracking-[0.14em] text-[#D8AD60] font-semibold mb-2">
                {t.footer.locationTitle}
              </p>
              <p className="text-sm text-[#FAF6F0]/80">{t.footer.locationText}</p>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF6F0]/60">
            <p>{t.footer.rights}</p>
            <div className="flex items-center gap-5">
              {activeTrackingOrder && (
                <button
                  type="button"
                  onClick={() => navigateTo('track')}
                  className="hover:text-[#D8AD60] transition-colors cursor-pointer"
                >
                  {t.nav.track}
                </button>
              )}
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'so' : 'en')}
                className="hover:text-[#D8AD60] transition-colors cursor-pointer"
              >
                {lang === 'en' ? 'Af-Soomaali' : 'English'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        lang={lang}
        t={t}
        user={user}
        profile={profile}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        onSignInGoogle={handleSignInGoogle}
        onOrderCreated={handleOrderCreated}
        onGoToMenu={() => navigateTo('menu')}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
