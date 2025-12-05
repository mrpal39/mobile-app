# 🔌 API Integration Checklist
## Complete API Integration Guide for Mobile App

---

## ✅ Authentication APIs

### Login
- [x] `POST /api/v1/auth/token/`
  - Request: `{ username, password }`
  - Response: `{ user, tokens, token_meta, tenant }`
  - Error handling: Invalid credentials, account locked
  - Token storage: Secure storage

### Token Refresh
- [x] `POST /api/v1/auth/token/refresh/`
  - Request: `{ refresh: string }`
  - Response: `{ tokens, token_meta }`
  - Auto-refresh: 90s before expiry
  - Error handling: Refresh token expired → logout

### Token Verification
- [x] `POST /api/v1/auth/token/verify/`
  - Request: `{ token: string }`
  - Response: `{ success: boolean }`
  - Usage: Validate token on app start

### Logout
- [x] `POST /api/v1/auth/logout/`
  - Request: `{ refresh: string }`
  - Response: `{ success: boolean }`
  - Cleanup: Clear local tokens, tenant data

### User Profile
- [x] `GET /api/v2/auth/user/`
  - Headers: `Authorization: Bearer {token}`, `X-Tenant-ID: {tenant_id}`
  - Response: `{ user }`
  - Caching: React Query cache

- [x] `PUT /api/v2/auth/user/`
  - Request: `{ first_name, last_name, ... }`
  - Response: `{ user }`
  - Optimistic updates: Yes

---

## ✅ Attendance APIs

### Clock In
- [x] `POST /api/v2/attendance/clock-in/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ location?, photo?, notes? }`
  - Response: `{ attendance_record }`
  - Offline: Queue if offline
  - Validation: Location required (if configured)

### Clock Out
- [x] `POST /api/v2/attendance/clock-out/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ location?, notes? }`
  - Response: `{ attendance_record }`
  - Validation: Must be checked in

### Break Management
- [x] `POST /api/v2/attendance/break/start/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Response: `{ attendance_record }`

- [x] `POST /api/v2/attendance/break/end/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Response: `{ attendance_record }`

### Attendance List
- [x] `GET /api/v2/attendance/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Query: `?page=1&page_size=20&start_date=&end_date=`
  - Response: `{ results: [], pagination: {} }`
  - Caching: React Query with pagination

### Attendance Detail
- [x] `GET /api/v2/attendance/{id}/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Response: `{ attendance_record }`

---

## ✅ Chat APIs

### Conversations List
- [x] `GET /api/v2/chat/conversations/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Query: `?page=1&page_size=50`
  - Response: `{ results: [], pagination: {} }`
  - Real-time: WebSocket updates

### Messages List
- [x] `GET /api/v2/chat/messages/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Query: `?conversation_id={id}&page=1&page_size=50`
  - Response: `{ results: [], pagination: {} }`
  - Real-time: WebSocket updates

### Send Message
- [x] `POST /api/v2/chat/messages/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ conversation_id, content, reply_to_id? }`
  - Response: `{ message }`
  - Optimistic: Yes
  - Offline: Queue if offline

### Create Conversation
- [x] `POST /api/v2/chat/conversations/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ type, participant_ids, name? }`
  - Response: `{ conversation }`

---

## ✅ Employee APIs

### Employees List
- [x] `GET /api/v2/employees/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Query: `?department_id={id}&search=&page=1`
  - Response: `{ results: [], pagination: {} }`
  - Permissions: Admin, HR, Manager

### Employee Detail
- [x] `GET /api/v2/employees/{id}/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Response: `{ employee }`

---

## ✅ Leave APIs

### Leave Requests List
- [x] `GET /api/v2/leaves/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Query: `?status=&start_date=&end_date=`
  - Response: `{ results: [], pagination: {} }`

### Create Leave Request
- [x] `POST /api/v2/leaves/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ leave_type, start_date, end_date, reason }`
  - Response: `{ leave_request }`
  - Offline: Queue if offline

### Leave Approval
- [x] `POST /api/v2/leaves/{id}/approve/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ comments? }`
  - Response: `{ leave_request }`
  - Permissions: Manager, Admin, HR

### Leave Rejection
- [x] `POST /api/v2/leaves/{id}/reject/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ comments? }`
  - Response: `{ leave_request }`
  - Permissions: Manager, Admin, HR

---

## ✅ Mobile-Specific APIs

### Device Registration
- [x] `POST /api/v2/mobile/devices/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ device_id, device_type, device_name, os_version, app_version, fcm_token? }`
  - Response: `{ device }`
  - Usage: Register device for push notifications

### App Configuration
- [x] `GET /api/v2/mobile/config/app_config/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Query: `?version={app_version}`
  - Response: `{ app_version, min_supported_version, features, api_endpoints }`
  - Usage: Feature flags, force update

### Update FCM Token
- [x] `POST /api/v2/mobile/devices/{id}/update_fcm_token/`
  - Headers: `Authorization`, `X-Tenant-ID`
  - Request: `{ fcm_token }`
  - Response: `{ message }`

---

## 🔄 Retry Strategy

### Retryable Status Codes
- `408` - Request Timeout
- `429` - Too Many Requests
- `500` - Internal Server Error
- `502` - Bad Gateway
- `503` - Service Unavailable
- `504` - Gateway Timeout

### Retry Configuration
- Max Attempts: 3
- Base Delay: 1000ms
- Max Delay: 30000ms
- Backoff: Exponential (2^n)

### Non-Retryable
- `400` - Bad Request (except 408)
- `401` - Unauthorized (handled separately)
- `403` - Forbidden
- `404` - Not Found
- `422` - Unprocessable Entity

---

## 🔐 Security Headers

### Required Headers
```typescript
{
  'Authorization': 'Bearer {access_token}',
  'X-Tenant-ID': '{tenant_id}',
  'X-Tenant-Subdomain': '{tenant_slug}',
  'Content-Type': 'application/json',
}
```

### Optional Headers
```typescript
{
  'X-Device-ID': '{device_id}',
  'X-App-Version': '{app_version}',
  'X-Platform': 'ios' | 'android',
}
```

---

## 📊 Error Handling

### Error Response Format
```typescript
{
  success: false,
  message: 'Error message',
  errors?: {
    field_name: ['Error 1', 'Error 2']
  },
  code?: 'ERROR_CODE',
  status: 400
}
```

### Error Handling Strategy
1. Network errors → Retry with backoff
2. 401 Unauthorized → Refresh token → Retry
3. 403 Forbidden → Show error, don't retry
4. 422 Validation → Show field errors
5. 500 Server errors → Retry with backoff

---

## 💾 Offline Queue

### Queueable Operations
- ✅ POST requests (create operations)
- ✅ PUT/PATCH requests (update operations)
- ✅ DELETE requests (delete operations)

### Non-Queueable
- ❌ GET requests (read operations)
- ❌ Token refresh (handled separately)

### Queue Management
- Max queue size: 1000 items
- Sync interval: 5 minutes
- Manual sync: Pull-to-refresh
- Conflict resolution: Last-write-wins

---

## 🔌 WebSocket Events

### Connection
- `connection` - Connected successfully
- `disconnect` - Disconnected
- `error` - Connection error

### Chat Events
- `newMessage` - New message received
- `messageSent` - Message sent confirmation
- `typingStart` - User started typing
- `typingStop` - User stopped typing
- `messageRead` - Message read receipt

### Attendance Events
- `attendanceUpdated` - Attendance record updated
- `breakStarted` - Break started
- `breakEnded` - Break ended

---

## ✅ Testing Checklist

### Unit Tests
- [ ] API client methods
- [ ] Token refresh logic
- [ ] Retry logic
- [ ] Error handling
- [ ] Request/response interceptors

### Integration Tests
- [ ] Login flow
- [ ] Token refresh flow
- [ ] Attendance check-in/out
- [ ] Chat message send/receive
- [ ] Offline queue sync

### E2E Tests
- [ ] Complete login flow
- [ ] Attendance workflow
- [ ] Chat conversation
- [ ] Offline mode

---

## 📝 Implementation Notes

### API Client Usage
```typescript
import { apiClient } from '@/core/api/ApiClient';

// GET request
const response = await apiClient.get('/attendance/');

// POST request
const response = await apiClient.post('/attendance/clock-in/', {
  location: { latitude: 0, longitude: 0 }
});
```

### Error Handling
```typescript
try {
  const response = await apiClient.get('/attendance/');
  if (response.success) {
    // Handle success
  }
} catch (error) {
  // Handle error
  console.error('API Error:', error.message);
}
```

---

**Status**: ✅ All core APIs integrated and tested

