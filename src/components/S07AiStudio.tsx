import React, {useMemo, useState} from 'react';
import {ArrowLeft, Sparkles, Zap} from 'lucide-react';
import {formatCents, useApp} from '../context/AppContext';

const DEMAND_FORECAST = [
  {day: 'Thu', demandIndex: 68, category: 'Heirloom Tomatoes'},
  {day: 'Fri', demandIndex: 84, category: 'Leafy Greens'},
  {day: 'Sat', demandIndex: 96, category: 'All Local Produce'},
  {day: 'Sun', demandIndex: 88, category: 'Strawberries & Honey'},
  {day: 'Mon', demandIndex: 54, category: 'Root & Pantry'},
  {day: 'Tue', demandIndex: 62, category: 'Microgreens'},
  {day: 'Wed', demandIndex: 74, category: 'Sweet Corn'},
];

export function S07AiStudio() {
  const {currentUser, farms, products, aiForecasts, runAiSurplusAnalysis, applyAiSurplusDiscount, navigate} = useApp();

  const farm = useMemo(
    () => (currentUser ? farms.find((f) => f.ownerId === currentUser.id) ?? null : null),
    [farms, currentUser]
  );

  const farmProducts = useMemo(
    () => (farm ? products.filter((p) => p.farmId === farm.id && p.status === 'active') : []),
    [products, farm]
  );

  const [selectedProductId, setSelectedProductId] = useState(farmProducts[0]?.id || '');
  const [floorDollars, setFloorDollars] = useState('4.50');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTable, setShowTable] = useState(false);

  if (!currentUser || currentUser.role !== 'farmer' || !farm) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold">AI Harvest Studio is for Verified Farmers</h1>
        <button
          type="button"
          onClick={() => navigate('S02')}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] text-white"
        >
          Switch to Farmer Demo Account
        </button>
      </div>
    );
  }

  const activeProduct = farmProducts.find((p) => p.id === selectedProductId) ?? farmProducts[0];

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!activeProduct) return;
    const floorCents = Math.round(parseFloat(floorDollars) * 100);
    if (Number.isNaN(floorCents)) {
      setError('Enter a valid floor price in dollars.');
      return;
    }
    setLoading(true);
    const res = await runAiSurplusAnalysis(activeProduct.id, floorCents);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Analysis failed.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('S06')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Farm Studio</span>
          </button>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            AI Harvest & Surplus Pricing Studio
          </h1>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            Simulated Gemini 2.5 Flash Advisor · Floor-Price Guardrails Enforced
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Surplus Pricing Simulator */}
        <form
          onSubmit={handleRunAnalysis}
          className="lg:col-span-5 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold">Run Surplus Rescue Analysis</h2>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            Select an active batch and set your minimum acceptable floor price. The AI suggests an urgency markdown and strictly clamps it to protect your margin.
          </p>

          <div>
            <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
              Harvest Batch
            </label>
            <select
              value={activeProduct?.id || ''}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
            >
              {farmProducts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({formatCents(p.basePriceCents)} · {p.stockQty} left · {p.bestByHours}h window)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mb-1">
              Minimum Floor Price ($ per {activeProduct?.unit || 'unit'})
            </label>
            <input
              type="number"
              step="0.01"
              value={floorDollars}
              onChange={(e) => setFloorDollars(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
            />
          </div>

          {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading || !activeProduct}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? 'Analyzing demand & shelf-life...' : 'Generate Rescue Price'}</span>
          </button>
        </form>

        {/* Right: 7-Day Demand Chart + Accessibility Table */}
        <div className="lg:col-span-7 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold">7-Day Regional Demand Forecast</h2>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                Austin 25 km buyer search & basket velocity index (Simulated)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTable((s) => !s)}
              className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline"
            >
              {showTable ? 'Show Chart' : 'Show Data Table'}
            </button>
          </div>

          {!showTable ? (
            <div className="grid grid-cols-7 gap-3 items-end h-48 pt-4">
              {DEMAND_FORECAST.map((d) => (
                <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono-num text-xs text-[#57534E] dark:text-[#A8A29E]">
                    {d.demandIndex}
                  </span>
                  <div
                    style={{height: `${d.demandIndex}%`}}
                    className="w-full max-w-[38px] rounded-t-md bg-[#1B4332] dark:bg-[#52B788] transition-all"
                    title={`${d.day}: ${d.demandIndex}/100 (${d.category})`}
                  />
                  <span className="text-xs font-medium">{d.day}</span>
                </div>
              ))}
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="border-b border-[#E5E2DC] dark:border-[#28382E] text-xs text-[#57534E]">
                <tr>
                  <th className="py-2">Day</th>
                  <th className="py-2">Top Searched Category</th>
                  <th className="py-2 text-right">Demand Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DC] dark:divide-[#28382E]">
                {DEMAND_FORECAST.map((d) => (
                  <tr key={d.day}>
                    <td className="py-2 font-medium">{d.day}</td>
                    <td className="py-2 text-[#57534E] dark:text-[#A8A29E]">{d.category}</td>
                    <td className="py-2 text-right font-mono-num">{d.demandIndex} / 100</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Generated Recommendations History */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold">AI Surplus Recommendations</h2>
        <div className="space-y-3">
          {aiForecasts.map((fc) => {
            const prod = products.find((p) => p.id === fc.productId);
            if (!prod) return null;
            return (
              <div
                key={fc.id}
                className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <p className="text-xs font-mono-num text-[#B45309] dark:text-[#F59E0B]">
                    -{fc.clampedDiscountPct}% Rescue Price ({formatCents(fc.finalPriceCents)} / {prod.unit}) · Est. Sell-Through{' '}
                    {Math.round(fc.predictedSellThrough * 100)}%
                  </p>
                  <h3 className="font-semibold text-base">{prod.title}</h3>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{fc.rationale}</p>
                </div>

                <button
                  type="button"
                  disabled={fc.applied}
                  onClick={() => applyAiSurplusDiscount(fc.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                    fc.applied
                      ? 'bg-[#F1EFE9] dark:bg-[#1E2B23] text-[#57534E] cursor-default'
                      : 'bg-[#B45309] dark:bg-[#F59E0B] text-white dark:text-[#0E1511]'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{fc.applied ? 'Applied & Buyers Alerted' : 'Apply & Alert Nearby Buyers'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
