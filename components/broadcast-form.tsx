'use client'

import { useState } from 'react'
import { Send, Loader, Wifi, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BroadcastFormProps {
  onBroadcast?: (message: string) => boolean | Promise<void>
  isConnected?: boolean
}

export function BroadcastForm({ onBroadcast, isConnected = false }: BroadcastFormProps) {
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim()) return

    setIsLoading(true)
    setError(null)

    try {
      const result = onBroadcast ? await onBroadcast(message.trim()) : true

      // sendMessage returns false when not connected
      if (result === false) {
        setError('Not connected to server. Please wait for the connection to establish.')
        return
      }

      setIsSuccess(true)
      setMessage('')
      setTimeout(() => setIsSuccess(false), 3000)
    } catch (err) {
      setError('Failed to send message. Please try again.')
      console.error('Broadcast error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
      <div className="w-full bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Broadcast Message
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Send a real-time message to all connected users via WebSocket
            </p>
          </div>

          {/* Connection status pill */}
          <div className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border',
              isConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
          )}>
            {isConnected
                ? <><Wifi className="w-3 h-3" /> Connected</>
                : <><WifiOff className="w-3 h-3" /> Connecting…</>
            }
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Message
            </label>
            <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your broadcast message here…"
                disabled={isLoading}
                rows={3}
                maxLength={1000}
                className={cn(
                    'w-full px-4 py-2 rounded-lg border',
                    error
                        ? 'border-red-300 dark:border-red-700 focus:ring-red-500'
                        : 'border-slate-300 dark:border-slate-600 focus:ring-blue-500',
                    'bg-white dark:bg-slate-800 text-slate-900 dark:text-white',
                    'placeholder-slate-400 dark:placeholder-slate-500',
                    'focus:outline-none focus:ring-2 focus:border-transparent',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    'resize-none transition-colors'
                )}
            />
            <div className="flex justify-between mt-1">
              {error ? (
                  <p className="text-xs text-red-500">{error}</p>
              ) : (
                  <span />
              )}
              <p className={cn('text-xs ml-auto', message.length > 900 ? 'text-amber-500' : 'text-slate-400 dark:text-slate-500')}>
                {message.length}/1000
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
                type="submit"
                disabled={isLoading || !message.trim() || !isConnected}
                className={cn(
                    'flex items-center justify-center gap-2 px-6 py-2 rounded-lg font-medium transition-all duration-200',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    isSuccess
                        ? 'bg-emerald-500 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                )}
            >
              {isLoading ? (
                  <><Loader className="w-4 h-4 animate-spin" /><span>Sending…</span></>
              ) : isSuccess ? (
                  <><span>✓</span><span>Sent!</span></>
              ) : (
                  <><Send className="w-4 h-4" /><span>Broadcast</span></>
              )}
            </button>

            <button
                type="button"
                onClick={() => { setMessage(''); setError(null) }}
                disabled={isLoading || !message.trim()}
                className={cn(
                    'px-4 py-2 rounded-lg font-medium transition-colors duration-200',
                    'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white',
                    'hover:bg-slate-300 dark:hover:bg-slate-700',
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
            >
              Clear
            </button>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-900 dark:text-blue-200">
              <span className="font-semibold">How it works:</span> Messages are sent directly over STOMP/WebSocket to{' '}
              <code className="text-xs bg-blue-100 dark:bg-blue-900 px-1 py-0.5 rounded">/app/sendMessage</code>
              {' '}and broadcast to all subscribers on{' '}
              <code className="text-xs bg-blue-100 dark:bg-blue-900 px-1 py-0.5 rounded">/topic/notifications</code>.
            </p>
          </div>
        </form>
      </div>
  )
}