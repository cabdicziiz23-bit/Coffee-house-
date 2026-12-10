import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  Banknote,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Translations } from '../i18n/translations';
import {
  CartItem,
  DeliveryType,
  Language,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types';
import { clampNumber, clampString, formatCurrency, sanitizeId } from '../utils/validation';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  lang: Language;
  t: Translations;
  user: User | null;
  profile: UserProfile | null;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onSignInGoogle: () => Promise<void>;
  onOrderCreated: (order: Order) => void;
  onGoToMenu: () => void;
}

const PROMO_CODES: Record<string, number> = {
  GOLD15: 0.15,
  SHAAH10: 0.1,
};

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  lang,
  t,
  user,
  profile,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onSignInGoogle,
  onOrderCreated,
  onGoToMenu,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState(false);

  const [deliveryType, setDeliveryType] = useState<DeliveryType>('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');

  // Online payment simulation fields (ready for gateway tokenization)
  const [cardLast4, setCardLast4] = useState('4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('842');
  const [evcPhone, setEvcPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setCustomerName((prev) => prev || profile.displayName || user?.displayName || '');
      setCustomerPhone((prev) => prev || profile.phone || '');
      setDeliveryAddress((prev) => prev || profile.defaultAddress || '');
      setEvcPhone((prev) => prev || profile.phone || '');
    } else if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
    }
  }, [profile, user]);

  useEffect(() => {
    if (!isOpen) {
      setCheckoutError(null);
      if (items.length === 0) setStep('cart');
    }
  }, [isOpen, items.length]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountRate = appliedPromo ? PROMO_CODES[appliedPromo] || 0 : 0;
  const discount = Number((subtotal * discountRate).toFixed(2));
  const afterDiscount = Math.max(0, subtotal - discount);
  const deliveryFee = deliveryType === 'delivery' && afterDiscount < 25 ? 3.0 : 0;
  const total = Number(Math.max(0.01, afterDiscount + deliveryFee).toFixed(2));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError(false);
    } else {
      setAppliedPromo(null);
      setPromoError(true);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!user.emailVerified) {
      setCheckoutError(t.cart.verifyEmailNotice);
      return;
    }
    if (items.length === 0) return;

    const cleanName = clampString(customerName, 100, user.displayName || 'Guest');
    const cleanPhone = clampString(customerPhone, 40, '');
    const cleanAddress =
      deliveryType === 'delivery'
        ? clampString(deliveryAddress, 300, 'Customer Address')
        : 'COFFEE HOUSE Flagship Counter';

    if (deliveryType === 'delivery' && !deliveryAddress.trim()) {
      setCheckoutError(lang === 'so' ? 'Fadlan geli cinwaanka keenista.' : 'Please enter a delivery address.');
      return;
    }

    setSubmitting(true);
    setCheckoutError(null);

    const orderId = sanitizeId(`ord_${Date.now()}_${user.uid.slice(0, 6)}`);
    const orderNumber = `CH-${String(Date.now()).slice(-4)}`;
    const boundedItems = items.slice(0, 25).map((item) => ({
      productId: sanitizeId(item.product.id),
      name: clampString(item.product.name, 120, 'Coffee Item'),
      nameSo: clampString(item.product.nameSo, 120, item.product.name),
      price: clampNumber(item.product.price, 0.01, 500),
      quantity: Math.min(50, Math.max(1, Math.round(item.quantity))),
      imageUrl: clampString(item.product.imageUrl, 2000, ''),
    }));

    const paymentStatus: 'pending' | 'paid' = paymentMethod === 'cash' ? 'pending' : 'paid';

    const orderPayload = {
      id: orderId,
      orderNumber,
      userId: user.uid,
      customerName: cleanName,
      customerEmail: clampString(user.email || 'guest@coffeehouse.app', 150, 'guest@coffeehouse.app'),
      customerPhone: cleanPhone,
      deliveryType,
      deliveryAddress: cleanAddress,
      items: boundedItems,
      subtotal: clampNumber(subtotal, 0, 10000),
      discount: clampNumber(discount, 0, 5000),
      deliveryFee: clampNumber(deliveryFee, 0, 100),
      total: clampNumber(total, 0.01, 15000),
      paymentMethod,
      paymentStatus,
      status: 'placed' as const,
      notes: clampString(notes, 300, ''),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'orders', orderId), orderPayload);
      const localOrder: Order = {
        ...orderPayload,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      onClearCart();
      setStep('cart');
      onOrderCreated(localOrder);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Unable to place order.');
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#110B08]/60 backdrop-blur-xs">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 w-full max-w-md bg-[#FAF6F0] text-[#1A130E] h-full flex flex-col border-l border-[#E5D9C8] shadow-2xl"
        aria-label={t.cart.title}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5D9C8] bg-[#FDFBF7]">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="p-1.5 rounded-lg text-[#594131] hover:text-[#1A130E] hover:bg-[#F2EAE0] cursor-pointer"
                aria-label={t.cart.backToCart}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="text-lg font-display font-semibold">
              {step === 'cart' ? t.cart.title : t.cart.checkoutTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-[#594131] hover:text-[#1A130E] hover:bg-[#F2EAE0] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#F2EAE0] flex items-center justify-center mb-4 text-[#594131]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-display font-semibold text-[#1A130E] mb-2">
                {t.cart.emptyTitle}
              </h3>
              <p className="text-sm text-[#594131] max-w-xs mb-6">{t.cart.emptyDesc}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToMenu();
                }}
                className="px-6 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#291D15] transition-colors cursor-pointer"
              >
                {t.cart.browseMenu}
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {items.map((item) => {
                const name = lang === 'so' ? item.product.nameSo : item.product.name;
                return (
                  <div
                    key={item.product.id}
                    className="flex gap-3.5 pb-4 border-b border-[#E5D9C8]"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#1A130E] shrink-0">
                      <ProductVisual
                        imageUrl={item.product.imageUrl}
                        alt={name}
                        category={item.product.category}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#1A130E] truncate">{name}</h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id)}
                          aria-label="Remove item"
                          className="text-[#594131] hover:text-[#991B1B] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#594131] tabular-nums mt-0.5">
                        {formatCurrency(item.product.price)}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#E5D9C8] rounded-lg bg-[#FDFBF7]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center text-[#1A130E] hover:bg-[#F2EAE0] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.product.id, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center text-[#1A130E] hover:bg-[#F2EAE0] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-[#1A130E]">
                          {formatCurrency(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="pt-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={t.cart.promoPlaceholder}
                    className="flex-1 px-3.5 py-2 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-xs text-[#1A130E] focus:outline-none focus:border-[#C69749]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#F2EAE0] text-[#1A130E] text-xs font-semibold rounded-lg hover:bg-[#E5D9C8] transition-colors cursor-pointer"
                  >
                    {t.cart.applyPromo}
                  </button>
                </div>
                {appliedPromo && (
                  <p className="text-xs text-[#166534] mt-1.5 font-medium">
                    {t.cart.promoApplied}: {appliedPromo} (-{Math.round(discountRate * 100)}%)
                  </p>
                )}
                {promoError && (
                  <p className="text-xs text-[#991B1B] mt-1.5">{t.cart.promoInvalid}</p>
                )}
              </form>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-5">
              {!user && (
                <div className="p-4 bg-[#FDFBF7] border border-[#C69749] rounded-xl space-y-3">
                  <p className="text-xs font-medium text-[#1A130E]">{t.cart.signInRequired}</p>
                  <button
                    type="button"
                    onClick={() => void onSignInGoogle()}
                    className="w-full py-2.5 px-4 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#291D15] transition-colors cursor-pointer"
                  >
                    {t.cart.signInToOrder}
                  </button>
                </div>
              )}

              {/* Fulfillment Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#F2EAE0] rounded-lg">
                <button
                  type="button"
                  onClick={() => setDeliveryType('pickup')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    deliveryType === 'pickup'
                      ? 'bg-[#FDFBF7] text-[#1A130E] shadow-xs'
                      : 'text-[#594131]'
                  }`}
                >
                  {t.cart.pickup}
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType('delivery')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    deliveryType === 'delivery'
                      ? 'bg-[#FDFBF7] text-[#1A130E] shadow-xs'
                      : 'text-[#594131]'
                  }`}
                >
                  {t.cart.delivery}
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.cart.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.cart.phone}
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+252 61 ..."
                    className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
                  />
                </div>
                {deliveryType === 'delivery' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#594131] mb-1">
                      {t.cart.address}
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#594131] mb-1">
                    {t.cart.notes}
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t.cart.notesPlaceholder}
                    className="w-full px-3.5 py-2.5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-lg text-sm focus:outline-none focus:border-[#C69749]"
                  />
                </div>
              </div>

              {/* Payment Options */}
              <div>
                <p className="text-xs font-semibold text-[#594131] mb-2">
                  {t.cart.paymentMethod}
                </p>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'cash'
                        ? 'bg-[#FDFBF7] border-[#C69749]'
                        : 'bg-[#FAF6F0] border-[#E5D9C8] hover:border-[#C69749]/50'
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-[#A77A31] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[#1A130E]">{t.cart.cashTitle}</p>
                      <p className="text-xs text-[#594131] mt-0.5">{t.cart.cashDesc}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('online_card')}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'online_card'
                        ? 'bg-[#FDFBF7] border-[#C69749]'
                        : 'bg-[#FAF6F0] border-[#E5D9C8] hover:border-[#C69749]/50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-[#A77A31] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[#1A130E]">{t.cart.cardTitle}</p>
                      <p className="text-xs text-[#594131] mt-0.5">{t.cart.cardDesc}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('evc_plus')}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'evc_plus'
                        ? 'bg-[#FDFBF7] border-[#C69749]'
                        : 'bg-[#FAF6F0] border-[#E5D9C8] hover:border-[#C69749]/50'
                    }`}
                  >
                    <Smartphone className="w-4 h-4 text-[#A77A31] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[#1A130E]">{t.cart.evcTitle}</p>
                      <p className="text-xs text-[#594131] mt-0.5">{t.cart.evcDesc}</p>
                    </div>
                  </button>
                </div>

                {paymentMethod === 'online_card' && (
                  <div className="mt-3 p-3 bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl space-y-2.5">
                    <input
                      type="text"
                      value={cardLast4}
                      onChange={(e) => setCardLast4(e.target.value)}
                      placeholder={t.cart.cardNumber}
                      aria-label={t.cart.cardNumber}
                      className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-xs font-mono"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder={t.cart.cardExpiry}
                        aria-label={t.cart.cardExpiry}
                        className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-xs font-mono"
                      />
                      <input
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder={t.cart.cardCvc}
                        aria-label={t.cart.cardCvc}
                        className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'evc_plus' && (
                  <div className="mt-3 p-3 bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl">
                    <input
                      type="tel"
                      value={evcPhone}
                      onChange={(e) => setEvcPhone(e.target.value)}
                      placeholder={t.cart.evcNumber}
                      aria-label={t.cart.evcNumber}
                      className="w-full px-3 py-2 bg-[#FAF6F0] border border-[#E5D9C8] rounded-lg text-xs font-mono"
                    />
                  </div>
                )}
              </div>

              {checkoutError && (
                <p className="text-xs text-[#991B1B] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                  {checkoutError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Footer Totals & Primary CTA */}
        {items.length > 0 && (
          <div className="border-t border-[#E5D9C8] bg-[#FDFBF7] px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#594131]">
                <span>{t.cart.subtotal}</span>
                <span className="tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#166534]">
                  <span>{t.cart.discount}</span>
                  <span className="tabular-nums">-{formatCurrency(discount)}</span>
                </div>
              )}
              {step === 'checkout' && (
                <div className="flex justify-between text-[#594131]">
                  <span>{t.cart.deliveryFee}</span>
                  <span className="tabular-nums">
                    {deliveryFee === 0 ? t.cart.free : formatCurrency(deliveryFee)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold text-[#1A130E] pt-2 border-t border-[#E5D9C8]">
                <span>{t.cart.total}</span>
                <span className="tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 bg-[#1A130E] text-[#FAF6F0] text-sm font-semibold rounded-lg hover:bg-[#C69749] hover:text-[#110B08] transition-colors cursor-pointer"
              >
                {t.cart.proceedCheckout}
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={!user || submitting}
                className="w-full py-3 bg-[#C69749] text-[#110B08] text-sm font-semibold rounded-lg hover:bg-[#D8AD60] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                {submitting ? t.cart.placingOrder : t.cart.placeOrder}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
