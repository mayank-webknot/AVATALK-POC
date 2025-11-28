# 🔒 Hardcoded JWT Configuration Summary

## ✅ What Was Changed

Your app now uses **hardcoded JWT token and WebSocket URL** instead of calling the backend API.

---

## 📋 Configuration Details

### **JWT Token**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoiSm9obiBEb2UiLCJtZXRhZGF0YSI6InVzZXJfdHlwZTpwYXJ0aWNpcGFudCIsInZpZGVvIjp7InJvb21DcmVhdGUiOmZhbHNlLCJyb29tQWRtaW4iOmZhbHNlLCJyb29tSm9pbiI6dHJ1ZSwicm9vbSI6Im1lZXRpbmctcm9vbS0xNSIsImNhblB1Ymxpc2giOnRydWUsImNhblN1YnNjcmliZSI6dHJ1ZSwiY2FuUHVibGlzaERhdGEiOnRydWV9LCJzdWIiOiJ1c2VyMTIzIiwiaXNzIjoiQVBJSk1jYkw3ZTd6UW1XIiwibmJmIjoxNzY0MTQxNTA1LCJleHAiOjE3NjQxNjMxMDV9.vJqwGcCbbzsTAFnWqxM0IPZA0wbJGqlyiK4PYGergqM
```

### **WebSocket URL**
```
wss://test-vyj6hdj1.livekit.cloud
```

### **Room Name** (Locked)
```
meeting-room-15
```

### **Token Details (Decoded)**
```json
{
  "name": "John Doe",
  "sub": "user123",
  "iss": "APIJMcbL7e7zQmW",
  "nbf": 1764141505,
  "exp": 1764163105,  // ⏰ Expires: Nov 26, 2025 ~4:18 AM IST
  "video": {
    "room": "meeting-room-15",
    "roomJoin": true,
    "canPublish": true,
    "canSubscribe": true,
    "canPublishData": true
  }
}
```

---

## 📁 Files Modified

### 1. **`src/hooks/useConnection.ts`**

**Changes:**
- ✅ Removed backend API call (`generateLiveKitToken`)
- ✅ Removed unused imports (`Config`, `generateRoomName`)
- ✅ Hardcoded JWT token, WebSocket URL, and room name
- ✅ Added clear comments about hardcoded configuration

**Before:**
```typescript
const tokenData = await generateLiveKitToken({
  roomName,
  participantName: name,
  participantIdentity: name,
});

setConnection({
  token: tokenData.token,
  wsUrl: tokenData.wsUrl,
  roomName: tokenData.roomName,
  shouldConnect: true,
});
```

**After:**
```typescript
// 🔒 HARDCODED CONFIGURATION - No backend API call
const HARDCODED_TOKEN = "eyJhbGci...";
const HARDCODED_WS_URL = "wss://test-vyj6hdj1.livekit.cloud";
const HARDCODED_ROOM_NAME = "meeting-room-15";

setConnection({
  token: HARDCODED_TOKEN,
  wsUrl: HARDCODED_WS_URL,
  roomName: HARDCODED_ROOM_NAME,
  shouldConnect: true,
});
```

---

### 2. **`src/screens/LobbyScreen.tsx`**

**Changes:**
- ✅ Room name defaults to `"meeting-room-15"`
- ✅ Room name input is **read-only** (can't be edited)
- ✅ Updated subtitle to show hardcoded config warning
- ✅ Added visual styling for locked input (darker background, reduced opacity)

**Before:**
```typescript
const [roomName, setRoomName] = useState('');

<Text style={styles.subtitle}>
  Enter a room name (or leave empty to generate one) and your name to join.
</Text>

<TextInput
  value={roomName}
  onChangeText={setRoomName}
  placeholder="Room name (optional, will generate if empty)"
  editable={true}
/>
```

**After:**
```typescript
const [roomName, setRoomName] = useState('meeting-room-15');

<Text style={styles.subtitle}>
  🔒 Using hardcoded JWT token. Room locked to: meeting-room-15
</Text>

<TextInput
  value={roomName}
  editable={false}  // ← Locked!
  placeholder="Room name (locked)"
  style={[styles.input, styles.inputLocked]}
/>
```

---

## ⚙️ How It Works Now

### **Connection Flow:**

```
1. User opens app
   └─ LobbyScreen shows "meeting-room-15" (locked)

2. User enters name (optional) and clicks "Join Room"
   └─ useConnection.connect() is called

3. No backend API call made ❌
   └─ Hardcoded JWT and WebSocket URL used directly

4. LiveKit connection established
   └─ User joins "meeting-room-15"
   └─ Agent auto-joins same room

5. Audio/Video streaming starts ✅
```

### **User Experience:**

- ✅ Faster connection (no API call)
- ✅ No dependency on backend server
- ✅ Room name is pre-filled and locked
- ⚠️ Can only join "meeting-room-15"
- ⚠️ Token expires on Nov 26, 2025

---

## ⚠️ Important Limitations

### 1. **Single Room Only**
- Token is locked to `"meeting-room-15"`
- Users **cannot** join other rooms
- Attempting to change room name won't work (it's locked in UI anyway)

### 2. **Token Expiration**
- Current token expires: **Nov 26, 2025 ~4:18 AM IST**
- After expiration, app will fail with `401 Unauthorized`
- **You'll need to generate a new token** and update `useConnection.ts`

### 3. **Fixed Identity**
- All users appear as `"user123"` in LiveKit
- Participant name from LobbyScreen is ignored for identity
- This may cause issues if multiple users join simultaneously

### 4. **No Room Creation**
- Token has `roomCreate: false`
- Room must already exist or be created by agent
- If room doesn't exist, connection may fail

### 5. **Agent Configuration**
- Backend agent **must** be configured to join `"meeting-room-15"`
- If agent joins a different room, users won't see the agent

---

## 🔄 How to Update Token (When Expired)

### **Step 1: Generate New Token**

Use LiveKit's token generator or your backend:

```bash
# Example using LiveKit CLI
livekit-cli token create \
  --api-key APIJMcbL7e7zQmW \
  --api-secret <YOUR_SECRET> \
  --identity user123 \
  --room meeting-room-15 \
  --grant publish \
  --grant subscribe \
  --valid-for 720h  # 30 days
```

### **Step 2: Update `useConnection.ts`**

Replace the `HARDCODED_TOKEN` constant:

```typescript
const HARDCODED_TOKEN = "YOUR_NEW_TOKEN_HERE";
```

### **Step 3: Rebuild App**

```bash
yarn ios
# or
yarn android
```

---

## 🔓 How to Revert to Backend API

If you want to switch back to dynamic token generation:

### **1. Restore `useConnection.ts`**

```typescript
const connect = useCallback(
  async (roomNameOrEmpty?: string, participantName?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const roomName = roomNameOrEmpty?.trim() || generateRoomName();
      const name = participantName || `User-${Date.now()}`;

      // Call backend API
      const tokenData = await generateLiveKitToken({
        roomName,
        participantName: name,
        participantIdentity: name,
      });

      setConnection({
        token: tokenData.token,
        wsUrl: tokenData.wsUrl,
        roomName: tokenData.roomName,
        shouldConnect: true,
      });
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to connect');
      setError(error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  },
  [setConnection],
);
```

### **2. Restore `LobbyScreen.tsx`**

```typescript
const [roomName, setRoomName] = useState('');

<Text style={styles.subtitle}>
  Enter a room name (or leave empty to generate one) and your name to join.
</Text>

<TextInput
  value={roomName}
  onChangeText={setRoomName}
  editable={true}
  placeholder="Room name (optional)"
  style={styles.input}
/>
```

### **3. Add back imports**

```typescript
import {
  generateLiveKitToken,
  generateRoomName,
} from '../services/livekitToken';
```

---

## 📊 Current Status

| Feature | Status | Notes |
|---------|--------|-------|
| LiveKit Connection | ✅ Working | Using hardcoded credentials |
| Room Join | ✅ Working | Fixed to "meeting-room-15" |
| Audio | ✅ Working | Both directions |
| Video Publishing | ✅ Working | Agent publishes video track |
| Video Rendering | ⏳ Pending | Needs correct Avatalk URL |
| Transcriptions | ✅ Working | Real-time display |
| Backend API | ❌ Not Used | Completely bypassed |
| Dynamic Rooms | ❌ Disabled | Locked to one room |
| Token Refresh | ❌ Manual | Must update code when expired |

---

## 🎯 Summary

✅ **What's Working:**
- App connects to LiveKit without backend API
- Audio streaming works perfectly
- Room is locked to `meeting-room-15`
- No external dependencies for connection

⚠️ **What to Watch:**
- Token expires Nov 26, 2025
- Can only use one room
- All users have same identity
- Need to manually update token when expired

📝 **Configuration is in:**
- `src/hooks/useConnection.ts` (lines 18-20)
- `src/screens/LobbyScreen.tsx` (line 26)

---

## 🔐 Security Note

**WARNING:** Hardcoded JWT tokens in source code are a security risk:

1. ❌ Anyone can decompile the app and extract the token
2. ❌ Token can be used to access your LiveKit room without authorization
3. ❌ No way to revoke access except by letting token expire

**For production, ALWAYS use backend API to generate tokens dynamically!**

This hardcoded configuration is suitable **only for:**
- ✅ Development/testing
- ✅ Internal demos
- ✅ Proof-of-concept builds
- ❌ **NOT for production release!**

