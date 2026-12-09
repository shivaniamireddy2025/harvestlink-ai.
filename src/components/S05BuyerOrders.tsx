import React, {useMemo, useState} from 'react';
import {AlertTriangle, FileDown, MessageCircle, QrCode, Star, X} from 'lucide-react';
import {formatCents, useApp} from '../context/AppContext';
import type {Order} from '../types';

const STATUS_STEPS = ['confirmed', 'harvested', 'ready', 'completed'] as const;

export function S05BuyerOrders() {
  const {currentUser, orders, navigate, openConversationWithFarm, submitReview, pushToast} = useApp();
  const [tab, setTab] = useState<'all' | 'active' | 'completed' | 'disputed'>('all');
  const [qrOrder, setQrOrder] = useState<Order | null>(null);
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter((o) => o.buyerId === currentUser.id);
  }, [orders, currentUser]);

  const filtered = useMemo(() => {
    if (tab === 'active') return myOrders.filter((o) => ['confirmed', 'harvested', 'ready'].includes(o.status));
    if (tab === 'completed') return myOrders.filter((o) => o.status === 'completed');
    if (tab === 'disputed') return myOrders.filter((o) => o.status === 'disputed');
    return myOrders;
  }, [myOrders, tab]);

  const totalCo2Kg = useMemo(() => {
    const grams = myOrders.reduce(
      (sum, o) => sum + o.items.reduce((s, it) => s + it.co2SavedGrams, 0),
      0
    );
    return (grams / 1000).toFixed(1);
  }, [myOrders]);

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold">Sign in to track your harvest orders</h1>
        <button
          type="button"
          onClick={() => navigate('S02')}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] text-white"
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  const handleDownloadReceipt = (order: Order) => {
    const lines = [
      `HARVESTLINK AI — ORDER RECEIPT`,
      `Order ID: #${order.id}`,
      `Date: ${new Date(order.createdAt).toLocaleString()}`,
      `Farm: ${order.farmName}`,
      `Fulfillment: ${order.fulfillmentType.toUpperCase()} (${order.fulfillmentSlot})`,
      `Pickup Code: ${order.pickupCode}`,
      `----------------------------------------`,
      ...order.items.map(
        (it) => `${it.qty}x ${it.title} (${it.unit}) — ${formatCents(it.unitPriceCents * it.qty)}`
      ),
      `----------------------------------------`,
      `Subtotal: ${formatCents(order.subtotalCents)}`,
      `Platform Fee: ${formatCents(order.platformFeeCents)}`,
      `Delivery Fee: ${formatCents(order.deliveryFeeCents)}`,
      `TOTAL PAID: ${formatCents(order.totalCents)}`,
    ];
    const blob = new Blob([lines.join('\n')], {type: 'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HarvestLink_Receipt_${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', `Receipt for #${order.id} downloaded.`);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrder) return;
    if (comment.trim().length < 5) {
      setReviewError('Please write a short review (at least 5 characters).');
      return;
    }
    const firstProductId = reviewOrder.items[0]?.productId;
    if (firstProductId) {
      submitReview(firstProductId, reviewOrder.id, rating, comment);
    }
    setReviewOrder(null);
    setComment('');
    setReviewError('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Buyer Workspace · {currentUser.city}</p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            Your Harvest Orders
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('S01')}
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] w-fit"
        >
          Order More Produce
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Total Orders</p>
          <p className="font-mono-num text-2xl font-semibold mt-1">{myOrders.length}</p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">CO₂ Emissions Avoided</p>
          <p className="font-mono-num text-2xl font-semibold text-[#16A34A] dark:text-[#52B788] mt-1">
            {totalCo2Kg} kg
          </p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Membership Tier</p>
          <p className="text-lg font-semibold mt-1">
            {currentUser.proTier === 'buyer_pro' ? 'Buyer Pro (Free Local Delivery)' : 'Standard Buyer'}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1EFE9] dark:bg-[#1E2B23] w-fit overflow-x-auto">
        {(['all', 'active', 'completed', 'disputed'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md capitalize whitespace-nowrap ${
              tab === t
                ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                : 'text-[#57534E] dark:text-[#A8A29E]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Order Cards */}
      {filtered.length === 0 ? (
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-medium">No orders in this category yet.</p>
          <button
            type="button"
            onClick={() => navigate('S01')}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#1B4332] text-white"
          >
            Browse Today's Harvests
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const activeIdx = STATUS_STEPS.indexOf(order.status as (typeof STATUS_STEPS)[number]);
            return (
              <div
                key={order.id}
                className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono-num text-[#57534E] dark:text-[#A8A29E]">
                      Order #{order.id} · {new Date(order.createdAt).toLocaleDateString()} · {order.fulfillmentType}
                    </p>
                    <h2 className="text-lg font-semibold text-[#1C1917] dark:text-[#F5F5F4] mt-0.5">
                      {order.farmName}
                    </h2>
                    <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Window: {order.fulfillmentSlot}</p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono-num text-lg font-semibold">{formatCents(order.totalCents)}</p>
                    <p className="text-xs font-semibold capitalize text-[#1B4332] dark:text-[#52B788]">
                      Status: {order.status}
                    </p>
                  </div>
                </div>

                {/* Live Status Stepper */}
                {order.status !== 'disputed' && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {STATUS_STEPS.map((st, idx) => {
                      const done = activeIdx >= idx;
                      return (
                        <div key={st} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              done ? 'bg-[#1B4332] dark:bg-[#52B788]' : 'bg-[#E5E2DC] dark:bg-[#28382E]'
                            }`}
                          />
                          <p
                            className={`text-[11px] capitalize ${
                              done ? 'font-semibold text-[#1C1917] dark:text-white' : 'text-[#57534E] dark:text-[#A8A29E]'
                            }`}
                          >
                            {st}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="border-t border-[#E5E2DC] dark:border-[#28382E] pt-3 text-sm space-y-1">
                  {order.items.map((it) => (
                    <div key={it.productId} className="flex justify-between text-xs sm:text-sm">
                      <span>
                        {it.qty} × {it.title} ({it.unit})
                      </span>
                      <span className="font-mono-num">{formatCents(it.unitPriceCents * it.qty)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {order.fulfillmentType === 'pickup' && order.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => setQrOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Show Pickup QR ({order.pickupCode})</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openConversationWithFarm(order.farmId, order.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E5E2DC] dark:border-[#28382E]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Message Farm</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadReceipt(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E5E2DC] dark:border-[#28382E]"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                  </button>

                  {order.status === 'completed' && !order.hasReview && (
                    <button
                      type="button"
                      onClick={() => setReviewOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#B45309] text-[#B45309] dark:border-[#F59E0B] dark:text-[#F59E0B]"
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>Leave Review</span>
                    </button>
                  )}

                  {order.status !== 'disputed' && (
                    <button
                      type="button"
                      onClick={() => navigate('S11', {orderId: order.id})}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#57534E] hover:text-[#DC2626]"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Report Issue</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QR Pickup Modal */}
      {qrOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#16201A] border border-[#E5E2DC] dark:border-[#28382E] rounded-xl max-w-sm w-full p-6 space-y-4 text-center">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Farm Pickup Pass</h3>
              <button type="button" onClick={() => setQrOrder(null)} aria-label="Close modal">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              Show this code to {qrOrder.farmName} to release Order #{qrOrder.id}.
            </p>
            <div className="mx-auto w-40 h-40 bg-white p-3 rounded-lg border border-[#E5E2DC] grid grid-cols-5 gap-1">
              {Array.from({length: 25}).map((_, i) => (
                <div
                  key={i}
                  className={
                    (i + qrOrder.pickupCode.charCodeAt(i % qrOrder.pickupCode.length)) % 2 === 0
                      ? 'bg-[#1C1917]'
                      : 'bg-white'
                  }
                />
              ))}
            </div>
            <p className="font-mono-num text-2xl font-bold tracking-widest text-[#1B4332] dark:text-[#52B788]">
              {qrOrder.pickupCode}
            </p>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleReviewSubmit}
            className="bg-white dark:bg-[#16201A] border border-[#E5E2DC] dark:border-[#28382E] rounded-xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Rate {reviewOrder.farmName}</h3>
              <button type="button" onClick={() => setReviewOrder(null)} aria-label="Close modal">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`p-1.5 rounded ${n <= rating ? 'text-[#B45309] dark:text-[#F59E0B]' : 'text-[#E5E2DC]'}`}
                >
                  <Star className="w-6 h-6 fill-current" />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was freshness, flavor, and pickup experience?"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
            />

            {reviewError && <p className="text-xs text-[#DC2626]">{reviewError}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
            >
              Submit Review
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
