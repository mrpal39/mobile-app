# 🏗️ Mobile App Architecture Blueprint
## Production-Grade React Native Application for Multi-Tenant SaaS

**Version:** 1.0.0  
**Last Updated:** 2025-01-XX  
**Tech Stack:** React Native 0.74+ | TypeScript | Zustand | React Query | React Navigation

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Project Structure](#project-structure)
3. [Core Modules](#core-modules)
4. [Security Architecture](#security-architecture)
5. [Multi-Tenant Strategy](#multi-tenant-strategy)
6. [State Management](#state-management)
7. [API Layer](#api-layer)
8. [WebSocket Architecture](#websocket-architecture)
9. [Offline-First Strategy](#offline-first-strategy)
10. [Navigation & Routing](#navigation--routing)
11. [Testing Strategy](#testing-strategy)
12. [Deployment Playbook](#deployment-playbook)

---

## 🎯 Architecture Overview

### Design Principles

1. **Offline-First**: All critical data cached locally, sync when online
2. **Security-First**: Encrypted storage, certificate pinning, token rotation
3. **Tenant-Aware**: Dynamic host resolution, header-based routing
4. **Type-Safe**: Full TypeScript coverage, strict mode enabled
5. **Modular**: Feature-based architecture, clear separation of concerns
6. **Scalable**: Prepared for 100K+ users, multiple tenants

### Technology Stack

```
React Native 0.74+
├── TypeScript 5.7+
├── React Navigation 6.x
├── Zustand (State Management)
├── React Query (Server State)
├── React Native Keychain (iOS)
├── React Native Encrypted Storage (Android)
├── React Native WebSocket
├── React Native Reanimated
├── React Native Gesture Handler
└── Detox (E2E Testing)
```

---

## 📁 Project Structure

```
mobile-app/
├── src/
│   ├── app/                    # App entry & providers
│   │   ├── App.tsx
│   │   ├── providers/
│   │   │   ├── AuthProvider.tsx
│   │   │   ├── TenantProvider.tsx
│   │   │   ├── QueryProvider.tsx
│   │   │   └── ThemeProvider.tsx
│   │   └── navigation/
│   │       ├── RootNavigator.tsx
│   │       ├── AuthNavigator.tsx
│   │       └── MainNavigator.tsx
│   │
│   ├── core/                   # Core business logic
│   │   ├── auth/
│   │   │   ├── AuthService.ts
│   │   │   ├── TokenManager.ts
│   │   │   ├── BiometricAuth.ts
│   │   │   └── types.ts
│   │   ├── tenant/
│   │   │   ├── TenantResolver.ts
│   │   │   ├── TenantService.ts
│   │   │   └── types.ts
│   │   ├── api/
│   │   │   ├── ApiClient.ts
│   │   │   ├── ApiInterceptor.ts
│   │   │   ├── retry.ts
│   │   │   └── types.ts
│   │   ├── websocket/
│   │   │   ├── WebSocketClient.ts
│   │   │   ├── ChatWebSocket.ts
│   │   │   └── types.ts
│   │   ├── storage/
│   │   │   ├── SecureStorage.ts
│   │   │   ├── LocalStorage.ts
│   │   │   └── types.ts
│   │   └── sync/
│   │       ├── SyncManager.ts
│   │       ├── ConflictResolver.ts
│   │       └── types.ts
│   │
│   ├── features/               # Feature modules
│   │   ├── auth/
│   │   │   ├── screens/
│   │   │   │   ├── LoginScreen.tsx
│   │   │   │   ├── BiometricSetupScreen.tsx
│   │   │   │   └── ForgotPasswordScreen.tsx
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── store/
│   │   ├── attendance/
│   │   │   ├── screens/
│   │   │   │   ├── AttendanceScreen.tsx
│   │   │   │   ├── CheckInScreen.tsx
│   │   │   │   └── AttendanceHistoryScreen.tsx
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── store/
│   │   ├── chat/
│   │   │   ├── screens/
│   │   │   ├── components/
│   │   │   └── hooks/
│   │   ├── dashboard/
│   │   ├── profile/
│   │   └── leave/
│   │
│   ├── shared/                 # Shared utilities
│   │   ├── components/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Loading.tsx
│   │   ├── hooks/
│   │   ├── utils/
│   │   │   ├── validation.ts
│   │   │   ├── date.ts
│   │   │   └── format.ts
│   │   └── constants/
│   │
│   ├── types/                  # TypeScript definitions
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── tenant.ts
│   │   └── index.ts
│   │
│   └── config/                 # Configuration
│       ├── env.ts
│       ├── constants.ts
│       └── routes.ts
│
├── __tests__/                  # Test files
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── android/                     # Android native code
├── ios/                         # iOS native code
├── package.json
├── tsconfig.json
├── metro.config.js
└── babel.config.js
```

---

## 🔐 Security Architecture

### Token Lifecycle Management

```typescript
// Token rotation strategy
Access Token: 24h lifetime, auto-refresh at 90s before expiry
Refresh Token: 7d lifetime, rotation on use
JTI Validation: Server-side token blacklist
Token Storage: Encrypted (Keychain/EncryptedSharedPreferences)
```

### Secure Storage Implementation

- **iOS**: Keychain Services (kSecAttrAccessibleWhenUnlockedThisDeviceOnly)
- **Android**: EncryptedSharedPreferences (AES-256-GCM)
- **Fallback**: Secure in-memory storage (never persisted)

### Certificate Pinning

- Public key pinning for API endpoints
- Certificate validation on every request
- Fallback to system trust store if pinning fails

---

## 🏢 Multi-Tenant Strategy

### Tenant Resolution Flow

```
1. User Login → Extract tenant from response
2. Store tenant (ID, slug, domain) in secure storage
3. API Client → Resolve base URL dynamically
4. All requests → Include X-Tenant-ID header
5. WebSocket → Include tenant_id in connection params
```

### Host Resolution Logic

```typescript
// Priority order:
1. Stored tenant domain (from login)
2. Tenant subdomain → Construct domain
3. Custom domain (if configured)
4. Fallback to main API domain
```

---

## 📊 State Management

### Zustand Stores

- `authStore`: Authentication state, tokens, user
- `tenantStore`: Current tenant, tenant list
- `attendanceStore`: Attendance records, check-in/out state
- `chatStore`: Conversations, messages, typing indicators
- `offlineStore`: Pending sync queue, sync status

### React Query

- Server state caching
- Automatic refetching
- Optimistic updates
- Background sync

---

## 🌐 API Layer

### API Client Features

- Automatic token refresh
- Exponential backoff retry
- Request/response interceptors
- Tenant-aware routing
- Offline queue management

### Retry Strategy

```typescript
Max Attempts: 3
Base Delay: 1000ms
Backoff: Exponential (2^n)
Max Delay: 30000ms
Retryable Status: [408, 429, 500, 502, 503, 504]
```

---

## 🔌 WebSocket Architecture

### Connection Management

- Auto-reconnect with exponential backoff
- Keepalive ping/pong (30s interval)
- Connection state management
- Message queue for offline

### Reconnection Strategy

```typescript
Initial Delay: 1000ms
Max Delay: 30000ms
Max Attempts: 10
Jitter: Random 0-1000ms
```

---

## 💾 Offline-First Strategy

### Data Sync

1. **Local-First**: All writes go to local DB first
2. **Queue System**: Failed requests queued for retry
3. **Conflict Resolution**: Last-write-wins with timestamp
4. **Background Sync**: Periodic sync when online
5. **Manual Sync**: Pull-to-refresh triggers sync

### Storage

- **SQLite**: Local database (react-native-sqlite-storage)
- **AsyncStorage**: Simple key-value (non-sensitive)
- **Secure Storage**: Tokens, credentials

---

## 🧭 Navigation & Routing

### Navigation Structure

```
RootNavigator
├── AuthNavigator (if !authenticated)
│   ├── LoginScreen
│   ├── BiometricSetupScreen
│   └── ForgotPasswordScreen
│
└── MainNavigator (if authenticated)
    ├── TabNavigator
    │   ├── DashboardTab
    │   ├── AttendanceTab
    │   ├── ChatTab
    │   └── ProfileTab
    │
    └── StackNavigator
        ├── AttendanceStack
        ├── ChatStack
        └── SettingsStack
```

### Route Guards

- `AuthGuard`: Requires authentication
- `RoleGuard`: Requires specific role
- `TenantGuard`: Requires tenant context

---

## 🧪 Testing Strategy

### Unit Tests

- Jest + React Native Testing Library
- Coverage target: 80%+
- Test core services, utilities, hooks

### Integration Tests

- API client testing
- State management testing
- Navigation testing

### E2E Tests

- Detox framework
- Critical user flows
- Offline scenarios

---

## 🚀 Deployment Playbook

### Pre-Deployment Checklist

- [ ] Code signing configured
- [ ] Environment variables set
- [ ] API endpoints verified
- [ ] Push notifications configured
- [ ] Analytics integrated
- [ ] Crash reporting enabled
- [ ] App icons and splash screens
- [ ] Version numbers incremented

### iOS Deployment

1. Archive build in Xcode
2. Upload to App Store Connect
3. Submit for review
4. TestFlight beta testing

### Android Deployment

1. Generate signed APK/AAB
2. Upload to Google Play Console
3. Internal/Alpha/Beta testing
4. Production release

---

## 📈 Performance Optimization

- Code splitting
- Lazy loading
- Image optimization
- List virtualization
- Memoization
- Bundle size optimization

---

## 🔍 Monitoring & Analytics

- Crash reporting (Sentry)
- Performance monitoring
- User analytics (Firebase/Mixpanel)
- API error tracking
- Network monitoring

---

**Next Steps**: See implementation files in `/src/core` and `/src/features`

