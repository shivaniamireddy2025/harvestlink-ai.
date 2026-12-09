import {useMemo, useState} from 'react';
import {MapPin, Search, SlidersHorizontal, ShoppingBag, ArrowRight, RotateCcw} from 'lucide-react';
import {HERO_IMAGE_PATH} from '../data/mockData';
import {formatCents, getEffectivePriceCents, useApp} from '../context/AppContext';
import {ProductMedia} from './BotanicalArtwork';
import type {ProductCategory} from '../types';

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Vegetables',
  'Fruits & Berries',
  'Herbs & Greens',
  'Honey & Pantry',
  'Eggs & Dairy',
  'Artisan Bakery',
];

export function S01Marketplace() {
  const {products, farms, navigate, addToCart, pushToast, currentUser} = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(50);
  const [surplusOnly, setSurplusOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'distance' | 'price_asc' | 'discount'>('distance');
  const [postalInput, setPostalInput] = useState(currentUser?.postalCode || '78704');
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [heroError, setHeroError] = useState(false);

  const activeProducts = useMemo(() => {
    return products
      .filter((p) => p.status === 'active')
      .map((p) => {
        const farm = farms.find((f) => f.id === p.farmId);
        return {product: p, farm};
      })
      .filter(({farm}) => farm && farm.kycStatus === 'verified')
      .filter(({product, farm}) => {
        if (selectedCategory !== 'All' && product.category !== selectedCategory) return false;
        if (surplusOnly && product.rescueDiscountPct <= 0) return false;
        if (farm && farm.distanceKm > maxRadiusKm) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          const match =
            product.title.toLowerCase().includes(q) ||
            product.category.toLowerCase().includes(q) ||
            product.practiceTag.toLowerCase().includes(q) ||
            (farm?.name.toLowerCase().includes(q) ?? false);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') {
          return getEffectivePriceCents(a.product) - getEffectivePriceCents(b.product);
        }
        if (sortBy === 'discount') {
          return b.product.rescueDiscountPct - a.product.rescueDiscountPct;
        }
        return (a.farm?.distanceKm ?? 99) - (b.farm?.distanceKm ?? 99);
      });
  }, [products, farms, selectedCategory, surplusOnly, maxRadiusKm, searchQuery, sortBy]);

  const handleUseLocation = async () => {
    setGeoError('');
    if (!/^\d{5}$/.test(postalInput.trim())) {
      setGeoError('Enter a valid 5-digit postal code (e.g. 78704).');
      return;
    }
    setGeoLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    setGeoLoading(false);
    pushToast('info', `Simulated Geolocation: Centered within ${maxRadiusKm} km of ${postalInput.trim()}.`);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setMaxRadiusKm(50);
    setSurplusOnly(false);
    setSortBy('distance');
    setGeoError('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 pb-24 md:pb-12">
      {/* Section 1: Storefront Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl overflow-hidden">
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#57534E] dark:text-[#A8A29E]">
              Austin Metro Corridor · Verified Local Harvests · Direct Split Payouts
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.15] text-[#1C1917] dark:text-[#F5F5F4] text-balance">
              Farm-fresh harvests straight from soil to table.
            </h1>
            <p className="text-base text-[#57534E] dark:text-[#A8A29E] max-w-xl leading-relaxed">
              Browse verified regional growers, rescue surplus produce before spoilage with AI-assisted markdowns, and track real food miles saved on every order.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSurplusOnly(true);
                document.getElementById('catalog-grid')?.scrollIntoView({behavior: 'smooth'});
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] hover:bg-[#2D6A4F] dark:hover:bg-[#74C69D] transition-colors whitespace-nowrap"
            >
              <span>Explore Surplus Drops</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate(currentUser?.role === 'farmer' ? 'S06' : 'S02')}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold border border-[#E5E2DC] dark:border-[#28382E] text-[#1C1917] dark:text-[#F5F5F4] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors whitespace-nowrap"
            >
              {currentUser?.role === 'farmer' ? 'Open Farm Studio' : 'Sell on HarvestLink'}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E5E2DC] dark:border-[#28382E]">
            <div>
              <p className="font-mono-num text-lg font-semibold text-[#1C1917] dark:text-[#F5F5F4]">1,480 mi</p>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Avg. freight avoided</p>
            </div>
            <div>
              <p className="font-mono-num text-lg font-semibold text-[#1C1917] dark:text-[#F5F5F4]">92–96%</p>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Net share to farmers</p>
            </div>
            <div>
              <p className="font-mono-num text-lg font-semibold text-[#1C1917] dark:text-[#F5F5F4]">24–36h</p>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Harvest-to-table window</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 min-h-[260px] bg-[#EFECE5] dark:bg-[#1B261F]">
          {!heroError ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="Sunlit organic farm crates filled with freshly harvested heirloom tomatoes and greens"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-10 text-center text-sm text-[#57534E] dark:text-[#A8A29E]">
              Green Valley Regenerative Harvest Corridor
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Search, Location & Filter Bar */}
      <section aria-label="Marketplace filters" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#57534E] dark:text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tomatoes, honey, organic farms..."
              aria-label="Search harvests or farms"
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-[#F5F5F4] placeholder:text-[#57534E]/70 focus:outline-2 focus:outline-[#1B4332]"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <div className="relative flex-1">
              <MapPin className="w-4 h-4 text-[#57534E] dark:text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={postalInput}
                onChange={(e) => setPostalInput(e.target.value)}
                maxLength={5}
                aria-label="Postal code"
                className="w-full pl-9 pr-3 py-2.5 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-[#F5F5F4]"
              />
            </div>
            <select
              value={maxRadiusKm}
              onChange={(e) => setMaxRadiusKm(Number(e.target.value))}
              aria-label="Radius in kilometers"
              className="px-3 py-2.5 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-[#F5F5F4]"
            >
              <option value={15}>15 km</option>
              <option value={25}>25 km</option>
              <option value={50}>50 km</option>
              <option value={100}>100 km</option>
            </select>
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={geoLoading}
              className="px-3.5 py-2.5 text-sm font-medium rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] hover:border-[#1B4332] whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {geoLoading ? 'Locating...' : 'Update'}
            </button>
          </div>

          <div className="md:col-span-3 flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setSurplusOnly((s) => !s)}
              className={`px-3.5 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                surplusOnly
                  ? 'border-[#B45309] bg-[#B45309] text-white dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0E1511]'
                  : 'border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-[#F5F5F4]'
              }`}
            >
              Surplus Rescue Only
            </button>

            <div className="inline-flex items-center gap-1.5 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-lg px-2.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#57534E]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="py-2.5 text-sm bg-transparent text-[#1C1917] dark:text-[#F5F5F4] focus:outline-none"
              >
                <option value="distance">Nearest</option>
                <option value="price_asc">Lowest Price</option>
                <option value="discount">Highest Rescue %</option>
              </select>
            </div>
          </div>
        </div>

        {geoError && (
          <p role="alert" className="text-xs text-[#DC2626]">
            {geoError}
          </p>
        )}

        {/* Interactive Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]'
                    : 'bg-[#F1EFE9] dark:bg-[#1E2B23] text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Harvest Catalog Grid */}
      <section id="catalog-grid" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            Available Local Harvests
          </h2>
          <p aria-live="polite" className="text-sm text-[#57534E] dark:text-[#A8A29E] font-mono-num">
            {activeProducts.length} listing{activeProducts.length === 1 ? '' : 's'}
          </p>
        </div>

        {geoLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EFECE5] dark:bg-[#1E2B23]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/2 bg-[#EFECE5] dark:bg-[#1E2B23] rounded" />
                  <div className="h-5 w-3/4 bg-[#EFECE5] dark:bg-[#1E2B23] rounded" />
                  <div className="h-9 w-full bg-[#EFECE5] dark:bg-[#1E2B23] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : activeProducts.length === 0 ? (
          <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-12 text-center space-y-4">
            <p className="font-display text-xl text-[#1C1917] dark:text-[#F5F5F4]">
              No harvests match those filters within {maxRadiusKm} km.
            </p>
            <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
              Try expanding your distance radius or clearing the surplus rescue filter.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeProducts.map(({product, farm}) => {
              const effectivePrice = getEffectivePriceCents(product);
              return (
                <article
                  key={product.id}
                  className="group border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => navigate('S03', {productId: product.id})}
                      className="block w-full aspect-[4/3] overflow-hidden bg-[#EFECE5] dark:bg-[#1B261F] text-left"
                    >
                      <ProductMedia product={product} className="group-hover:scale-[1.02] transition-transform duration-300" />
                    </button>

                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
                        <span className="truncate">
                          {product.category} · {farm?.distanceKm ?? 0} km · {product.practiceTag}
                        </span>
                        {product.rescueDiscountPct > 0 && (
                          <span className="font-mono-num font-semibold text-[#B45309] dark:text-[#F59E0B] whitespace-nowrap shrink-0">
                            -{product.rescueDiscountPct}% Rescue
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate('S03', {productId: product.id})}
                        className="text-left block w-full"
                      >
                        <h3 className="text-base font-semibold text-[#1C1917] dark:text-[#F5F5F4] group-hover:text-[#1B4332] dark:group-hover:text-[#52B788] transition-colors line-clamp-1">
                          {product.title}
                        </h3>
                      </button>

                      <p className="text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
                        {farm?.name} · Picked {product.harvestDate}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-[#E5E2DC]/60 dark:border-[#28382E]/60">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono-num text-base font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                          {formatCents(effectivePrice)}
                        </span>
                        {product.rescueDiscountPct > 0 && (
                          <span className="font-mono-num text-xs line-through text-[#57534E] dark:text-[#A8A29E]">
                            {formatCents(product.basePriceCents)}
                          </span>
                        )}
                        <span className="text-xs text-[#57534E] dark:text-[#A8A29E]">/ {product.unit}</span>
                      </div>
                      <p className="text-xs text-[#57534E] dark:text-[#A8A29E] font-mono-num">
                        {product.stockQty} left
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={product.stockQty <= 0}
                      onClick={() => addToCart(product.id, 1)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] hover:bg-[#2D6A4F] dark:hover:bg-[#74C69D] transition-colors whitespace-nowrap shrink-0 disabled:opacity-40"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{product.stockQty > 0 ? 'Add' : 'Sold Out'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
