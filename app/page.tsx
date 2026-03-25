'use client'

import { NotificationBell } from '@/components/notification-bell'
import { BroadcastForm } from '@/components/broadcast-form'
import {useNotifications} from "@/hooks/use-notifications";

export default function Home() {
  const {
    notifications,
    isConnected,
    sendMessage,
    markAsRead,
    markAllAsRead,
    clearAll,
  } = useNotifications({
    wsUrl: 'http://localhost:8080/ws',   // ← your Spring Boot backend
    topic: '/topic/notifications',
    enableAutoConnect: true,
  })

  return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        {/* Header */}
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Real-time Notifications
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Click the bell icon to view your notifications
              </p>
            </div>

            <NotificationBell
                notifications={notifications}
                isConnected={isConnected}
                onMarkAsRead={markAsRead}
                onMarkAllAsRead={markAllAsRead}
                onClearAll={clearAll}
            />
          </div>
        </header>

        {/* Main content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-12">
            {/* sendMessage returns false if not connected; BroadcastForm shows error */}
            <BroadcastForm onBroadcast={sendMessage} isConnected={isConnected} />
          </div>

          {/* Notification type reference cards */}
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 mt-12">
            Notification Types
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { color: 'blue',   emoji: 'ℹ️', label: 'Info',    desc: 'General information and account updates.' },
              { color: 'green',  emoji: '✓',  label: 'Success', desc: 'Confirmations of completed actions.' },
              { color: 'yellow', emoji: '⚠️', label: 'Warning', desc: 'Important alerts that aren\'t errors.' },
              { color: 'red',    emoji: '✕',  label: 'Error',   desc: 'Critical errors requiring immediate action.' },
              { color: 'slate',  emoji: '📌', label: 'Unread',  desc: 'Unread notifications are highlighted.' },
              { color: 'slate',  emoji: '🕐', label: 'Timestamps', desc: 'Relative times shown (5m ago, 2h ago).' },
            ].map(({ color, emoji, label, desc }) => (
                <div key={label} className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 bg-${color}-100 dark:bg-${color}-950 rounded-lg flex items-center justify-center`}>
                      <span className={`text-${color}-600 dark:text-${color}-400 text-lg`}>{emoji}</span>
                    </div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{label}</h3>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{desc}</p>
                </div>
            ))}
          </div>
        </div>
      </main>
  )
}