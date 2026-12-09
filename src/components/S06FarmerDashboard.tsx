import React, {useMemo, useState} from 'react';
import {CheckCircle2, Edit3, PlusCircle, Sparkles, Wand2, X} from 'lucide-react';
import {formatCents, getEffectivePriceCents, useApp} from '../context/AppContext';
import type {Product, ProductCategory} from '../types';

export function S06FarmerDashboard() {
  const {
    currentUser,
    farms,
    products,
    orders,
    navigate,
    upsertFarmerProduct,
    archiveFarmerProduct,
    advanceOrderStatus,
    connectStripeMock,
    generateAiListingCopy,
  } = useApp();

  const farm = useMemo(
    () => (currentUser ? farms.find((f) => f.ownerId === currentUser.id) ?? null : null),
    [farms, currentUser]
  );

  const farmProducts = useMemo(
    () => (farm ? products.filter((p) => p.farmId === farm.id && p.status !== 'archived') : []),
    [products, farm]
  );

  const farmOrders = useMemo(
    () => (farm ? orders.filter((o) => o.farmId === farm.id) : []),
    [orders, farm]
  );

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Vegetables');
  const [unit, setUnit] = useState('kg');
  const [priceDollars, setPriceDollars] = useState('5.50');
  const [stockQty, setStockQty] = useState('12');
  const [bestByHours, setBestByHours] = useState('48');
  const [practiceTag, setPracticeTag] = useState('USDA Organic');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [aiCopyLoading, setAiCopyLoading] = useState(false);

  const [codeInputs, setCodeInputs] = useState<Record<string, string>>({});
  const [orderErrors, setOrderErrors] = useState<Record<string, string>>({});

  if (!currentUser || currentUser.role !== 'farmer' || !farm) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold">Farmer Studio requires a Producer account</h1>
        <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
          Sign in with the Elena Rossi Farmer Pro demo account on the Auth screen to test full inventory, AI pricing, and payout features.
        </p>
        <button
          type="button"
          onClick={() => navigate('S02')}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] text-white"
        >
          Switch to Farmer Account
        </button>
      </div>
    );
  }

  const netEarningsCents = farmOrders
    .filter((o) => o.status !== 'disputed')
    .reduce((sum, o) => sum + (o.subtotalCents - o.platformFeeCents), 0);

  const openNewDrawer = () => {
    setEditingId(undefined);
    setTitle('');
    setCategory('Vegetables');
    setUnit('kg');
    setPriceDollars('5.50');
    setStockQty('12');
    setBestByHours('48');
    setPracticeTag('USDA Organic');
    setDescription('');
    setFormError('');
    setDrawerOpen(true);
  };

  const openEditDrawer = (p: Product) => {
    setEditingId(p.id);
    setTitle(p.title);
    setCategory(p.category);
    setUnit(p.unit);
    setPriceDollars((p.basePriceCents / 100).toFixed(2));
    setStockQty(String(p.stockQty));
    setBestByHours(String(p.bestByHours));
    setPracticeTag(p.practiceTag);
    setDescription(p.description);
    setFormError('');
    setDrawerOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const cents = Math.round(parseFloat(priceDollars) * 100);
    const qty = parseInt(stockQty, 10);
    const hours = parseInt(bestByHours, 10);
    if (Number.isNaN(cents) || cents < 50) {
      setFormError('Enter a valid price of at least $0.50.');
      return;
    }
    if (Number.isNaN(qty) || qty < 0) {
      setFormError('Stock quantity must be 0 or greater.');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Description must be at least 10 characters.');
      return;
    }
    const existing = editingId ? farmProducts.find((p) => p.id === editingId) : undefined;
    const res = upsertFarmerProduct({
      id: editingId,
      title: title.trim(),
      category,
      unit: unit.trim() || 'kg',
      basePriceCents: cents,
      rescueDiscountPct: existing?.rescueDiscountPct ?? 0,
      stockQty: qty,
      harvestDate: new Date().toISOString().slice(0, 10),
      bestByHours: Number.isNaN(hours) ? 48 : hours,
      practiceTag: practiceTag.trim() || 'Locally Grown',
      description: description.trim(),
      imageUrl: existing?.imageUrl,
      svgVariant: existing?.svgVariant ?? 'basil',
      status: qty > 0 ? 'active' : 'sold_out',
    });
    if (!res.ok) {
      setFormError(res.error || 'Unable to save harvest.');
      return;
    }
    setDrawerOpen(false);
  };

  const handleGenerateCopy = async () => {
    setAiCopyLoading(true);
    const text = await generateAiListingCopy(title, category, practiceTag);
    setDescription(text);
    setAiCopyLoading(false);
  };

  const handleConfirmPickup = (orderId: string) => {
    const code = codeInputs[orderId] || '';
    const res = advanceOrderStatus(orderId, 'completed', code);
    if (!res.ok) {
      setOrderErrors((prev) => ({...prev, [orderId]: res.error || 'Code mismatch'}));
    } else {
      setOrderErrors((prev) => ({...prev, [orderId]: ''}));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-24 md:pb-12">
      {/* Header & Quick AI Studio Jump */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            {farm.city} · KYC: {farm.kycStatus} · {currentUser.proTier === 'farmer_pro' ? 'Farmer Pro (4% Fee)' : 'Standard (8% Fee)'}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            {farm.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('S07')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788]"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Harvest & Pricing Studio</span>
          </button>
          <button
            type="button"
            onClick={openNewDrawer}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Harvest</span>
          </button>
        </div>
      </div>

      {/* Verification / Payout Banner if needed */}
      {(!farm.stripeConnected || farm.kycStatus !== 'verified') && (
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-[#F1EFE9] dark:bg-[#1E2B23] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-[#1C1917] dark:text-[#F5F5F4]">
            {farm.kycStatus === 'pending'
              ? 'Your farm profile is pending Admin KYC verification. Switch to Admin in Sign In to approve it.'
              : 'Link your Simulated Stripe Connect payout account to receive automated split transfers.'}
          </p>
          {!farm.stripeConnected && (
            <button
              type="button"
              onClick={() => connectStripeMock(farm.id)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#1B4332] text-white whitespace-nowrap"
            >
              Connect Stripe Express (Simulated)
            </button>
          )}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Net Earnings (After Commission)</p>
          <p className="font-mono-num text-2xl font-semibold text-[#1B4332] dark:text-[#52B788] mt-1">
            {formatCents(netEarningsCents)}
          </p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Active Harvest Listings</p>
          <p className="font-mono-num text-2xl font-semibold mt-1">{farmProducts.length}</p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Incoming / Open Orders</p>
          <p className="font-mono-num text-2xl font-semibold mt-1">
            {farmOrders.filter((o) => o.status !== 'completed').length}
          </p>
        </div>
      </div>

      {/* Incoming Orders Queue */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">Incoming Farm Orders</h2>
        {farmOrders.length === 0 ? (
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">No incoming orders yet.</p>
        ) : (
          <div className="space-y-3">
            {farmOrders.map((order) => (
              <div
                key={order.id}
                className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs font-mono-num text-[#57534E] dark:text-[#A8A29E]">
                    #{order.id} · {order.buyerName} · {order.fulfillmentType} ({order.fulfillmentSlot})
                  </p>
                  <p className="text-sm font-medium">
                    {order.items.map((it) => `${it.qty}× ${it.title}`).join(', ')}
                  </p>
                  <p className="text-xs font-mono-num text-[#1B4332] dark:text-[#52B788]">
                    Net Payout: {formatCents(order.subtotalCents - order.platformFeeCents)} · Status: {order.status}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {order.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(order.id, 'ready')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Ready for Pickup</span>
                    </button>
                  )}

                  {order.status === 'ready' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={`Code (${order.pickupCode})`}
                        value={codeInputs[order.id] || ''}
                        onChange={(e) => setCodeInputs((prev) => ({...prev, [order.id]: e.target.value}))}
                        className="w-32 px-2.5 py-1.5 text-xs font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                      />
                      <button
                        type="button"
                        onClick={() => handleConfirmPickup(order.id)}
                        className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
                      >
                        Confirm Handoff
                      </button>
                    </div>
                  )}

                  {orderErrors[order.id] && (
                    <p className="text-xs text-[#DC2626] w-full">{orderErrors[order.id]}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Product Inventory Table */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">Harvest Inventory</h2>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5E2DC] dark:border-[#28382E] text-xs text-[#57534E] dark:text-[#A8A29E]">
              <tr>
                <th className="py-3 px-4 font-medium">Harvest</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium text-right">Price</th>
                <th className="py-3 px-4 font-medium text-right">Surplus %</th>
                <th className="py-3 px-4 font-medium text-right">Stock</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC] dark:divide-[#28382E]">
              {farmProducts.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8F7F4]/60 dark:hover:bg-[#1E2B23]/60">
                  <td className="py-3 px-4 font-medium">{p.title}</td>
                  <td className="py-3 px-4 text-xs text-[#57534E] dark:text-[#A8A29E]">{p.category}</td>
                  <td className="py-3 px-4 text-right font-mono-num">
                    {formatCents(getEffectivePriceCents(p))} / {p.unit}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#B45309] dark:text-[#F59E0B]">
                    {p.rescueDiscountPct > 0 ? `-${p.rescueDiscountPct}%` : '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num">{p.stockQty}</td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditDrawer(p)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => archiveFarmerProduct(p.id)}
                      className="text-xs text-[#57534E] hover:text-[#DC2626]"
                    >
                      Archive
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Harvest Slide-over Modal */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
        >
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-md bg-white dark:bg-[#16201A] h-full overflow-y-auto p-6 space-y-4 border-l border-[#E5E2DC] dark:border-[#28382E]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">
                {editingId ? 'Edit Harvest Batch' : 'Publish New Harvest'}
              </h3>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close drawer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">Harvest Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Organic Sun Gold Cherry Tomatoes"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                >
                  <option>Vegetables</option>
                  <option>Fruits & Berries</option>
                  <option>Herbs & Greens</option>
                  <option>Honey & Pantry</option>
                  <option>Eggs & Dairy</option>
                  <option>Artisan Bakery</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Unit</label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={priceDollars}
                  onChange={(e) => setPriceDollars(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Stock Qty</label>
                <input
                  type="number"
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Shelf-Life (h)</label>
                <input
                  type="number"
                  value={bestByHours}
                  onChange={(e) => setBestByHours(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">Farming Practice</label>
              <input
                type="text"
                value={practiceTag}
                onChange={(e) => setPracticeTag(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-[#57534E]">Description</label>
                <button
                  type="button"
                  onClick={handleGenerateCopy}
                  disabled={aiCopyLoading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332] dark:text-[#52B788]"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{aiCopyLoading ? 'Writing...' : 'Auto-Write (Simulated AI)'}</span>
                </button>
              </div>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
              />
            </div>

            {formError && <p className="text-xs text-[#DC2626] font-medium">{formError}</p>}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
            >
              {editingId ? 'Save Changes' : 'Publish Harvest'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
