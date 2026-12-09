import {useMemo, useState} from 'react';
import {Download} from 'lucide-react';
import {useApp} from '../context/AppContext';

const MONTHLY_IMPACT = [
  {month: 'Jul', co2Kg: 4.2},
  {month: 'Aug', co2Kg: 6.8},
  {month: 'Sep', co2Kg: 8.1},
  {month: 'Oct', co2Kg: 9.4},
  {month: 'Nov', co2Kg: 11.2},
  {month: 'Dec', co2Kg: 13.6},
];

export function S09ImpactLedger() {
  const {currentUser, orders, pushToast} = useApp();
  const [timeframe, setTimeframe] = useState<'30d' | '6m' | 'all'>('all');

  const relevantOrders = useMemo(() => {
    if (!currentUser) return orders;
    if (currentUser.role === 'farmer') return orders;
    return orders.filter((o) => o.buyerId === currentUser.id);
  }, [orders, currentUser]);

  const metrics = useMemo(() => {
    let co2Grams = 0;
    let foodMiles = 0;
    let totalUnits = 0;
    const farmSet = new Set<string>();
    for (const o of relevantOrders) {
      farmSet.add(o.farmId);
      for (const it of o.items) {
        co2Grams += it.co2SavedGrams;
        foodMiles += it.foodMilesSaved;
        totalUnits += it.qty;
      }
    }
    return {
      co2Kg: (co2Grams / 1000).toFixed(1),
      foodMiles: foodMiles.toLocaleString(),
      totalUnits,
      farmsSupported: farmSet.size,
    };
  }, [relevantOrders]);

  const handleDownloadCsv = () => {
    const rows = [
      'OrderID,FarmName,TotalUSD,Status,CreatedAt',
      ...relevantOrders.map(
        (o) => `${o.id},"${o.farmName}",${(o.totalCents / 100).toFixed(2)},${o.status},${o.createdAt}`
      ),
    ];
    const blob = new Blob([rows.join('\n')], {type: 'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'HarvestLink_Sustainability_Impact.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'Sustainability impact CSV downloaded.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            Verified Food-Mile & Spoilage Avoidance Ledger
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            Sustainability Impact Ledger
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1EFE9] dark:bg-[#1E2B23]">
            {(['30d', '6m', 'all'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 text-xs font-medium rounded-md uppercase ${
                  timeframe === tf
                    ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                    : 'text-[#57534E]'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">CO₂e Avoided</p>
          <p className="font-mono-num text-2xl font-semibold text-[#16A34A] dark:text-[#52B788] mt-1">
            {metrics.co2Kg} kg
          </p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Freight Miles Cut</p>
          <p className="font-mono-num text-2xl font-semibold mt-1">{metrics.foodMiles} mi</p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Local Units Sourced</p>
          <p className="font-mono-num text-2xl font-semibold mt-1">{metrics.totalUnits}</p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Regional Farms Backed</p>
          <p className="font-mono-num text-2xl font-semibold mt-1">{metrics.farmsSupported}</p>
        </div>
      </div>

      <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Monthly CO₂e Savings Trajectory (kg)</h2>
          <span className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            Compared against 1,500-mile conventional cold-chain freight
          </span>
        </div>

        <div className="grid grid-cols-6 gap-4 items-end h-48 pt-4">
          {MONTHLY_IMPACT.map((m) => (
            <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end">
              <span className="font-mono-num text-xs text-[#57534E] dark:text-[#A8A29E]">{m.co2Kg}</span>
              <div
                style={{height: `${Math.min(100, (m.co2Kg / 15) * 100)}%`}}
                className="w-full max-w-[44px] rounded-t-md bg-[#1B4332] dark:bg-[#52B788]"
              />
              <span className="text-xs font-medium">{m.month}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
