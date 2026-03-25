'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export interface Notification {
  id: string
  title: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
  timestamp: Date
  read: boolean
}

interface UseNotificationsOptions {
  wsUrl?: string
  topic?: string
  enableAutoConnect?: boolean
}

export function useNotifications(options: UseNotificationsOptions = {}) {
  const {
    wsUrl = 'http://localhost:8080/ws',
    topic = '/topic/notifications',
    enableAutoConnect = true,
  } = options

  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // Hold STOMP client reference across renders without causing re-renders
  const stompClientRef = useRef<any>(null)

  const addNotification = useCallback((notification: Notification) => {
    setNotifications((prev) => [notification, ...prev])
  }, [])

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }, [])

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  /**
   * Establish STOMP-over-SockJS connection to the Spring Boot backend.
   * SockJS and @stomp/stompjs are loaded dynamically so they don't break SSR.
   */
  const connect = useCallback(async () => {
    try {
      // Dynamic imports so Next.js SSR doesn't blow up
      const SockJS = (await import('sockjs-client')).default
      const { Client } = await import('@stomp/stompjs')

      // Clean up any previous client
      if (stompClientRef.current) {
        stompClientRef.current.deactivate()
      }

      const client = new Client({
        // SockJS factory – used instead of a plain ws:// URL
        webSocketFactory: () => new SockJS(wsUrl),

        reconnectDelay: 5000, // auto-reconnect every 5 s if connection drops

        onConnect: () => {
          console.log('[WS] Connected to', wsUrl)
          setIsConnected(true)
          setError(null)

          // Subscribe to the broadcast topic
          client.subscribe(topic, (stompMessage) => {
            try {
              const body = stompMessage.body

              // The Spring controller just returns the raw string.
              // Wrap it into a Notification object on the client side.
              const newNotification: Notification = {
                id: `ws_${Date.now()}_${Math.random().toString(36).slice(2)}`,
                title: 'Live Broadcast',
                message: body,
                type: 'info',
                timestamp: new Date(),
                read: false,
              }

              addNotification(newNotification)
            } catch (e) {
              console.error('[WS] Failed to parse message', e)
            }
          })
        },

        onDisconnect: () => {
          console.log('[WS] Disconnected')
          setIsConnected(false)
        },

        onStompError: (frame) => {
          console.error('[WS] STOMP error', frame)
          setError(new Error(frame.headers?.message ?? 'STOMP error'))
          setIsConnected(false)
        },

        onWebSocketError: (evt) => {
          console.error('[WS] WebSocket error', evt)
          setError(new Error('WebSocket connection failed'))
          setIsConnected(false)
        },
      })

      stompClientRef.current = client
      client.activate()

      // Return a cleanup function
      return () => {
        client.deactivate()
        setIsConnected(false)
      }
    } catch (err) {
      const e = err instanceof Error ? err : new Error('Connection failed')
      console.error('[WS] Setup error', e)
      setError(e)
      setIsConnected(false)
    }
  }, [wsUrl, topic, addNotification])

  /**
   * Send a message to the backend via STOMP.
   * Maps to @MessageMapping("/sendMessage") in NotificationController.
   */
  const sendMessage = useCallback((message: string) => {
    if (!stompClientRef.current?.connected) {
      console.warn('[WS] Not connected – cannot send message')
      return false
    }
    stompClientRef.current.publish({
      destination: '/app/sendMessage', // should match with @MessageMapping("/sendMessage") that we set in backend
      body: message,
    })
    return true
  }, [])

  // Auto-connect on mount
  useEffect(() => {
    if (!enableAutoConnect) return
    let cleanup: (() => void) | undefined

    connect().then((fn) => {
      cleanup = fn
    })

    return () => {
      cleanup?.()
      stompClientRef.current?.deactivate()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // run once on mount

  return {
    notifications,
    isConnected,
    error,
    addNotification,
    removeNotification,
    markAsRead,
    markAllAsRead,
    clearAll,
    connect,
    sendMessage,
  }
}