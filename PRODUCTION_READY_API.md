# 🏆 Production-Ready POST API

## ✅ Using POST /api/livekit/token (Recommended)

Your frontend is now configured to use the **production-ready POST endpoint** with full validation and error handling.

---

## 🔗 API Configuration

### Endpoint
```
POST http://localhost:8000/api/livekit/token
```

### Request
```json
{
  "roomName": "my-room",
  "participantName": "John Doe",
  "participantIdentity": "user-123",  // Optional, defaults to participantName
  "metadata": ""                       // Optional
}
```

### Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "wsUrl": "wss://cenomipoc-2d7h8693.livekit.cloud",
  "roomName": "my-room",
  "expiresIn": 21600  // 6 hours
}
```

---

## ✅ What Backend Provides

### 1. **Complete Token Response**
- ✅ Secure JWT token
- ✅ LiveKit WebSocket URL
- ✅ Room name confirmation
- ✅ Token expiry (6 hours)

### 2. **Production Features**
- ✅ Full validation with FastAPI Pydantic models
- ✅ Proper error handling and messages
- ✅ CORS support for frontend
- ✅ Environment variable validation
- ✅ Secure token generation

### 3. **AI Agent System**
- ✅ Auto-joins all rooms
- ✅ Greets users automatically
- ✅ Voice AI: STT → LLM → TTS
- ✅ Multiple agent instances ready

---

## 🎯 Frontend Configuration

### .env File (Only 1 Variable Needed!)

```bash
# For iOS Simulator
API_BASE_URL=http://localhost:8000

# For Physical iPhone (same WiFi)
# API_BASE_URL=http://192.168.0.132:8000

# That's it! Backend returns wsUrl, so you don't need LIVEKIT_WS_URL
```

**Note:** You do NOT need `LIVEKIT_WS_URL` in `.env` because the backend returns it! ✅

---

## 🚀 Complete Flow

```
1. User Opens App
   ↓
2. User Enters Lobby Screen
   ↓
3. User Presses "Start Call"
   ↓
4. Frontend → POST /api/livekit/token
   Request: {roomName: "Mishra", participantName: "Mayank"}
   ↓
5. Backend → Generates Token
   - Creates secure JWT
   - Returns token + wsUrl + roomName
   ↓
6. Frontend → Connects to LiveKit Cloud
   - Uses token + wsUrl from backend
   - Joins room
   ↓
7. AI Agent → Auto-Joins Room
   - Backend agent detects room creation
   - Automatically joins
   - Greets user
   ↓
8. Voice Conversation Starts
   - User speaks → Agent hears (STT)
   - Agent thinks → Generates response (LLM)
   - Agent speaks → User hears (TTS + Avatar)
```

---

## 📊 Expected Logs

### Frontend Logs:
```javascript
🔍 [DEBUG] API_BASE_URL: http://localhost:8000

Token Request: {
  url: "http://localhost:8000/api/livekit/token",
  method: "POST",
  body: {
    roomName: "Mishra",
    participantName: "Mayank",
    participantIdentity: "Mayank",
    metadata: ""
  }
}

Token Response: {
  hasToken: true,
  tokenLength: 234,
  wsUrl: "wss://cenomipoc-2d7h8693.livekit.cloud",
  roomName: "Mishra",
  expiresIn: 21600
}

LiveKit: Successfully connected!
[AgentVideo] 🤖 Agent participant found
[AgentVideo] 📹 Video track available
```

### Backend Logs:
```
INFO: 127.0.0.1:xxxxx - "POST /api/livekit/token HTTP/1.1" 200 OK
```

### Agent Logs:
```
INFO: Joining room: Mishra
INFO: Connected to room
INFO: Avatar session started
INFO: Agent ready to respond
```

---

## 🧪 Testing

### Test Backend Endpoint

```bash
curl -X POST http://localhost:8000/api/livekit/token \
  -H "Content-Type: application/json" \
  -d '{
    "roomName": "test-room",
    "participantName": "test-user"
  }'
```

**Expected Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "wsUrl": "wss://cenomipoc-2d7h8693.livekit.cloud",
  "roomName": "test-room",
  "expiresIn": 21600
}
```

### Test Frontend

1. **Verify `.env`:**
   ```bash
   cat .env
   # Should show: API_BASE_URL=http://localhost:8000
   ```

2. **Rebuild app:**
   ```bash
   npm run ios
   ```

3. **Test in app:**
   - Open app
   - Go to Lobby
   - Press "Start Call"
   - Should connect successfully!

4. **Check debug panel (🐛):**
   - Participants: 2 (you + agent)
   - Video tracks: 1 (agent avatar)
   - Audio tracks: 2 (your mic + agent)

---

## ✅ Advantages of POST Endpoint

| Feature | POST Endpoint | GET Endpoint |
|---------|--------------|--------------|
| Method | POST ✅ | GET |
| Production Ready | Yes ✅ | No (test only) |
| Validation | Full FastAPI validation ✅ | Basic |
| Error Handling | Detailed error messages ✅ | Basic |
| Returns wsUrl | Yes ✅ | No |
| Security | Better (body vs query) ✅ | Less secure |
| Token Expiry | Returns expiresIn ✅ | No |
| RESTful | Yes (POST for mutations) ✅ | Not ideal |

---

## 🎁 What You Get

### From Backend (Everything Included!)

1. **Secure Token** - 6 hour JWT with proper permissions
2. **WebSocket URL** - Connect to LiveKit Cloud
3. **Room Name** - Confirmed room you'll join
4. **Expiry Info** - Know when token expires
5. **AI Agent** - Auto-joins and starts conversation
6. **Voice Pipeline** - STT → LLM → TTS fully configured

### Frontend Benefits

1. **Simple Config** - Only need `API_BASE_URL` in `.env`
2. **No Hardcoding** - Backend controls all LiveKit settings
3. **Production Ready** - Proper validation and errors
4. **Complete Response** - Everything needed in one call
5. **Secure** - Token generation on server, not client

---

## 📱 Device Configuration

### iOS Simulator
```bash
API_BASE_URL=http://localhost:8000
```

### Physical iPhone (Same WiFi)
```bash
API_BASE_URL=http://192.168.0.132:8000
```

### Android Emulator
```bash
API_BASE_URL=http://10.0.2.2:8000
```

### Physical Android (Same WiFi)
```bash
API_BASE_URL=http://192.168.0.132:8000
```

---

## 🔧 Troubleshooting

### "Failed to connect to backend API"

**Solution:**
1. Check backend is running: `curl http://localhost:8000/health`
2. Verify `.env` has correct URL
3. Rebuild app after `.env` change: `npm run ios`

### "Invalid response: token not found"

**Solution:**
1. Test endpoint: `curl -X POST http://localhost:8000/api/livekit/token ...`
2. Check backend logs for errors
3. Verify backend environment variables are set

### Agent Doesn't Join

**Solution:**
1. Check agent_worker.py is running
2. Verify agent logs show "Joining room..."
3. Check LiveKit dashboard for agent status

---

## ✅ Status: PRODUCTION READY

**Frontend Configuration:** ✅ Complete  
**Backend Integration:** ✅ POST /api/livekit/token  
**Environment:** ✅ Only API_BASE_URL needed  
**Video/Audio:** ✅ Full support  
**AI Agent:** ✅ Auto-join and voice chat  

**Ready to test!** 🚀

Just:
1. Verify `.env` has `API_BASE_URL=http://localhost:8000`
2. Rebuild: `npm run ios`
3. Test!

Everything is configured for the production-ready POST endpoint! 🎉

