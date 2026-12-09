import {useMemo, useState} from 'react';
import {CheckCircle, FileSpreadsheet, RotateCcw, XCircle} from 'lucide-react';
import {formatCents, useApp} from '../context/AppContext';

export function S12AdminConsole() {
  const {
    currentUser,
    farms,
    products,
    orders,
    disputes,
    users,
    verifyFarmKyc,
    resolveDisputeAdmin,
    toggleListingModeration,
    navigate,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<'farms' | 'disputes' | 'listings' | 'ledger'>('farms');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [refundInputs, setRefundInputs] = useState<Record<string, string>>({});
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  const kpis = useMemo(() => {
    const gmvCents = orders.reduce((s, o) => s + o.subtotalCents, 0);
    const commissionCents = orders.reduce((s, o) => s + o.platformFeeCents, 0);
    const pendingFarms = farms.filter((f) => f.kycStatus === 'pending').length;
    const openDisputes = disputes.filter((d) => d.status === 'open').length;
    return {gmvCents, commissionCents, pendingFarms, openDisputes};
  }, [orders, farms, disputes]);

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold">Admin Operations requires Administrator access</h1>
        <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
          Switch to the Priya Nair (Ops Admin) demo account in Sign In to verify farms, arbitrate disputes, and inspect commission ledgers.
        </p>
        <button
          type="button"
          onClick={() => navigate('S02')}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] text-white"
        >
          Switch to Admin Account
        </button>
      </div>
    );
  }

  const handleExportLedger = () => {
    const rows = [
      'OrderID,Buyer,Farm,SubtotalUSD,CommissionUSD,Status',
      ...orders.map(
        (o) =>
          `${o.id},"${o.buyerName}","${o.farmName}",${(o.subtotalCents / 100).toFixed(2)},${(
            o.platformFeeCents / 100
          ).toFixed(2)},${o.status}`
      ),
    ];
    const blob = new Blob([rows.join('\n')], {type: 'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'HarvestLink_Commission_Ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'Platform commission ledger CSV exported.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Operations & Trust Governance</p>
          <h1 className="font-display text-3xl font-semibold">Admin Operations Console</h1>
        </div>
        <button
          type="button"
          onClick={handleExportLedger}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] w-fit"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Commission CSV</span>
        </button>
      </div>

      {/* KPI Header */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E]">Platform GMV</p>
          <p className="font-mono-num text-2xl font-semibold mt-1">{formatCents(kpis.gmvCents)}</p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E]">Commission Earned</p>
          <p className="font-mono-num text-2xl font-semibold text-[#1B4332] dark:text-[#52B788] mt-1">
            {formatCents(kpis.commissionCents)}
          </p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E]">Pending Farm KYC</p>
          <p className="font-mono-num text-2xl font-semibold text-[#B45309] mt-1">{kpis.pendingFarms}</p>
        </div>
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5">
          <p className="text-xs text-[#57534E]">Open Disputes</p>
          <p className="font-mono-num text-2xl font-semibold text-[#DC2626] mt-1">{kpis.openDisputes}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1EFE9] dark:bg-[#1E2B23] w-fit overflow-x-auto">
        {([
          {id: 'farms', label: 'Farm Verification'},
          {id: 'disputes', label: 'Disputes & Refunds'},
          {id: 'listings', label: 'Listings Moderation'},
          {id: 'ledger', label: 'Users & Ledger'},
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
              tab === t.id
                ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                : 'text-[#57534E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Farm Verification */}
      {tab === 'farms' && (
        <div className="space-y-4">
          {farms.map((farm) => (
            <div
              key={farm.id}
              className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                  {farm.city} · Owner: {farm.ownerName} · Certifications: {farm.certifications.join(', ')}
                </p>
                <h2 className="font-semibold text-base">{farm.name}</h2>
                <p className="text-xs font-mono-num capitalize">
                  KYC Status: <span className="font-semibold">{farm.kycStatus}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {farm.kycStatus !== 'verified' && (
                  <button
                    type="button"
                    onClick={() => verifyFarmKyc(farm.id, 'verified')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Approve Farm</span>
                  </button>
                )}

                {farm.kycStatus === 'pending' && (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Rejection reason..."
                      value={rejectReasons[farm.id] || ''}
                      onChange={(e) => setRejectReasons((prev) => ({...prev, [farm.id]: e.target.value}))}
                      className="px-2.5 py-1.5 text-xs rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const r = rejectReasons[farm.id] || '';
                        if (r.trim().length < 5) {
                          pushToast('error', 'Enter a rejection reason (min 5 chars).');
                          return;
                        }
                        verifyFarmKyc(farm.id, 'rejected', r.trim());
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border border-[#DC2626] text-[#DC2626]"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Disputes & Refunds */}
      {tab === 'disputes' && (
        <div className="space-y-4">
          {disputes.map((d) => {
            const linkedOrder = orders.find((o) => o.id === d.orderId);
            return (
              <div
                key={d.id}
                className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono-num text-[#57534E]">
                      {d.id} · Order #{d.orderId} · {d.buyerName} vs. {d.farmName}
                    </p>
                    <h2 className="font-semibold text-base mt-0.5">{d.category}</h2>
                    <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">{d.reason}</p>
                    <p className="text-xs font-mono-num text-[#57534E] mt-1">Evidence: {d.evidenceSummary}</p>
                  </div>
                  <span className="text-xs font-semibold capitalize h-fit px-3 py-1 rounded-md bg-[#F1EFE9] dark:bg-[#1E2B23]">
                    {d.status.replace('_', ' ')}
                  </span>
                </div>

                {d.status === 'open' && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5E2DC] dark:border-[#28382E]">
                    <input
                      type="number"
                      step="0.01"
                      placeholder={`Refund $ (max ${linkedOrder ? (linkedOrder.totalCents / 100).toFixed(2) : '20.00'})`}
                      value={refundInputs[d.id] || ''}
                      onChange={(e) => setRefundInputs((prev) => ({...prev, [d.id]: e.target.value}))}
                      className="w-40 px-3 py-1.5 text-xs font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                    />
                    <input
                      type="text"
                      placeholder="Ops resolution note..."
                      value={adminNotes[d.id] || ''}
                      onChange={(e) => setAdminNotes((prev) => ({...prev, [d.id]: e.target.value}))}
                      className="flex-1 min-w-[180px] px-3 py-1.5 text-xs rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const cents = Math.round(parseFloat(refundInputs[d.id] || '6.00') * 100);
                        if (Number.isNaN(cents) || cents <= 0 || (linkedOrder && cents > linkedOrder.totalCents)) {
                          pushToast('error', 'Enter a valid refund amount up to order total.');
                          return;
                        }
                        resolveDisputeAdmin(
                          d.id,
                          'resolved_refund',
                          cents,
                          adminNotes[d.id] || 'Approved perishable credit via Simulated Stripe Refund.'
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B4332] text-white"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Issue Stripe Refund</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        resolveDisputeAdmin(d.id, 'dismissed', 0, adminNotes[d.id] || 'Closed after review.')
                      }
                      className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[#E5E2DC] dark:border-[#28382E]"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Listings Moderation */}
      {tab === 'listings' && (
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5E2DC] dark:border-[#28382E] text-xs text-[#57534E]">
              <tr>
                <th className="py-3 px-4 font-medium">Listing</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC] dark:divide-[#28382E]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-medium">{p.title}</td>
                  <td className="py-3 px-4 text-xs text-[#57534E]">{p.category}</td>
                  <td className="py-3 px-4 text-xs font-mono-num capitalize">{p.status}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleListingModeration(p.id)}
                      className="text-xs font-semibold text-[#1B4332] dark:text-[#52B788] hover:underline"
                    >
                      {p.status === 'archived' ? 'Restore' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 4: Users & Commission Ledger */}
      {tab === 'ledger' && (
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5E2DC] dark:border-[#28382E] text-xs text-[#57534E]">
              <tr>
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Email</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Pro Plan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC] dark:divide-[#28382E]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-medium">{u.fullName}</td>
                  <td className="py-3 px-4 font-mono-num text-xs">{u.email}</td>
                  <td className="py-3 px-4 text-xs capitalize">{u.role}</td>
                  <td className="py-3 px-4 text-xs font-mono-num">{u.proTier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
