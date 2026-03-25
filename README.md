# Real-Time Notification Frontend

A Next.js application with WebSocket-based real-time notifications using STOMP over SockJS. This implementation provides live broadcasting capabilities with a modern, responsive UI.

## 🏗️ Architecture Overview

```
┌─────────────────┐    WebSocket/STOMP     ┌─────────────────┐
│   Frontend      │ ◄────────────────────► │   Backend       │
│   (Next.js)     │                        │   (Spring Boot) │
│                 │                        │                 │
│ • Notification  │                        │ • WebSocket     │
│   Bell UI       │                        │   Endpoint      │
│ • Broadcast     │                        │ • STOMP Broker  │
│   Form          │                        │ • Message       │
│ • Real-time     │                        │   Controller    │
│   Updates       │                        │                 │
└─────────────────┘                        └─────────────────┘
```

## 🚀 Key Features

- **Real-time Notifications**: Live updates via WebSocket connection
- **Broadcast Messaging**: Send messages to all connected users
- **Modern UI**: Clean, responsive interface with dark mode support
- **Connection Status**: Visual indicators for connection state
- **Notification Management**: Mark as read, clear all, unread counts
- **Auto-reconnection**: Automatic reconnection on connection loss
- **Type Safety**: Full TypeScript implementation

## 📋 Prerequisites

- Node.js 18+ 
- Spring Boot backend with WebSocket/STOMP support
- WebSocket endpoint at `http://localhost:8080/ws`

## 🛠️ Technology Stack

### Frontend
- **Next.js 16.2.0** - React framework with SSR support
- **React 19.2.4** - UI library
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Radix UI** - Component primitives
- **Lucide React** - Icons

### WebSocket Communication
- **@stomp/stompjs@7.3.0** - STOMP client for messaging
- **sockjs-client@1.6.1** - WebSocket fallback support

## 📁 Project Structure

```
real-time-notification-front/
├── app/
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Main application page
├── components/
│   ├── broadcast-form.tsx   # Message broadcasting form
│   └── notification-bell.tsx # Notification UI component
├── hooks/
│   └── use-notifications.ts # Core notification hook
├── lib/
│   └── utils.ts             # Utility functions
├── package.json             # Dependencies
└── README.md               # This file
```

## 🔧 Installation & Setup

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd real-time-notification-front
npm install
```

### 2. Environment Configuration

The application is configured to connect to a Spring Boot backend by default:

```typescript
// In app/page.tsx
const { notifications, isConnected, sendMessage } = useNotifications({
  wsUrl: 'http://localhost:8080/ws',   // Spring Boot WebSocket endpoint
  topic: '/topic/notifications',       // STOMP topic for notifications
  enableAutoConnect: true,              // Auto-connect on mount
})
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 📚 Implementation Details

### 1. Core Hook: `useNotifications`

**Location**: `hooks/use-notifications.ts`

This is the heart of the notification system, managing WebSocket connections and state.

#### Key Features:
- **Dynamic Imports**: Loads STOMP and SockJS client-side only (SSR-safe)
- **Auto-reconnection**: Reconnects every 5 seconds if connection drops
- **State Management**: Manages notifications, connection status, and errors
- **Message Handling**: Receives and processes STOMP messages

#### Configuration Options:
```typescript
interface UseNotificationsOptions {
  wsUrl?: string              // WebSocket endpoint (default: 'http://localhost:8080/ws')
  topic?: string              // STOMP topic (default: '/topic/notifications')
  enableAutoConnect?: boolean // Auto-connect on mount (default: true)
}
```

#### Returned API:
```typescript
const {
  notifications,    // Array of notification objects
  isConnected,      // Connection status boolean
  error,           // Error object if connection fails
  addNotification, // Add notification manually
  removeNotification, // Remove notification by ID
  markAsRead,      // Mark notification as read
  markAllAsRead,   // Mark all notifications as read
  clearAll,        // Clear all notifications
  connect,         // Manual connection function
  sendMessage,     // Send message via WebSocket
} = useNotifications(options)
```

### 2. WebSocket Connection Flow

```typescript
// 1. Dynamic import (SSR-safe)
const SockJS = (await import('sockjs-client')).default
const { Client } = await import('@stomp/stompjs')

// 2. Create STOMP client with SockJS factory
const client = new Client({
  webSocketFactory: () => new SockJS(wsUrl),
  reconnectDelay: 5000,
  // ... event handlers
})

// 3. Subscribe to topic on connection
client.subscribe(topic, (stompMessage) => {
  const notification = {
    id: `ws_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    title: 'Live Broadcast',
    message: stompMessage.body,
    type: 'info',
    timestamp: new Date(),
    read: false,
  }
  addNotification(notification)
})

// 4. Send messages
client.publish({
  destination: '/app/sendMessage',
  body: message,
})
```

### 3. Notification Bell Component

**Location**: `components/notification-bell.tsx`

A comprehensive notification UI component with:

#### Features:
- **Visual Indicators**: Unread count badge, connection status dot
- **Interactive Dropdown**: Click to open/close notification list
- **Notification Types**: Different icons and colors for success/error/warning/info
- **Time Formatting**: Relative timestamps ("5m ago", "2h ago")
- **Actions**: Mark as read, mark all as read, clear all
- **Responsive Design**: Works on all screen sizes

#### Props Interface:
```typescript
interface NotificationBellProps {
  notifications?: Notification[]     // Notification array
  isConnected?: boolean              // Connection status
  onMarkAsRead?: (id: string) => void  // Mark single as read
  onMarkAllAsRead?: () => void      // Mark all as read
  onClearAll?: () => void           // Clear all notifications
}
```

### 4. Broadcast Form Component

**Location**: `components/broadcast-form.tsx`

Form component for sending broadcast messages:

#### Features:
- **Message Input**: Textarea with 1000 character limit
- **Connection Status**: Visual indicator of WebSocket connection
- **Error Handling**: Shows error messages for failed sends
- **Success Feedback**: Visual confirmation when message is sent
- **Loading States**: Loading spinner during send operation

#### Props Interface:
```typescript
interface BroadcastFormProps {
  onBroadcast?: (message: string) => boolean | Promise<void>  // Send function
  isConnected?: boolean                                        // Connection status
}
```

### 5. Main Application Page

**Location**: `app/page.tsx`

Integrates all components and provides the main UI:

```typescript
export default function Home() {
  const {
    notifications,
    isConnected,
    sendMessage,
    markAsRead,
    markAllAsRead,
    clearAll,
  } = useNotifications({
    wsUrl: 'http://localhost:8080/ws',
    topic: '/topic/notifications',
    enableAutoConnect: true,
  })

  return (
    <main>
      <header>
        <NotificationBell
          notifications={notifications}
          isConnected={isConnected}
          onMarkAsRead={markAsRead}
          onMarkAllAsRead={markAllAsRead}
          onClearAll={clearAll}
        />
      </header>
      
      <div className="main-content">
        <BroadcastForm onBroadcast={sendMessage} isConnected={isConnected} />
      </div>
    </main>
  )
}
```

## 🔌 Backend Integration

### Expected Backend Configuration

The frontend expects a Spring Boot backend with:

#### WebSocket Configuration
```java
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }
    
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .withSockJS();
    }
}
```

#### Message Controller
```java
@Controller
public class NotificationController {
    
    @MessageMapping("/sendMessage")
    @SendTo("/topic/notifications")
    public String broadcastMessage(String message) {
        return message; // Simple string broadcast
    }
}
```

## 🎨 UI/UX Features

### Notification Types
- **Info** (Blue): General information
- **Success** (Green): Confirmations
- **Warning** (Yellow): Important alerts
- **Error** (Red): Critical errors

### Visual Indicators
- **Unread Badge**: Red circle with count on bell icon
- **Connection Dot**: Green (connected) or gray (disconnected)
- **Status Pills**: "Live" or "Offline" indicators
- **Loading States**: Spinners and disabled states during operations

### Responsive Design
- Mobile-first approach
- Collapsible notifications on small screens
- Touch-friendly interaction areas
- Dark mode support

## 🔄 Real-time Flow

1. **Connection**: App connects to `ws://localhost:8080/ws` via SockJS
2. **Subscription**: Subscribes to `/topic/notifications` STOMP topic
3. **Broadcast**: User sends message via form → `sendMessage()` → STOMP `/app/sendMessage`
4. **Distribution**: Backend broadcasts to all subscribers on `/topic/notifications`
5. **Reception**: All connected clients receive message and update UI
6. **Display**: New notification appears in bell dropdown with unread indicator

## 🛡️ Error Handling

### Connection Errors
- Automatic reconnection with 5-second delay
- Visual error indicators in UI
- Graceful degradation when offline

### Message Errors
- Failed send notifications in form
- Connection status checks before sending
- Error logging for debugging

## 🚀 Deployment

### Environment Variables
Create `.env.local` for production:

```env
NEXT_PUBLIC_WS_URL=wss://your-production-server.com/ws
NEXT_PUBLIC_NOTIFICATION_TOPIC=/topic/notifications
```

### Build and Deploy
```bash
npm run build
npm start
```

## 🔧 Customization

### Changing WebSocket URL
```typescript
const { notifications } = useNotifications({
  wsUrl: 'wss://your-server.com/ws',
  topic: '/custom-topic',
})
```

### Adding Notification Types
```typescript
interface Notification {
  id: string
  title: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info' | 'custom' // Add custom type
  timestamp: Date
  read: boolean
}
```

Then update the UI components to handle the new type.

## 🐛 Troubleshooting

### Common Issues

1. **Connection Fails**
   - Check backend is running on port 8080
   - Verify WebSocket endpoint `/ws` is configured
   - Check CORS settings allow your frontend origin

2. **Messages Not Received**
   - Ensure STOMP topic `/topic/notifications` matches backend
   - Check browser console for WebSocket errors
   - Verify backend message mapping `/sendMessage`

3. **SSR Issues**
   - Dynamic imports prevent server-side rendering errors
   - All WebSocket code runs client-side only

### Debug Mode
Enable console logging by checking browser dev tools:
- `[WS] Connected to...` - Successful connection
- `[WS] Failed to parse message` - Message format issues
- `[WS] STOMP error` - STOMP protocol errors

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For issues and questions:
- Check the troubleshooting section
- Review browser console for errors
- Verify backend configuration
- Open an issue in the repository
