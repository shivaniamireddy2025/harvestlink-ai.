import React, {useMemo, useState} from 'react';
import {ChevronDown, Send} from 'lucide-react';
import {SUPPORT_FAQS} from '../data/mockData';
import {useApp} from '../context/AppContext';
import type {Dispute} from '../types';

export function S11Support() {
  const {currentUser, orders, disputes, prefilledOrderIdForSupport, submitDispute, navigate} = useApp();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const userOrders = useMemo(
    () => (currentUser ? orders.filter((o) => o.buyerId === currentUser.id) : []),
    [orders, currentUser]
  );

  const [orderId, setOrderId] = useState(prefilledOrderIdForSupport || userOrders[0]?.id || '');
  const [category, setCategory] = useState<Dispute['category']>('Damaged Produce');
  const [reason, setReason] = useState('');
  const [evidenceSummary, setEvidenceSummary] = useState('photo_crate_issue.jpg');
  const [error, setError] = useState('');

  const myDisputes = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return disputes;
    return disputes.filter((d) => d.buyerId === currentUser.id);
  }, [disputes, currentUser]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = submitDispute({orderId, category, reason, evidenceSummary});
    if (!res.ok) {
      setError(res.error || 'Could not submit claim.');
      return;
    }
    setReason('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 pb-24 md:pb-12">
      <div>
        <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">48-Hour Perishable Freshness Guarantee</p>
        <h1 className="font-display text-3xl font-semibold">Help, Support & Dispute Center</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* FAQ Accordion */}
        <div className="lg:col-span-6 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-3">
          <h2 className="font-display text-xl font-semibold">Frequently Asked Questions</h2>
          <div className="divide-y divide-[#E5E2DC] dark:divide-[#28382E]">
            {SUPPORT_FAQS.map((item, idx) => {
              const expanded = openFaqIdx === idx;
              return (
                <div key={item.q} className="py-3 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenFaqIdx(expanded ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold py-1"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {expanded && (
                    <p className="mt-2 text-sm text-[#57534E] dark:text-[#A8A29E] leading-relaxed">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Dispute Submission */}
        <div className="lg:col-span-6 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold">Report an Order Issue</h2>
          {!currentUser ? (
            <div className="space-y-3">
              <p className="text-sm text-[#57534E]">Sign in to submit or track perishable order claims.</p>
              <button
                type="button"
                onClick={() => navigate('S02')}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#1B4332] text-white"
              >
                Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Order</label>
                  <select
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  >
                    {userOrders.length === 0 && <option value="">No orders found</option>}
                    {userOrders.map((o) => (
                      <option key={o.id} value={o.id}>
                        #{o.id} · {o.farmName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Issue Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Dispute['category'])}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                  >
                    <option>Damaged Produce</option>
                    <option>Missing Item</option>
                    <option>No-Show Pickup</option>
                    <option>Payout Question</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Evidence Attachment Label (Simulated Upload)
                </label>
                <input
                  type="text"
                  value={evidenceSummary}
                  onChange={(e) => setEvidenceSummary(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">
                  Issue Description (min 15 characters)
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe which items were damaged or missing..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>

              {error && <p className="text-xs text-[#DC2626] font-medium">{error}</p>}

              <button
                type="submit"
                disabled={userOrders.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
                <span>Submit Claim</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Active Tickets */}
      {currentUser && myDisputes.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold">Your Active & Past Claims</h2>
          <div className="space-y-3">
            {myDisputes.map((d) => (
              <div
                key={d.id}
                className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-mono-num text-[#57534E]">
                    {d.id} · Order #{d.orderId} · {d.category}
                  </p>
                  <p className="text-sm font-medium mt-0.5">{d.reason}</p>
                  {d.adminNote && <p className="text-xs text-[#1B4332] dark:text-[#52B788] mt-1">Ops Note: {d.adminNote}</p>}
                </div>
                <span className="text-xs font-semibold capitalize px-3 py-1 rounded-md bg-[#F1EFE9] dark:bg-[#1E2B23]">
                  {d.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
