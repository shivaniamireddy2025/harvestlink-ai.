import {CheckCircle2, ShoppingBag, X, AlertCircle, Info} from 'lucide-react';
import {useApp} from '../context/AppContext';
import type {ScreenId} from '../types';

export function TopNav() {
  const {screen, navigate, currentUser, cart, notifications, toasts, dismissToast} = useApp();

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const unreadNotifs = currentUser
    ? notifications.filter((n) => n.userId === currentUser.id && !n.isRead).length
    : 0;

  const workspaceScreen: ScreenId =
    currentUser?.role === 'farmer' ? 'S06' : currentUser?.role === 'admin' ? 'S12' : 'S05';

  const workspaceLabel =
    currentUser?.role === 'farmer' ? 'Farm Studio' : currentUser?.role === 'admin' ? 'Admin' : 'Orders';

  const navLinks: {label: string; target: ScreenId; badge?: number}[] = [
    {label: 'Marketplace', target: 'S01'},
    {label: currentUser ? workspaceLabel : 'Impact', target: currentUser ? workspaceScreen : 'S09'},
    ...(currentUser ? [{label: 'Impact', target: 'S09' as ScreenId}] : []),
    {label: 'Messages', target: 'S08', badge: unreadNotifs || undefined},
    {label: 'Support', target: 'S11'},
  ];

  const handleNavClick = (target: ScreenId) => {
    if (!currentUser && (target === 'S05' || target === 'S06' || target === 'S08' || target === 'S09' || target === 'S12')) {
      navigate('S02');
      return;
    }
    navigate(target);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4]/95 dark:bg-[#0E1511]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => navigate('S01')}
            className="font-display text-xl font-semibold tracking-tight text-[#1B4332] dark:text-[#52B788] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4332]"
          >
            HarvestLink AI
          </button>

          {/* Zone 2: 4-5 clean single-line navigation links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navLinks.map((item) => {
              const active = screen === item.target || (item.target === 'S06' && screen === 'S07');
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.target)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'border-[#1B4332] dark:border-[#52B788] text-[#1C1917] dark:text-[#F5F5F4]'
                      : 'border-transparent text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F5F5F4]'
                  }`}
                >
                  {item.label}
                  {item.badge ? (
                    <span className="ml-1.5 font-mono-num text-xs text-[#B45309] dark:text-[#F59E0B]">
                      ({item.badge})
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action zone */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('S04')}
              aria-label={`Basket with ${cartCount} items`}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-[#F5F5F4] hover:border-[#1B4332] dark:hover:border-[#52B788] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="font-mono-num">{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(currentUser ? 'S10' : 'S02')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] hover:bg-[#2D6A4F] dark:hover:bg-[#74C69D] transition-colors whitespace-nowrap shrink-0 max-w-[160px] truncate"
            >
              {currentUser ? currentUser.fullName.split(' ')[0] : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom bar (compact <= 56px, well under 15% mobile height cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t border-[#E5E2DC] dark:border-[#28382E] bg-[#FFFFFF] dark:bg-[#16201A] flex items-center justify-around px-2"
      >
        <button
          type="button"
          onClick={() => navigate('S01')}
          className={`px-2 py-1 text-xs font-medium whitespace-nowrap ${
            screen === 'S01' ? 'text-[#1B4332] dark:text-[#52B788]' : 'text-[#57534E] dark:text-[#A8A29E]'
          }`}
        >
          Market
        </button>
        <button
          type="button"
          onClick={() => handleNavClick(workspaceScreen)}
          className={`px-2 py-1 text-xs font-medium whitespace-nowrap ${
            screen === workspaceScreen || screen === 'S07'
              ? 'text-[#1B4332] dark:text-[#52B788]'
              : 'text-[#57534E] dark:text-[#A8A29E]'
          }`}
        >
          {currentUser ? workspaceLabel : 'Orders'}
        </button>
        <button
          type="button"
          onClick={() => handleNavClick('S08')}
          className={`px-2 py-1 text-xs font-medium whitespace-nowrap ${
            screen === 'S08' ? 'text-[#1B4332] dark:text-[#52B788]' : 'text-[#57534E] dark:text-[#A8A29E]'
          }`}
        >
          Inbox {unreadNotifs > 0 ? `(${unreadNotifs})` : ''}
        </button>
        <button
          type="button"
          onClick={() => navigate(currentUser ? 'S09' : 'S11')}
          className={`px-2 py-1 text-xs font-medium whitespace-nowrap ${
            screen === 'S09' || screen === 'S11'
              ? 'text-[#1B4332] dark:text-[#52B788]'
              : 'text-[#57534E] dark:text-[#A8A29E]'
          }`}
        >
          {currentUser ? 'Impact' : 'Support'}
        </button>
      </nav>

      {/* Accessible Global Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-16 md:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] shadow-lg text-sm text-[#1C1917] dark:text-[#F5F5F4]"
          >
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B] shrink-0 mt-0.5" />}
            <span className="flex-1 leading-snug">{t.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-[#57534E] hover:text-[#1C1917] dark:text-[#A8A29E] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
