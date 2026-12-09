import React, {useMemo, useState} from 'react';
import {ArrowLeft, Lock, Minus, Plus, Trash2} from 'lucide-react';
import {formatCents, getEffectivePriceCents, useApp} from '../context/AppContext';

export function S04Checkout() {
  const {
    cart,
    products,
    farms,
    users,
    currentUser,
    updateCartQty,
    removeFromCart,
    processCheckout,
    navigate,
  } = useApp();

  const [fulfillmentByFarm, setFulfillmentByFarm] = useState<
    Record<string, {type: 'pickup' | 'delivery'; slot: string; address: string}>
  >({});
  const [cardLast4, setCardLast4] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvc, setCardCvc] = useState('424');
  const [simulateDecline, setSimulateDecline] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const groupedByFarm = useMemo(() => {
    const map = new Map<string, {farm: (typeof farms)[number]; items: {product: (typeof products)[number]; qty: number}[]}>();
    for (const ci of cart) {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) continue;
      const farm = farms.find((f) => f.id === product.farmId);
      if (!farm) continue;
      const entry = map.get(farm.id) ?? {farm, items: []};
      entry.items.push({product, qty: ci.qty});
      map.set(farm.id, entry);
    }
    return Array.from(map.values());
  }, [cart, products, farms]);

  const totals = useMemo(() => {
    let subtotalCents = 0;
    let platformFeeCents = 0;
    let deliveryFeeCents = 0;
    let co2SavedGrams = 0;
    for (const group of groupedByFarm) {
      const farmerUser = users.find((u) => u.id === group.farm.ownerId);
      const feeRate = farmerUser?.proTier === 'farmer_pro' ? 0.04 : 0.08;
      const groupSub = group.items.reduce(
        (sum, it) => sum + getEffectivePriceCents(it.product) * it.qty,
        0
      );
      subtotalCents += groupSub;
      platformFeeCents += Math.round(groupSub * feeRate);
      const fType = fulfillmentByFarm[group.farm.id]?.type ?? 'pickup';
      if (fType === 'delivery') {
        deliveryFeeCents += currentUser?.proTier === 'buyer_pro' ? 0 : 450;
      }
      co2SavedGrams += group.items.reduce(
        (sum, it) => sum + it.product.co2SavedGramsPerUnit * it.qty,
        0
      );
    }
    return {
      subtotalCents,
      platformFeeCents,
      deliveryFeeCents,
      totalCents: subtotalCents + platformFeeCents + deliveryFeeCents,
      co2SavedGrams,
    };
  }, [groupedByFarm, users, fulfillmentByFarm, currentUser?.proTier]);

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
          Your harvest basket is empty
        </h1>
        <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
          Explore fresh local produce and surplus rescue drops near your neighborhood.
        </p>
        <button
          type="button"
          onClick={() => navigate('S01')}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
        >
          Browse Local Harvests
        </button>
      </div>
    );
  }

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!currentUser) {
      navigate('S02');
      return;
    }
    if (cardLast4.replace(/\s+/g, '').length < 12) {
      setErrorMsg('Enter a valid 16-digit test card number.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
      setErrorMsg('Expiry must be in MM/YY format.');
      return;
    }
    if (cardCvc.trim().length < 3) {
      setErrorMsg('Enter a valid 3-digit CVC.');
      return;
    }
    for (const group of groupedByFarm) {
      const f = fulfillmentByFarm[group.farm.id];
      if (f?.type === 'delivery' && (!f.address || f.address.trim().length < 8)) {
        setErrorMsg(`Please enter a complete delivery address for ${group.farm.name}.`);
        return;
      }
    }

    setSubmitting(true);
    const res = await processCheckout({fulfillmentByFarm, simulateDecline});
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Checkout failed.');
      return;
    }
    navigate('S05');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24 md:pb-12">
      <button
        type="button"
        onClick={() => navigate('S01')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Continue Browsing</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
          Harvest Basket & Split Checkout
        </h1>
        <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
          Simulated Stripe Connect Multi-Farm Payment
        </p>
      </div>

      <form onSubmit={handlePay} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {groupedByFarm.map(({farm, items}) => {
            const fState = fulfillmentByFarm[farm.id] ?? {
              type: 'pickup',
              slot: 'Tomorrow, 10:00 AM – 2:00 PM',
              address: currentUser?.savedAddresses[0] || '',
            };
            return (
              <div
                key={farm.id}
                className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E2DC] dark:border-[#28382E]">
                  <div>
                    <h2 className="font-semibold text-[#1C1917] dark:text-[#F5F5F4]">{farm.name}</h2>
                    <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                      {farm.city} · {farm.distanceKm} km away
                    </p>
                  </div>

                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1EFE9] dark:bg-[#1E2B23]">
                    <button
                      type="button"
                      onClick={() =>
                        setFulfillmentByFarm((prev) => ({
                          ...prev,
                          [farm.id]: {...fState, type: 'pickup'},
                        }))
                      }
                      className={`px-3 py-1 text-xs font-medium rounded-md ${
                        fState.type === 'pickup'
                          ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                          : 'text-[#57534E] dark:text-[#A8A29E]'
                      }`}
                    >
                      Farm Pickup
                    </button>
                    <button
                      type="button"
                      disabled={!farm.deliveryAvailable}
                      onClick={() =>
                        setFulfillmentByFarm((prev) => ({
                          ...prev,
                          [farm.id]: {...fState, type: 'delivery'},
                        }))
                      }
                      className={`px-3 py-1 text-xs font-medium rounded-md disabled:opacity-40 ${
                        fState.type === 'delivery'
                          ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                          : 'text-[#57534E] dark:text-[#A8A29E]'
                      }`}
                    >
                      {farm.deliveryAvailable ? 'Local Delivery' : 'Pickup Only'}
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[#E5E2DC] dark:divide-[#28382E]">
                  {items.map(({product, qty}) => {
                    const price = getEffectivePriceCents(product);
                    return (
                      <div key={product.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5F5F4] truncate">
                            {product.title}
                          </p>
                          <p className="text-xs font-mono-num text-[#57534E] dark:text-[#A8A29E]">
                            {formatCents(price)} / {product.unit}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center border border-[#E5E2DC] dark:border-[#28382E] rounded-lg">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateCartQty(product.id, qty - 1)}
                              className="p-1.5"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-mono-num">{qty}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateCartQty(product.id, qty + 1)}
                              className="p-1.5"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="w-16 text-right font-mono-num text-sm font-semibold">
                            {formatCents(price * qty)}
                          </span>

                          <button
                            type="button"
                            aria-label={`Remove ${product.title}`}
                            onClick={() => removeFromCart(product.id)}
                            className="p-1.5 text-[#57534E] hover:text-[#DC2626]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
                      Fulfillment Window
                    </label>
                    <select
                      value={fState.slot}
                      onChange={(e) =>
                        setFulfillmentByFarm((prev) => ({
                          ...prev,
                          [farm.id]: {...fState, slot: e.target.value},
                        }))
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                    >
                      <option>Today, 4:00 PM – 6:00 PM</option>
                      <option>Tomorrow, 10:00 AM – 2:00 PM</option>
                      <option>Saturday, 8:30 AM – 12:30 PM</option>
                    </select>
                  </div>

                  {fState.type === 'delivery' && (
                    <div>
                      <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
                        Delivery Address
                      </label>
                      <input
                        type="text"
                        value={fState.address}
                        onChange={(e) =>
                          setFulfillmentByFarm((prev) => ({
                            ...prev,
                            [farm.id]: {...fState, address: e.target.value},
                          }))
                        }
                        placeholder="Street address, City, ZIP"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sticky Payment & Impact Summary */}
        <div className="lg:col-span-5 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            Payment & Sustainability Summary
          </h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#57534E] dark:text-[#A8A29E]">Harvest Subtotal</span>
              <span className="font-mono-num">{formatCents(totals.subtotalCents)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E] dark:text-[#A8A29E]">Platform & AI Operations Fee</span>
              <span className="font-mono-num">{formatCents(totals.platformFeeCents)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E] dark:text-[#A8A29E]">
                Local Delivery {currentUser?.proTier === 'buyer_pro' ? '(Buyer Pro Free)' : ''}
              </span>
              <span className="font-mono-num">{formatCents(totals.deliveryFeeCents)}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-[#E5E2DC] dark:border-[#28382E] font-semibold text-base">
              <span>Total Due</span>
              <span className="font-mono-num">{formatCents(totals.totalCents)}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#F8F7F4] dark:bg-[#1E2B23] text-xs space-y-1">
            <p className="font-semibold text-[#1B4332] dark:text-[#52B788]">
              Estimated CO₂ Avoided: {(totals.co2SavedGrams / 1000).toFixed(2)} kg CO₂e
            </p>
            <p className="text-[#57534E] dark:text-[#A8A29E]">
              92–96% of your harvest subtotal routes directly to the verified farms via split payout.
            </p>
          </div>

          {!currentUser ? (
            <div className="p-4 rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23] space-y-3">
              <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5F5F4]">
                Guest checkout requires quick verification
              </p>
              <button
                type="button"
                onClick={() => navigate('S02')}
                className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
              >
                Sign In or Create Account to Pay
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-2 border-t border-[#E5E2DC] dark:border-[#28382E]">
              <p className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
                Simulated Stripe Card Element
              </p>
              <div>
                <label className="block text-xs mb-1 text-[#57534E] dark:text-[#A8A29E]">Card Number</label>
                <input
                  type="text"
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1 text-[#57534E] dark:text-[#A8A29E]">Expiry</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#57534E] dark:text-[#A8A29E]">CVC</label>
                  <input
                    type="text"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateDecline}
                  onChange={(e) => setSimulateDecline(e.target.checked)}
                />
                <span>Simulate Stripe card decline (test error state)</span>
              </label>

              {errorMsg && (
                <p role="alert" className="text-xs text-[#DC2626] font-medium">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] hover:bg-[#2D6A4F] transition-colors disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Securing stock & processing...'
                    : `Pay ${formatCents(totals.totalCents)}`}
                </span>
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
