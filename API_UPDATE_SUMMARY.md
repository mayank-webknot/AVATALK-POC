# API Update Summary

## 🔄 Backend API Changed

Your backend switched from POST to GET endpoint with simpler parameters.

---

## Changes Made to Frontend

### 1. **Updated: `livekitToken.ts`** 

**Old API (POST):**
```typescript
POST /api/livekit/token
Body: {
  roomName: string,
  participantName: string,
  participantIdentity?: string,
  metadata?: string
}
Response: {
  token: string,
  wsUrl: string,
  roomName: string,
  expiresIn: number
}
```

**New API (GET):** ✅
```typescript
GET /api/livekit/token/simple?room_name=xxx&identity=xxx
Query params:
  - room_name (optional) - auto-generated if not provided
  - identity (optional) - UUID generated if not provided
Response: {
  token: string,
  identity: string,
  room_name: string
}
```

**Key Changes:**
- ✅ Changed from POST to GET
- ✅ Query parameters instead of body
- ✅ Simpler parameter names (`room_name`, `identity`)
- ✅ Both parameters now optional (backend auto-generates)
- ✅ `wsUrl` now from `.env` (LIVEKIT_WS_URL) instead of backend response
- ✅ Response uses `room_name` and `identity` (snake_case from backend)

### 2. **Updated: `useConnection.ts`**

**Changes:**
- ✅ Updated to pass correct parameters to new API
- ✅ Handles auto-generated room names (optional)
- ✅ Better identity handling (`user-${timestamp}`)
- ✅ Updated response field names (`room_name` instead of `roomName`)

---

## Environment Variables Required

Your `.env` must have both:

```bash
# Backend API endpoint
API_BASE_URL=http://localhost:8000

# LiveKit WebSocket URL (used since backend doesn't return it)
LIVEKIT_WS_URL=wss://cenomipoc-2d7h8693.livekit.cloud
```

**Note:** `LIVEKIT_WS_URL` is now required in `.env` because the new backend endpoint doesn't return `wsUrl`.

---

## Testing the Changes

### 1. Test Backend Endpoint

```bash
# Test with auto-generated room & identity
curl "http://localhost:8000/api/livekit/token/simple"

# Test with custom room name
curl "http://localhost:8000/api/livekit/token/simple?room_name=test-room"

# Test with both custom values
curl "http://localhost:8000/api/livekit/token/simple?room_name=test-room&identity=user-123"
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "identity": "user-123",
  "room_name": "test-room"
}
```

### 2. Update .env File

Make sure your `.env` has:

```bash
# For iOS Simulator
API_BASE_URL=http://localhost:8000
LIVEKIT_WS_URL=wss://cenomipoc-2d7h8693.livekit.cloud
```

### 3. Rebuild App

```bash
cd /Users/mayankmishra/Developer/AvaTalkPOC
npm run ios
```

**IMPORTANT:** Must rebuild after `.env` changes!

### 4. Test in App

1. Launch app
2. Go to Lobby Screen
3. Press "Start Call"
4. Should connect successfully!

---

## Expected Flow

### In Frontend Logs:

```javascript
// Token request
Token Request: {
  url: "http://localhost:8000/api/livekit/token/simple?room_name=Mishra&identity=Mayank",
  method: "GET",
  roomName: "Mishra",
  identity: "Mayank"
}

// Token response
Token Response: {
  hasToken: true,
  tokenLength: 234,
  identity: "Mayank",
  roomName: "Mishra",
  wsUrl: "wss://cenomipoc-2d7h8693.livekit.cloud"
}

// Connection success
LiveKit: Successfully connected!
```

### In Backend Logs:

```
INFO: 127.0.0.1:xxxxx - "GET /api/livekit/token/simple?room_name=Mishra&identity=Mayank HTTP/1.1" 200 OK
```

### In Agent Logs:

```
INFO: Joining room: Mishra
INFO: Connected to room
INFO: Avatar session started
```

---

## API Comparison

| Feature | Old API | New API |
|---------|---------|---------|
| Method | POST | GET ✅ |
| Endpoint | `/api/livekit/token` | `/api/livekit/token/simple` ✅ |
| Room param | `roomName` (body) | `room_name` (query, optional) ✅ |
| Identity param | `participantIdentity` (body) | `identity` (query, optional) ✅ |
| Extra params | `participantName`, `metadata` | None (simpler!) ✅ |
| Returns wsUrl | Yes | No (use .env) |
| Auto-generate | No | Yes (both params optional) ✅ |

---

## Benefits of New API

1. **Simpler** - Fewer parameters, easier to use
2. **RESTful** - GET for read operations (token generation)
3. **Auto-generation** - Backend can auto-generate room names and identities
4. **Cleaner** - No unnecessary fields (participantName, metadata, expiresIn)

---

## Troubleshooting

### Issue: "LIVEKIT_WS_URL not set"

**Solution:** Add to `.env`:
```bash
LIVEKIT_WS_URL=wss://cenomipoc-2d7h8693.livekit.cloud
```
Then rebuild: `npm run ios`

### Issue: "Failed to connect to backend"

**Check:**
1. Backend running on port 8000?
2. Using `localhost:8000` for iOS Simulator?
3. Endpoint is `/api/livekit/token/simple`?

**Test:**
```bash
curl "http://localhost:8000/api/livekit/token/simple"
```

### Issue: 404 Not Found

**Make sure backend has the new endpoint:**
- GET `/api/livekit/token/simple`
- NOT POST `/api/livekit/token`

---

## Status: ✅ UPDATED

**Files Changed:**
- ✅ `src/services/livekitToken.ts` - New GET API
- ✅ `src/hooks/useConnection.ts` - Updated parameters
- ✅ `.env` - Added `LIVEKIT_WS_URL` (required)

**Next Steps:**
1. Verify `.env` has both `API_BASE_URL` and `LIVEKIT_WS_URL`
2. Rebuild app: `npm run ios`
3. Test connection!

Everything is updated and ready! 🚀

