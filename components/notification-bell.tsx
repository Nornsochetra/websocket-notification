'use client'

import { useEffect, useRef, useState } from 'react'
import { Bell, X, Check, AlertCircle, Info, CheckCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Notification {
  id: string
  title: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  timestamp: Date
  read: boolean
}

interface NotificationBellProps {
  notifications?: Notification[]
  isConnected?: boolean
  onMarkAsRead?: (id: string) => void
  onMarkAllAsRead?: () => void
  onClearAll?: () => void
}

export function NotificationBell({
                                   notifications = [],
                                   isConnected = false,
                                   onMarkAsRead,
                                   onMarkAllAsRead,
                                   onClearAll,
                                 }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <Check className="w-4 h-4 text-emerald-500" />
      case 'error':   return <AlertCircle className="w-4 h-4 text-red-500" />
      case 'warning': return <AlertCircle className="w-4 h-4 text-amber-500" />
      default:        return <Info className="w-4 h-4 text-blue-500" />
    }
  }

  const getTypeBg = (type: string) => {
    switch (type) {
      case 'success': return 'bg-emerald-50 dark:bg-emerald-950/40'
      case 'error':   return 'bg-red-50 dark:bg-red-950/40'
      case 'warning': return 'bg-amber-50 dark:bg-amber-950/40'
      default:        return 'bg-blue-50 dark:bg-blue-950/40'
    }
  }

  const formatTime = (date: Date) => {
    const diff = Date.now() - new Date(date).getTime()
    const m = Math.floor(diff / 60000)
    const h = Math.floor(diff / 3600000)
    const d = Math.floor(diff / 86400000)
    if (m < 1)  return 'just now'
    if (m < 60) return `${m}m ago`
    if (h < 24) return `${h}h ago`
    if (d < 7)  return `${d}d ago`
    return new Date(date).toLocaleDateString()
  }

  return (
      <div className="relative" ref={dropdownRef}>
        {/* Bell button */}
        <button
            onClick={() => setIsOpen(!isOpen)}
            className="relative p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors duration-200"
            aria-label="Notifications"
        >
          <Bell className={cn('w-6 h-6', isOpen && 'text-blue-600 dark:text-blue-400')} />

          {/* Unread badge */}
          {unreadCount > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs font-semibold rounded-full flex items-center justify-center animate-in zoom-in-50 duration-200">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
          )}

          {/* Live connection dot */}
          <span
              className={cn(
                  'absolute bottom-1 right-1 w-2 h-2 rounded-full border border-white dark:border-slate-900',
                  isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'
              )}
          />
        </button>

        {/* Dropdown */}
        {isOpen && (
            <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Header */}
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white">Notifications</h3>
                  {isConnected ? (
                      <span className="text-xs bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-medium">
                  Live
                </span>
                  ) : (
                      <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full font-medium">
                  Offline
                </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && onMarkAllAsRead && (
                      <button
                          onClick={onMarkAllAsRead}
                          title="Mark all as read"
                          className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                      >
                        <CheckCheck className="w-4 h-4" />
                      </button>
                  )}
                  {notifications.length > 0 && onClearAll && (
                      <button
                          onClick={onClearAll}
                          title="Clear all"
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                  )}
                  <button
                      onClick={() => setIsOpen(false)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* List */}
              <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                    <div className="px-4 py-10 text-center">
                      <Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                      <p className="text-sm text-slate-500 dark:text-slate-400">No notifications yet</p>
                      {!isConnected && (
                          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                            Connecting to server…
                          </p>
                      )}
                    </div>
                ) : (
                    notifications.map((n) => (
                        <div
                            key={n.id}
                            onClick={() => onMarkAsRead?.(n.id)}
                            className={cn(
                                'px-4 py-3 flex gap-3 cursor-pointer transition-colors duration-150',
                                n.read
                                    ? 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                    : 'bg-blue-50/60 dark:bg-blue-950/20 hover:bg-blue-50 dark:hover:bg-blue-950/30'
                            )}
                        >
                          {/* Type icon */}
                          <div className={cn('flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5', getTypeBg(n.type))}>
                            {getIcon(n.type)}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className={cn('text-sm line-clamp-1', n.read ? 'font-normal text-slate-700 dark:text-slate-300' : 'font-semibold text-slate-900 dark:text-white')}>
                                {n.title}
                              </p>
                              {!n.read && (
                                  <span className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-1.5" />
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                              {formatTime(n.timestamp)}
                            </p>
                          </div>
                        </div>
                    ))
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                  <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-center">
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {unreadCount > 0 ? `${unreadCount} unread · ` : ''}
                {notifications.length} total
              </span>
                  </div>
              )}
            </div>
        )}
      </div>
  )
}