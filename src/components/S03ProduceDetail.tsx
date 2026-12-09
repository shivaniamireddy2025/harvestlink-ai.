import {useMemo, useState} from 'react';
import {ArrowLeft, Heart, MessageSquare, Minus, Plus, ShoppingBag, Sparkles, Star} from 'lucide-react';
import {formatCents, getEffectivePriceCents, useApp} from '../context/AppContext';
import {ProductMedia} from './BotanicalArtwork';

export function S03ProduceDetail() {
  const {
    products,
    farms,
    reviews,
    selectedProductId,
    navigate,
    addToCart,
    toggleSaveFarm,
    openConversationWithFarm,
    currentUser,
  } = useApp();

  const product = products.find((p) => p.id === selectedProductId) ?? products[0];
  const farm = farms.find((f) => f.id === product?.farmId);
  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product?.id),
    [reviews, product?.id]
  );

  const [qty, setQty] = useState(1);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTips, setAiTips] = useState<string[] | null>(null);

  if (!product || !farm) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-lg">Product not found.</p>
        <button
          type="button"
          onClick={() => navigate('S01')}
          className="px-4 py-2 rounded-lg bg-[#1B4332] text-white text-sm font-semibold"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  const effectivePrice = getEffectivePriceCents(product);
  const isSaved = currentUser?.savedFarmIds.includes(farm.id) ?? false;

  const handleLoadAiTips = async () => {
    setAiLoading(true);
    await new Promise((r) => setTimeout(r, 550));
    setAiTips([
      `Storage: Keep ${product.title.toLowerCase()} out of direct sunlight; consume within ${product.bestByHours} hours for peak aroma.`,
      `Seasonal Prep: Pair with cold-pressed olive oil, flaky sea salt, and fresh garden herbs—zero heavy sauces needed.`,
      `Zero-Waste Tip: Any softer pieces can be roasted at 400°F for 25 minutes into a bright freezer-ready stock or preserve.`,
    ]);
    setAiLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 pb-24 md:pb-12">
      <button
        type="button"
        onClick={() => navigate('S01')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Marketplace</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 border border-[#E5E2DC] dark:border-[#28382E] rounded-xl overflow-hidden bg-[#EFECE5] dark:bg-[#1B261F] aspect-[4/3]">
          <ProductMedia product={product} />
        </div>

        <div className="lg:col-span-5 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-5">
          <div className="space-y-2">
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              {product.category} · {product.practiceTag} · {farm.distanceKm} km away
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4] text-balance">
              {product.title}
            </h1>
            <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
              Grown by <span className="font-medium text-[#1C1917] dark:text-[#F5F5F4]">{farm.name}</span> ({farm.city})
            </p>
          </div>

          <div className="flex items-baseline gap-3 pt-2 border-t border-[#E5E2DC] dark:border-[#28382E]">
            <span className="font-mono-num text-2xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
              {formatCents(effectivePrice)}
            </span>
            {product.rescueDiscountPct > 0 && (
              <>
                <span className="font-mono-num text-sm line-through text-[#57534E] dark:text-[#A8A29E]">
                  {formatCents(product.basePriceCents)}
                </span>
                <span className="font-mono-num text-xs font-semibold text-[#B45309] dark:text-[#F59E0B]">
                  Save {product.rescueDiscountPct}% (Surplus Rescue)
                </span>
              </>
            )}
            <span className="text-sm text-[#57534E] dark:text-[#A8A29E]">/ {product.unit}</span>
          </div>

          <p className="text-sm text-[#1C1917] dark:text-[#E7E5E4] leading-relaxed">{product.description}</p>

          <div className="grid grid-cols-2 gap-3 text-xs bg-[#F8F7F4] dark:bg-[#1E2B23] p-3.5 rounded-lg">
            <div>
              <p className="text-[#57534E] dark:text-[#A8A29E]">Harvested</p>
              <p className="font-mono-num font-medium text-[#1C1917] dark:text-[#F5F5F4]">{product.harvestDate}</p>
            </div>
            <div>
              <p className="text-[#57534E] dark:text-[#A8A29E]">Available Stock</p>
              <p className="font-mono-num font-medium text-[#1C1917] dark:text-[#F5F5F4]">
                {product.stockQty} {product.unit}
              </p>
            </div>
            <div>
              <p className="text-[#57534E] dark:text-[#A8A29E]">CO₂ Saved / Unit</p>
              <p className="font-mono-num font-medium text-[#16A34A] dark:text-[#52B788]">
                {product.co2SavedGramsPerUnit} g
              </p>
            </div>
            <div>
              <p className="text-[#57534E] dark:text-[#A8A29E]">Freight Avoided</p>
              <p className="font-mono-num font-medium text-[#1C1917] dark:text-[#F5F5F4]">
                {product.foodMilesSavedPerUnit} mi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center border border-[#E5E2DC] dark:border-[#28382E] rounded-lg">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-2.5 hover:bg-[#F1EFE9] dark:hover:bg-[#1E2B23] rounded-l-lg"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-mono-num text-sm font-semibold">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stockQty), q + 1))}
                className="p-2.5 hover:bg-[#F1EFE9] dark:hover:bg-[#1E2B23] rounded-r-lg"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stockQty <= 0}
              onClick={() => addToCart(product.id, qty)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] hover:bg-[#2D6A4F] dark:hover:bg-[#74C69D] transition-colors disabled:opacity-40"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{product.stockQty > 0 ? `Add ${qty} to Basket` : 'Sold Out'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => openConversationWithFarm(farm.id)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-[#E5E2DC] dark:border-[#28382E] hover:border-[#1B4332]"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Message Farm</span>
            </button>
            <button
              type="button"
              onClick={() => toggleSaveFarm(farm.id)}
              className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                isSaved
                  ? 'border-[#1B4332] bg-[#1B4332]/10 text-[#1B4332] dark:border-[#52B788] dark:text-[#52B788]'
                  : 'border-[#E5E2DC] dark:border-[#28382E]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Farm Saved' : 'Save Farm'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Provenance, Simulated AI Tips & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
              AI Kitchen & Storage Assistant
            </h2>
            <span className="text-xs text-[#57534E] dark:text-[#A8A29E]">Simulated Gemini AI</span>
          </div>
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
            Get tailored storage instructions and zero-waste culinary ideas for this exact harvest batch.
          </p>
          {!aiTips ? (
            <button
              type="button"
              onClick={handleLoadAiTips}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border border-[#1B4332] dark:border-[#52B788] text-[#1B4332] dark:text-[#52B788] hover:bg-[#1B4332]/5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{aiLoading ? 'Generating harvest tips...' : 'Get AI Storage & Recipe Tips'}</span>
            </button>
          ) : (
            <ul className="space-y-2.5 text-sm text-[#1C1917] dark:text-[#E7E5E4] pt-2 border-t border-[#E5E2DC] dark:border-[#28382E]">
              {aiTips.map((tip, i) => (
                <li key={i} className="leading-relaxed">
                  {tip}
                </li>
              ))}
            </ul>
          )}

          <div className="pt-4 border-t border-[#E5E2DC] dark:border-[#28382E] space-y-1.5">
            <h3 className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">Farm Story & Pickup</h3>
            <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{farm.story}</p>
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              Pickup: {farm.pickupAddress} · {farm.pickupWindow}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
              Buyer Reviews
            </h2>
            <span className="text-xs font-mono-num text-[#57534E] dark:text-[#A8A29E]">
              {farm.rating.toFixed(1)} / 5.0 ({farm.reviewCount} farm reviews)
            </span>
          </div>

          {productReviews.length === 0 ? (
            <p className="text-sm text-[#57534E] dark:text-[#A8A29E] py-4">
              No reviews yet for this seasonal batch. Leave a rating after your first pickup!
            </p>
          ) : (
            <div className="divide-y divide-[#E5E2DC] dark:divide-[#28382E]">
              {productReviews.map((rev) => (
                <div key={rev.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C1917] dark:text-[#F5F5F4]">{rev.authorName}</span>
                    <span className="inline-flex items-center gap-1 font-mono-num text-[#B45309] dark:text-[#F59E0B]">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {rev.rating}.0 · {rev.createdAt}
                    </span>
                  </div>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
