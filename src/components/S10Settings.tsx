import React, {useState} from 'react';
import {Crown, Download, LogOut, Moon, RotateCcw, Sun, Trash2} from 'lucide-react';
import {useApp} from '../context/AppContext';

export function S10Settings() {
  const {
    currentUser,
    darkMode,
    toggleDarkMode,
    updateUserProfile,
    addSavedAddress,
    updateProTier,
    logout,
    deleteAccountMock,
    resetDemoData,
    navigate,
    pushToast,
  } = useApp();

  const [tab, setTab] = useState<'profile' | 'billing' | 'privacy'>('profile');
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [postalCode, setPostalCode] = useState(currentUser?.postalCode || '');
  const [newAddress, setNewAddress] = useState('');
  const [billingLoading, setBillingLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold">Sign in to manage account settings</h1>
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

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      pushToast('error', 'Name must be at least 2 characters.');
      return;
    }
    updateUserProfile({fullName: fullName.trim(), phone: phone.trim(), city: city.trim(), postalCode: postalCode.trim()});
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(currentUser, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `harvestlink_user_${currentUser.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('success', 'Personal data JSON exported.');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E] capitalize">
            {currentUser.role} Account · {currentUser.email}
          </p>
          <h1 className="font-display text-3xl font-semibold">Profile, Billing & Preferences</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDarkMode}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A]"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A]"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1EFE9] dark:bg-[#1E2B23] w-fit">
        {(['profile', 'billing', 'privacy'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md capitalize ${
              tab === t
                ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                : 'text-[#57534E]'
            }`}
          >
            {t === 'billing' ? 'Pro Subscriptions' : t}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold">Personal Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Phone</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#57534E] mb-1">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
              </div>
            </div>

            <div className="pt-2 space-y-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentUser.notificationsEnabled}
                  onChange={(e) => updateUserProfile({notificationsEnabled: e.target.checked})}
                />
                <span>Enable real-time order status & chat alerts</span>
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentUser.surplusAlertsEnabled}
                  onChange={(e) => updateUserProfile({surplusAlertsEnabled: e.target.checked})}
                />
                <span>Receive local Surplus Rescue markdown alerts</span>
              </label>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]"
            >
              Save Changes
            </button>
          </form>

          <div className="lg:col-span-5 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold">Saved Delivery Addresses</h2>
            {currentUser.savedAddresses.length === 0 ? (
              <p className="text-xs text-[#57534E]">No saved delivery addresses yet.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {currentUser.savedAddresses.map((addr, idx) => (
                  <li key={idx} className="p-2.5 rounded-lg bg-[#F8F7F4] dark:bg-[#1E2B23]">
                    {addr}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Add new street address..."
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
              />
              <button
                type="button"
                onClick={() => {
                  addSavedAddress(newAddress);
                  setNewAddress('');
                }}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1B4332] text-white"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'billing' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              tier: 'none' as const,
              name: 'Standard Free',
              price: '$0/mo',
              audience: 'For casual local shoppers & small seasonal stands',
              points: ['Guest & standard marketplace access', '8% farm commission per order', '5 AI surplus runs/month'],
            },
            {
              tier: 'buyer_pro' as const,
              name: 'Buyer Pro',
              price: '$14/mo',
              audience: 'For weekly households & farm-to-table kitchens',
              points: ['Free local farm delivery on all orders', 'Priority Surplus Rescue notifications', 'Consolidated B2B impact PDFs'],
            },
            {
              tier: 'farmer_pro' as const,
              name: 'Farmer Pro',
              price: '$29/mo',
              audience: 'For active farms scaling direct revenue',
              points: ['Commission halved from 8% to 4%', 'Unlimited Gemini AI Surplus & Forecast runs', 'Instant local buyer drop broadcasts'],
            },
          ].map((plan) => {
            const active = currentUser.proTier === plan.tier;
            return (
              <div
                key={plan.tier}
                className={`border rounded-xl p-6 flex flex-col justify-between space-y-5 bg-white dark:bg-[#16201A] ${
                  active ? 'border-[#1B4332] dark:border-[#52B788]' : 'border-[#E5E2DC] dark:border-[#28382E]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold">{plan.name}</h3>
                    {plan.tier !== 'none' && <Crown className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" />}
                  </div>
                  <p className="font-mono-num text-2xl font-semibold">{plan.price}</p>
                  <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">{plan.audience}</p>
                  <ul className="pt-3 space-y-1.5 text-xs text-[#1C1917] dark:text-[#E7E5E4]">
                    {plan.points.map((pt) => (
                      <li key={pt}>· {pt}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={active || billingLoading}
                  onClick={async () => {
                    setBillingLoading(true);
                    await updateProTier(plan.tier);
                    setBillingLoading(false);
                  }}
                  className={`w-full py-2.5 rounded-lg text-xs font-semibold ${
                    active
                      ? 'bg-[#F1EFE9] dark:bg-[#1E2B23] text-[#57534E]'
                      : 'bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]'
                  }`}
                >
                  {active ? 'Current Plan' : 'Switch Plan (Simulated Stripe)'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'privacy' && (
        <div className="border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold">GDPR / CCPA Data Export</h2>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                Download a complete machine-readable snapshot of your profile and preferences.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-[#E5E2DC] dark:border-[#28382E]"
            >
              <Download className="w-4 h-4" />
              <span>Export JSON</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#E5E2DC] dark:border-[#28382E] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold">Reset Prototype Workspace</h2>
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                Restore all sample farms, products, orders, and chats back to initial seed data.
              </p>
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border border-[#E5E2DC] dark:border-[#28382E]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Demo Data</span>
            </button>
          </div>

          <div className="pt-4 border-t border-[#E5E2DC] dark:border-[#28382E] space-y-3">
            <h2 className="font-semibold text-[#DC2626]">Delete Account</h2>
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              Type <span className="font-mono-num font-semibold">DELETE</span> to permanently remove your PII (tax receipts are anonymized).
            </p>
            <div className="flex gap-2 max-w-sm">
              <input
                type="text"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="Type DELETE"
                className="flex-1 px-3 py-2 text-xs font-mono-num rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
              />
              <button
                type="button"
                disabled={deleteConfirm !== 'DELETE'}
                onClick={deleteAccountMock}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#DC2626] text-white disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
