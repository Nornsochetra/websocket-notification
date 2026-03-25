# Real-Time Notification Setup Guide

This document explains how to integrate real-time broadcast messaging with your notification system.

## Architecture Overview

```
User A (Client)                 User B (Client)
    │                               │
    └──→ Broadcast Message ──→ Server ←──┘
                                │
                    ┌───────────┼───────────┐
                    ↓           ↓           ↓
                  User A      User B      User C
                (Notification) (Notification) (Notification)
```

## Components

1. **BroadcastForm** - UI for sending broadcast messages
2. **NotificationBell** - Displays real-time notifications
3. **useNotifications Hook** - Manages notification state and real-time connection
4. `/api/broadcast` - API endpoint for receiving broadcast messages

## Implementation Options

### Option 1: WebSocket (Recommended for Real-Time)

```typescript
// Example: Using native WebSocket in useNotifications hook

const connect = useCallback(() => {
  const ws = new WebSocket('wss://your-server.com/notifications')

  ws.onopen = () => {
    console.log('Connected to real-time notifications')
    setIsConnected(true)
  }

  ws.onmessage = (event) => {
    const notification = JSON.parse(event.data)
    addNotification({
      ...notification,
      timestamp: new Date(notification.timestamp),
    })
  }

  ws.onerror = (error) => {
    setError(new Error('WebSocket error'))
    setIsConnected(false)
  }

  ws.onclose = () => {
    setIsConnected(false)
  }

  return () => ws.close()
}, [addNotification])
```

### Option 2: Server-Sent Events (SSE)

```typescript
// Example: Using Server-Sent Events

const connect = useCallback(() => {
  const eventSource = new EventSource('/api/notifications/stream')

  eventSource.addEventListener('notification', (event) => {
    const notification = JSON.parse(event.data)
    addNotification({
      ...notification,
      timestamp: new Date(notification.timestamp),
    })
  })

  eventSource.onerror = () => {
    setError(new Error('Connection lost'))
    setIsConnected(false)
    eventSource.close()
  }

  return () => eventSource.close()
}, [addNotification])
```

### Option 3: Third-Party Libraries

#### Supabase Realtime

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(url, key)

const channel = supabase
  .channel('broadcasts')
  .on('broadcast', { event: 'message' }, (payload) => {
    addNotification(payload.message)
  })
  .subscribe()
```

#### Socket.io

```typescript
import { io } from 'socket.io-client'

const socket = io('https://your-server.com')

socket.on('notification', (data) => {
  addNotification(data)
})

socket.emit('broadcast', { message: 'Hello everyone!' })
```

#### Pusher

```typescript
import PusherClient from 'pusher-js'

const pusher = new PusherClient(key, { cluster: 'mt1' })
const channel = pusher.subscribe('notifications')

channel.bind('new-message', (data) => {
  addNotification(data)
})
```

## Backend Implementation (Node.js/Express Example)

```typescript
import express from 'express'
import { Server } from 'socket.io'
import http from 'http'

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: '*' }
})

// Store connected clients
const connectedClients = new Set()

io.on('connection', (socket) => {
  connectedClients.add(socket)
  console.log(`Client connected: ${socket.id}`)

  // Handle broadcast messages
  socket.on('broadcast', (data) => {
    const notification = {
      id: Date.now().toString(),
      title: 'Broadcast Message',
      message: data.message,
      type: 'info',
      timestamp: new Date(),
      read: false,
    }

    // Send to all connected clients
    io.emit('notification', notification)
  })

  socket.on('disconnect', () => {
    connectedClients.delete(socket)
    console.log(`Client disconnected: ${socket.id}`)
  })
})

server.listen(3001, () => {
  console.log('Server running on port 3001')
})
```

## Usage in Components

```typescript
import { useNotifications } from '@/hooks/use-notifications'

function MyComponent() {
  const { notifications, connect, addNotification } = useNotifications({
    enableAutoConnect: true,
  })

  return (
    <div>
      <NotificationBell notifications={notifications} />
    </div>
  )
}
```

## Database Schema (Optional)

If you want to persist broadcast messages:

```sql
CREATE TABLE broadcasts (
  id TEXT PRIMARY KEY,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  created_by TEXT,
  delivered_at TIMESTAMP
)

CREATE TABLE notification_reads (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  notification_id TEXT NOT NULL,
  read_at TIMESTAMP DEFAULT NOW()
)
```

## Next Steps

1. Choose your real-time solution (WebSocket, SSE, or third-party)
2. Update the `useNotifications` hook's `connect` function
3. Implement the backend broadcast handler
4. Test with multiple browser tabs/clients
5. Add authentication and user management as needed

## Security Considerations

- Validate all messages server-side
- Implement rate limiting on broadcasts
- Add authentication to prevent unauthorized messages
- Use HTTPS/WSS for encrypted connections
- Implement message size limits
- Consider message retention policies
