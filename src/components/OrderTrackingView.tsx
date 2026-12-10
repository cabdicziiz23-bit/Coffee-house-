import React, { useEffect, useState } from 'react';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { CheckCircle2, Clock, PackageCheck, Truck, XCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Translations } from '../i18n/translations';
import { AppView, Language, Order, OrderStatus } from '../types';
import { formatCurrency, formatTimestamp } from '../utils/validation';

interface OrderTrackingViewProps {
  orderId: string | null;
  initialOrder: Order | null;
  lang: Language;
  t: Translations;
  onNavigate: (view: AppView) => void;
}

const PICKUP_STEPS: OrderStatus[] = ['placed', 'preparing', 'ready', 'completed'];
const DELIVERY_STEPS: OrderStatus[] = ['placed', 'preparing', 'out_for_delivery', 'completed'];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  orderId,
  initialOrder,
  lang,
  t,
  onNavigate,
}) => {
  const [order, setOrder] = useState<Order | null>(initialOrder);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    setOrder(initialOrder);
  }, [initialOrder]);

  useEffect(() => {
    if (!orderId) return;
    const unsub = onSnapshot(
      doc(db, 'orders', orderId),
      (snap) => {
        if (snap.exists()) {
          setOrder(snap.data() as Order);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `orders/${orderId}`);
      }
    );
    return unsub;
  }, [orderId]);

  const handleCancelOrder = async () => {
    if (!order || order.status !== 'placed') return;
    setCancelling(true);
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setCancelling(false);
    }
  };

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-10">
          <h1 className="text-2xl font-display font-semibold text-[#1A130E] mb-2">
            {t.tracking.noOrderTitle}
          </h1>
          <p className="text-sm text-[#594131] max-w-md mx-auto mb-6">
            {t.tracking.noOrderDesc}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="px-6 py-2.5 bg-[#1A130E] text-[#FAF6F0] text-xs font-semibold rounded-lg hover:bg-[#291D15] transition-colors cursor-pointer"
          >
            {t.tracking.goToAccount}
          </button>
        </div>
      </div>
    );
  }

  const steps = order.deliveryType === 'delivery' ? DELIVERY_STEPS : PICKUP_STEPS;
  const activeStepIndex = steps.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  const getStepIcon = (step: OrderStatus) => {
    switch (step) {
      case 'placed':
        return <Clock className="w-4 h-4" />;
      case 'preparing':
        return <PackageCheck className="w-4 h-4" />;
      case 'ready':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'out_for_delivery':
        return <Truck className="w-4 h-4" />;
      default:
        return <CheckCircle2 className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#A77A31] font-semibold mb-1">
            {t.tracking.orderNumber} · <span className="font-mono">{order.orderNumber}</span>
          </p>
          <h1 className="text-3xl font-display font-semibold text-[#1A130E]">
            {t.tracking.title}
          </h1>
          <p className="text-sm text-[#594131] mt-1">{t.tracking.subtitle}</p>
        </div>

        {order.status === 'placed' && (
          <button
            type="button"
            disabled={cancelling}
            onClick={() => void handleCancelOrder()}
            className="px-4 py-2 border border-[#991B1B]/30 text-[#991B1B] text-xs font-semibold rounded-lg hover:bg-[#FEE2E2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.tracking.cancelOrder}
          </button>
        )}
      </div>

      {/* Live Status Stepper */}
      <div className="bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6 sm:p-8">
        {isCancelled ? (
          <div className="flex items-center gap-3 text-[#991B1B]">
            <XCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="text-base font-semibold">{t.tracking.statuses.cancelled}</p>
              <p className="text-sm text-[#594131]">{t.tracking.cancelledNotice}</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {steps.map((step, index) => {
              const reached = activeStepIndex >= index;
              const isCurrent = activeStepIndex === index;
              return (
                <div key={step} className="flex sm:flex-col items-center sm:items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                      reached
                        ? 'bg-[#1A130E] text-[#D8AD60] border-[#1A130E]'
                        : 'bg-[#FAF6F0] text-[#594131]/50 border-[#E5D9C8]'
                    }`}
                  >
                    {getStepIcon(step)}
                  </div>
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        reached ? 'text-[#1A130E]' : 'text-[#594131]/60'
                      }`}
                    >
                      {t.tracking.statuses[step]}
                    </p>
                    {isCurrent && (
                      <p className="text-xs text-[#A77A31] font-medium mt-0.5">
                        {lang === 'so' ? 'Heerka Hadda' : 'Current Stage'}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-[#E5D9C8] flex flex-wrap gap-6 text-xs text-[#594131]">
          <div>
            <span className="uppercase tracking-wider block text-[#594131]/70">
              {t.tracking.placedAt}
            </span>
            <span className="font-medium text-[#1A130E] tabular-nums">
              {formatTimestamp(order.createdAt, lang)}
            </span>
          </div>
          <div>
            <span className="uppercase tracking-wider block text-[#594131]/70">
              {t.tracking.estimatedReady}
            </span>
            <span className="font-medium text-[#1A130E]">
              {order.deliveryType === 'delivery'
                ? lang === 'so'
                  ? '20–30 Daqiiqo'
                  : '20–30 Minutes'
                : lang === 'so'
                ? '6–10 Daqiiqo'
                : '6–10 Minutes'}
            </span>
          </div>
        </div>
      </div>

      {/* Receipt & Fulfillment Details */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6">
          <h2 className="text-base font-display font-semibold text-[#1A130E] mb-4">
            {t.tracking.orderItems}
          </h2>
          <div className="divide-y divide-[#E5D9C8]">
            {order.items.map((item, idx) => (
              <div key={`${item.productId}_${idx}`} className="py-3 flex justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-[#1A130E]">
                    {lang === 'so' ? item.nameSo || item.name : item.name}
                  </p>
                  <p className="text-xs text-[#594131] tabular-nums">
                    {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="font-semibold tabular-nums text-[#1A130E]">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-5 bg-[#FDFBF7] border border-[#E5D9C8] rounded-xl p-6 space-y-4">
          <h2 className="text-base font-display font-semibold text-[#1A130E]">
            {t.tracking.paymentSummary}
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#594131]">
              <span>{t.cart.paymentMethod}</span>
              <span className="font-medium text-[#1A130E]">
                {t.tracking.paymentMethods[order.paymentMethod]}
              </span>
            </div>
            <div className="flex justify-between text-[#594131]">
              <span>{lang === 'so' ? 'Xaaladda Bixinta' : 'Payment Status'}</span>
              <span className="font-medium uppercase text-xs text-[#1A130E]">
                {order.paymentStatus}
              </span>
            </div>
            <div className="flex justify-between text-[#594131]">
              <span>{t.cart.address}</span>
              <span className="font-medium text-[#1A130E] text-right max-w-[180px] truncate">
                {order.deliveryAddress}
              </span>
            </div>
            <div className="pt-3 border-t border-[#E5D9C8] flex justify-between font-semibold text-base text-[#1A130E]">
              <span>{t.cart.total}</span>
              <span className="tabular-nums">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
