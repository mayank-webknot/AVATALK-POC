# 🚀 Final Setup & Testing Guide

## ✅ Current Status

### Backend (Confirmed Running ✅)
```
✅ Server: http://192.168.0.132:8000
✅ Health endpoint: GET /health
✅ Root endpoint: GET /
```

### Frontend (Configured ✅)
```
✅ API_BASE_URL=http://192.168.0.132:8000
✅ Token endpoint: /api/livekit/token
```

---

## 🔍 Step 1: Verify Backend Token Endpoint

Your frontend expects this endpoint to exist:

```
POST http://192.168.0.132:8000/api/livekit/token
```

### Test it from your terminal:

```bash
curl -X POST http://192.168.0.132:8000/api/livekit/token \
  -H "Content-Type: application/json" \
  -d '{
    "roomName": "test-room",
    "participantName": "test-user",
    "participantIdentity": "test-user-123",
    "metadata": ""
  }'
```

### Expected Response:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "wsUrl": "wss://your-livekit-server.livekit.cloud",
  "roomName": "test-room",
  "expiresIn": 3600
}
```

### If you get 404 (Not Found):

Your backend might have a different endpoint. Check your backend code for:
- `/token`
- `/livekit/token`
- `/api/token`

If different, update your frontend:

```typescript
// In src/services/livekitToken.ts, change line 43:
const endpointUrl = `${apiBaseUrl}/YOUR_ACTUAL_ENDPOINT`;
```

---

## 🔍 Step 2: Verify Backend Agent is Running

Check if the LiveKit agent (agent_worker.py) is running:

```bash
# In your backend directory
ps aux | grep agent_worker

# Or check if you have it running in a terminal window
```

**Expected:** You should see `python agent_worker.py dev` or similar.

### Start it if not running:

```bash
cd your-backend-directory
python agent_worker.py dev
```

**Look for these logs:**
```
INFO:avatalk-avatar-example:Agent worker started
INFO:livekit.agents:Worker registered with LiveKit server
INFO:avatalk-avatar-example:Waiting for rooms to join...
```

---

## 🔍 Step 3: Check Backend Environment Variables

The backend needs these environment variables set (check backend `.env`):

### Critical Variables:

```bash
# LiveKit
LIVEKIT_API_KEY=APIxxxxxxxxxxxxx
LIVEKIT_API_SECRET=secretxxxxxxxxxxxxx
LIVEKIT_WS_URL=wss://your-project.livekit.cloud

# Avatalk (CRITICAL for video!)
AVATALK_WS_URL=wss://avatalk-service.com/ws

# AI Services
ELEVEN_API_KEY=sk_xxxxxxxxxxxxx
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx
DEEPGRAM_API_KEY=xxxxxxxxxxxxx
```

### Verify in your backend terminal:

```bash
# Check if environment variables are loaded
echo $LIVEKIT_API_KEY
echo $AVATALK_WS_URL
echo $ELEVEN_API_KEY
```

**If empty:** Backend is missing environment variables!

---

## 📱 Step 4: Test Frontend Connection

### Rebuild Your App (IMPORTANT!)

After changing `.env`, you MUST rebuild:

```bash
cd /Users/mayankmishra/Developer/AvaTalkPOC

# For iOS
npm run ios

# For Android
npm run android
```

**Note:** React Native Config requires a rebuild to pick up new `.env` values!

### Launch and Test:

1. **Open the app**
2. **Go to Lobby Screen**
3. **Look at Metro bundler logs** for debug output

**Expected Logs:**
```
🔍 [DEBUG] API_BASE_URL: http://192.168.0.132:8000
Token Request: {
  url: "http://192.168.0.132:8000/api/livekit/token",
  method: "POST",
  body: { roomName: "...", participantName: "..." }
}
```

4. **Press "Start Call"**

**Expected Logs:**
```
Token Response: {
  hasToken: true,
  tokenLength: 234,
  wsUrl: "wss://...",
  roomName: "..."
}
LiveKit: Successfully connected!
[AgentVideo] 🤖 Agent participant found: { identity: "...", name: "..." }
[AgentVideo] 📹 Video track available
```

---

## 🎬 Step 5: What You Should See

### Successful Connection:

1. **Call Screen Opens** ✅
2. **Agent Joins Room** (check debug panel - press 🐛)
   - Participants: 2
3. **Video Track Appears** ✅
   - You see Avatalk avatar video
   - OR: Fallback animated avatar (if video not ready yet)
4. **Agent Speaks** ✅
   - Audio plays
   - Captions appear (if transcription enabled)
   - Lip movements sync with audio

### Use Debug Panel (🐛 Button):

Press the debug button to see:

```
Room State
  State: connected ✅
  Name: room-123...
  Participants: 2 ✅

Video Tracks (1)
  Track 1:
    Participant: agent ✅
    Subscribed: ✅
    Muted: 🔊
    Enabled: ✅

Audio Tracks (2)
  Track 1: [your mic]
  Track 2: [agent audio] ✅

Recent Events
  [12:34:56] ParticipantConnected: agent ✅
  [12:34:57] TrackPublished: video ✅
  [12:34:57] TrackSubscribed: video ✅
  [12:34:58] TranscriptionReceived: "Hello!" ✅
```

---

## ⚠️ Troubleshooting

### Issue 1: "Failed to connect to backend API"

**Symptoms:**
```
Failed to connect to backend API at http://192.168.0.132:8000
```

**Solutions:**

1. **Check backend is running:**
   ```bash
   curl http://192.168.0.132:8000/health
   ```
   Should return: `{"status":"healthy"}`

2. **Check network:**
   - Is your device/simulator on the same WiFi?
   - Can you ping the IP? `ping 192.168.0.132`

3. **Try localhost for simulator:**
   - iOS Simulator: Use `http://localhost:8000`
   - Android Emulator: Use `http://10.0.2.2:8000`

4. **Check firewall:**
   - Is port 8000 blocked?
   - Try disabling firewall temporarily

5. **Rebuild app after .env change:**
   ```bash
   npm run ios
   ```

---

### Issue 2: "Invalid response: token not found"

**Symptoms:**
```
Invalid response from server: token not found
```

**Solutions:**

1. **Check endpoint exists:**
   ```bash
   curl -X POST http://192.168.0.132:8000/api/livekit/token \
     -H "Content-Type: application/json" \
     -d '{"roomName":"test","participantName":"user"}'
   ```

2. **Check backend logs** for errors

3. **Verify backend environment variables:**
   - LIVEKIT_API_KEY set?
   - LIVEKIT_API_SECRET set?

4. **Check response format** matches:
   ```json
   {
     "token": "...",
     "wsUrl": "...",
     "roomName": "...",
     "expiresIn": 3600
   }
   ```

---

### Issue 3: Agent Never Joins Room

**Symptoms:**
- Frontend connects
- Debug panel shows "Participants: 1"
- No video/audio from agent

**Solutions:**

1. **Check agent_worker.py is running:**
   ```bash
   ps aux | grep agent_worker
   ```

2. **Check agent logs:**
   ```
   Should see: "Joining room: room-123..."
   ```

3. **Check LiveKit dashboard:**
   - Go to your LiveKit Cloud dashboard
   - Check if agent worker is online
   - Check if room was created

4. **Verify environment variables in backend:**
   ```bash
   echo $LIVEKIT_API_KEY
   echo $LIVEKIT_WS_URL
   ```

---

### Issue 4: No Video Track (Only Audio)

**Symptoms:**
- Agent joins and speaks
- No video appears
- Debug shows 0 video tracks

**Solutions:**

1. **Check AVATALK_WS_URL is set in backend:**
   ```bash
   echo $AVATALK_WS_URL
   ```

2. **Check Avatalk service is reachable:**
   ```bash
   # From backend server
   curl $AVATALK_WS_URL
   ```

3. **Check backend agent logs:**
   ```
   Look for: "Avatar session started"
   Or errors: "Failed to connect to Avatalk"
   ```

4. **Verify custom Avatalk plugin installed:**
   ```bash
   pip list | grep avatalk
   ```

5. **Fallback works:**
   - Your animated avatar should still show
   - Press 🐛 to confirm no video tracks

---

### Issue 5: No Transcriptions

**Symptoms:**
- Video and audio work
- No captions appear

**Solutions:**

1. **Check backend config:**
   ```python
   # In agent_worker.py
   room_output_options=RoomOutputOptions(transcription_enabled=True)
   ```

2. **Check DEEPGRAM_API_KEY:**
   ```bash
   echo $DEEPGRAM_API_KEY
   ```

3. **Check debug panel events:**
   - Press 🐛
   - Look for "TranscriptionReceived" events
   - If missing, backend transcription not working

4. **Backend logs:**
   ```
   Look for Deepgram errors
   ```

---

## 📋 Quick Checklist

### Backend:
- [ ] FastAPI server running on port 8000
- [ ] `/api/livekit/token` endpoint exists and working
- [ ] `agent_worker.py` is running
- [ ] All environment variables set (especially AVATALK_WS_URL)
- [ ] Agent shows as online in LiveKit dashboard

### Frontend:
- [ ] `.env` has `API_BASE_URL=http://192.168.0.132:8000`
- [ ] App rebuilt after `.env` change
- [ ] Device/simulator on same network as backend
- [ ] Can reach backend (test with curl or browser)

### Test:
- [ ] Start Call connects to backend
- [ ] Agent joins room (2 participants)
- [ ] Video track appears (or animated fallback)
- [ ] Audio plays from agent
- [ ] Captions show (optional)
- [ ] Debug panel shows correct status

---

## 🔧 Network Configuration Notes

### For iOS Simulator:
```bash
# .env
API_BASE_URL=http://localhost:8000
```

### For Android Emulator:
```bash
# .env
API_BASE_URL=http://10.0.2.2:8000
```

### For Physical Device (Current):
```bash
# .env
API_BASE_URL=http://192.168.0.132:8000  ✅ Already set
```

Make sure device is on same WiFi network!

---

## 🎯 Next Steps

1. **Test token endpoint** with curl (see Step 1)
2. **Verify agent is running** (see Step 2)
3. **Rebuild frontend app** (see Step 4)
4. **Start a call** and press 🐛 button
5. **Check debug panel** for issues

If you encounter errors, refer to the troubleshooting section above!

---

## 📞 Support Commands

### Test Backend Health:
```bash
curl http://192.168.0.132:8000/health
```

### Test Token Endpoint:
```bash
curl -X POST http://192.168.0.132:8000/api/livekit/token \
  -H "Content-Type: application/json" \
  -d '{"roomName":"test","participantName":"user"}'
```

### Check Agent Running:
```bash
ps aux | grep agent_worker
```

### View Backend Logs:
```bash
tail -f backend.log  # or wherever your logs are
```

### Frontend Metro Bundler:
Check the terminal running `npm start` for frontend logs

---

Good luck! 🚀 Your setup looks correct - just need to verify the backend token endpoint and agent are running!

