import React, {useMemo, useState} from 'react';
import {Bell, CheckCheck, Send} from 'lucide-react';
import {useApp} from '../context/AppContext';

export function S08Messages() {
  const {
    currentUser,
    conversations,
    messages,
    notifications,
    selectedConversationId,
    navigate,
    sendMessage,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [paneTab, setPaneTab] = useState<'chats' | 'notifications'>('chats');
  const [activeConvId, setActiveConvId] = useState<string | null>(selectedConversationId);
  const [draft, setDraft] = useState('');

  const myConversations = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return conversations;
    return conversations.filter((c) => c.buyerId === currentUser.id || c.farmerId === currentUser.id);
  }, [conversations, currentUser]);

  const activeConv = myConversations.find((c) => c.id === activeConvId) ?? myConversations[0] ?? null;

  const threadMessages = useMemo(
    () => (activeConv ? messages.filter((m) => m.conversationId === activeConv.id) : []),
    [messages, activeConv]
  );

  const myNotifications = useMemo(
    () => (currentUser ? notifications.filter((n) => n.userId === currentUser.id) : []),
    [notifications, currentUser]
  );

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-semibold">Sign in to view Messages & Alerts</h1>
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

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    sendMessage(activeConv.id, draft);
    setDraft('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">Simulated Real-Time Communication</p>
          <h1 className="font-display text-3xl font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
            Inbox & Harvest Alerts
          </h1>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline w-fit"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark all alerts read</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E5E2DC] dark:border-[#28382E] bg-white dark:bg-[#16201A] rounded-xl overflow-hidden min-h-[500px]">
        {/* Left Sidebar */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5E2DC] dark:border-[#28382E] flex flex-col">
          <div className="p-3 border-b border-[#E5E2DC] dark:border-[#28382E] flex gap-1 bg-[#F8F7F4] dark:bg-[#1E2B23]">
            <button
              type="button"
              onClick={() => setPaneTab('chats')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${
                paneTab === 'chats'
                  ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                  : 'text-[#57534E]'
              }`}
            >
              Messages ({myConversations.length})
            </button>
            <button
              type="button"
              onClick={() => setPaneTab('notifications')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${
                paneTab === 'notifications'
                  ? 'bg-white dark:bg-[#16201A] text-[#1C1917] dark:text-white shadow-sm'
                  : 'text-[#57534E]'
              }`}
            >
              Alerts ({myNotifications.filter((n) => !n.isRead).length})
            </button>
          </div>

          <div className="divide-y divide-[#E5E2DC] dark:divide-[#28382E] overflow-y-auto flex-1">
            {paneTab === 'chats' ? (
              myConversations.length === 0 ? (
                <p className="p-6 text-xs text-[#57534E] dark:text-[#A8A29E]">
                  No conversations yet. Message a farmer directly from any produce page.
                </p>
              ) : (
                myConversations.map((c) => {
                  const selected = activeConv?.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveConvId(c.id)}
                      className={`w-full text-left p-4 space-y-1 transition-colors ${
                        selected ? 'bg-[#F1EFE9] dark:bg-[#1E2B23]' : 'hover:bg-[#F8F7F4] dark:hover:bg-[#1E2B23]/50'
                      }`}
                    >
                      <p className="text-sm font-semibold text-[#1C1917] dark:text-[#F5F5F4]">
                        {currentUser.role === 'farmer' ? c.buyerName : c.farmName}
                      </p>
                      <p className="text-xs text-[#57534E] dark:text-[#A8A29E] font-mono-num">
                        {c.orderId ? `Order #${c.orderId}` : 'General Inquiry'} · {new Date(c.lastMessageAt).toLocaleDateString()}
                      </p>
                    </button>
                  );
                })
              )
            ) : myNotifications.length === 0 ? (
              <p className="p-6 text-xs text-[#57534E]">No alerts yet.</p>
            ) : (
              myNotifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    navigate(n.targetScreen, {
                      productId: n.targetScreen === 'S03' ? n.targetId : undefined,
                    });
                  }}
                  className={`w-full text-left p-4 space-y-1 transition-colors ${
                    !n.isRead ? 'bg-[#F1EFE9]/80 dark:bg-[#1E2B23]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] dark:text-[#52B788]">
                      <Bell className="w-3.5 h-3.5" />
                      {n.title}
                    </span>
                    {!n.isRead && <span className="text-[11px] font-semibold text-[#B45309]">Unread</span>}
                  </div>
                  <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">{n.body}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Thread */}
        <div className="lg:col-span-8 flex flex-col">
          {!activeConv ? (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#57534E]">
              Select a conversation to view messages.
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-[#E5E2DC] dark:border-[#28382E] flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-sm">
                    {currentUser.role === 'farmer' ? activeConv.buyerName : activeConv.farmName}
                  </h2>
                  {activeConv.orderId && (
                    <p className="text-xs font-mono-num text-[#57534E] dark:text-[#A8A29E]">
                      Linked Order #{activeConv.orderId}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => navigate(currentUser.role === 'farmer' ? 'S06' : 'S05')}
                  className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline"
                >
                  View Orders
                </button>
              </div>

              <div role="log" aria-live="polite" className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[380px]">
                {threadMessages.map((m) => {
                  const mine = m.senderId === currentUser.id;
                  return (
                    <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                      <span className="text-[11px] text-[#57534E] dark:text-[#A8A29E] mb-1">
                        {m.senderName} · {new Date(m.createdAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                      </span>
                      <div
                        className={`max-w-md px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                          mine
                            ? 'bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511]'
                            : 'bg-[#F1EFE9] dark:bg-[#1E2B23] text-[#1C1917] dark:text-[#F5F5F4]'
                        }`}
                      >
                        {m.body}
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="p-3.5 border-t border-[#E5E2DC] dark:border-[#28382E] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={1000}
                  placeholder="Coordinate pickup window or ask about today's harvest..."
                  className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-[#E5E2DC] dark:border-[#28382E] bg-[#F8F7F4] dark:bg-[#1E2B23]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#1B4332] dark:bg-[#52B788] text-white dark:text-[#0E1511] disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
