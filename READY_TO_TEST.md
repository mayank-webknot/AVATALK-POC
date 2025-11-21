# 🎉 Ready to Test!

## ✅ Current Status

### Frontend: READY ✅
```
✅ Video track integration complete (AgentVideoView)
✅ Transcription support added (useAgentTranscripts)
✅ Debug panel implemented (🐛 button)
✅ Environment configured (API_BASE_URL=http://192.168.0.132:8000)
✅ All code changes complete
```

### Backend: RUNNING ✅
```
✅ Server running on http://192.168.0.132:8000
✅ Health endpoint accessible
✅ FastAPI service active
```

### Status: NEEDS VERIFICATION ⚠️
```
⚠️  Token endpoint needs to be verified
⚠️  Agent worker (agent_worker.py) status unknown
⚠️  Avatalk service configuration unknown
```

---

## 🧪 Quick Test (Run This First!)

Open your terminal and run:

```bash
cd /Users/mayankmishra/Developer/AvaTalkPOC
./test-backend.sh
```

This will test:
1. ✅ Health endpoint
2. ✅ Root endpoint  
3. ⚠️ **Token endpoint (CRITICAL)**

**What to look for:**

```
✅ Token endpoint working!
   Response: {
     "token": "eyJhbG...",
     "wsUrl": "wss://...",
     "roomName": "test-room"
   }
```

---

## 🎯 Next Steps Based on Test Results

### Scenario A: Token Endpoint Works ✅

**If test shows:** `✅ Token endpoint working!`

**Then:**

1. **Check if agent_worker.py is running:**
   ```bash
   # In your backend terminal/directory
   ps aux | grep agent_worker
   ```

2. **If not running, start it:**
   ```bash
   python agent_worker.py dev
   ```

3. **Rebuild and test frontend:**
   ```bash
   cd /Users/mayankmishra/Developer/AvaTalkPOC
   npm run ios
   # or
   npm run android
   ```

4. **In the app:**
   - Press "Start Call"
   - Press 🐛 button to see debug info
   - Check if agent joins (Participants: 2)
   - Check if video track appears

5. **Expected result:**
   - ✅ Connection succeeds
   - ✅ Agent joins room
   - ✅ Video appears (Avatalk avatar)
   - ✅ Audio plays
   - ✅ Captions show (optional)

---

### Scenario B: Token Endpoint 404 ❌

**If test shows:** `❌ Token endpoint failed (HTTP 404)`

**Your backend token endpoint might be at a different path.**

**Check your backend code for one of these:**
- `/token`
- `/livekit/token`
- `/api/token`
- `/api/livekit/token` ← (your frontend expects this)

**To fix, update frontend:**

```typescript
// File: src/services/livekitToken.ts
// Line 43, change to match your backend:

const endpointUrl = `${apiBaseUrl}/YOUR_ACTUAL_ENDPOINT`;

// Examples:
// const endpointUrl = `${apiBaseUrl}/token`;
// const endpointUrl = `${apiBaseUrl}/livekit/token`;
```

Then rebuild:
```bash
npm run ios
```

---

### Scenario C: Can't Connect to Backend ❌

**If test shows:** `Connection refused` or timeout

**Possible issues:**

1. **Backend not running**
   - Check if backend process is active
   - Restart backend server

2. **Wrong IP address**
   - Verify IP: `ifconfig | grep inet`
   - Update .env if needed

3. **Firewall blocking**
   - Temporarily disable firewall
   - Or allow port 8000

4. **Different network**
   - Make sure device on same WiFi as backend
   - Try `localhost` if using simulator:
     ```bash
     # .env
     API_BASE_URL=http://localhost:8000
     ```

---

## 📱 Testing in App

### Step 1: Rebuild App

**IMPORTANT:** After ANY `.env` change, you must rebuild:

```bash
npm run ios
# or
npm run android
```

React Native Config only reads `.env` at build time!

### Step 2: Launch and Check Logs

Watch the Metro bundler terminal for:

```
🔍 [DEBUG] API_BASE_URL: http://192.168.0.132:8000
Token Request: { url: "http://192.168.0.132:8000/api/livekit/token", ... }
Token Response: { hasToken: true, wsUrl: "wss://...", ... }
LiveKit: Successfully connected!
```

### Step 3: Start Call

1. Open app
2. Go to Lobby Screen
3. Press "Start Call"
4. Wait for connection (2-5 seconds)

### Step 4: Use Debug Panel

Press the **🐛 button** in call screen to see:

**What Success Looks Like:**
```
Room State
  State: connected ✅
  Participants: 2 ✅

Video Tracks (1)
  Participant: agent ✅
  Subscribed: ✅
  Muted: 🔊
  Enabled: ✅

Recent Events
  [12:34] ParticipantConnected: agent ✅
  [12:35] TrackPublished: video ✅
  [12:35] TrackSubscribed: video ✅
```

**What Problem Looks Like:**
```
Room State
  State: connected ✅
  Participants: 1 ❌  (should be 2!)

Video Tracks (0) ❌  (should be 1!)

Recent Events
  [12:34] Connected
  (no agent joined)
```

---

## 🐛 If Agent Doesn't Join

### Check 1: Is agent_worker.py running?

```bash
ps aux | grep agent_worker
```

**If not:** Start it!
```bash
cd your-backend-directory
python agent_worker.py dev
```

### Check 2: Backend environment variables

```bash
echo $LIVEKIT_API_KEY
echo $LIVEKIT_API_SECRET
echo $LIVEKIT_WS_URL
echo $AVATALK_WS_URL  # ← CRITICAL for video!
```

**If empty:** Environment not loaded!

```bash
# Load .env manually
export $(cat .env | xargs)

# Then start agent
python agent_worker.py dev
```

### Check 3: Agent logs

Look for in agent terminal:
```
INFO: Agent worker started ✅
INFO: Worker registered with LiveKit server ✅
INFO: Waiting for rooms to join... ✅
```

When you start a call:
```
INFO: Joining room: room-123... ✅
INFO: Connected to room ✅
INFO: Avatar session started ✅
```

If you see errors:
```
ERROR: Failed to connect to Avatalk service ❌
→ Check AVATALK_WS_URL

ERROR: Invalid LiveKit credentials ❌
→ Check LIVEKIT_API_KEY and LIVEKIT_API_SECRET

ERROR: Failed to initialize ElevenLabs ❌
→ Check ELEVEN_API_KEY
```

---

## 📊 Success Checklist

When everything works, you'll see:

### In Frontend App:
- [x] Call screen opens without errors
- [x] Video shows (Avatalk avatar or animated fallback)
- [x] Agent speaks (audio plays)
- [x] Captions appear (optional)
- [x] Debug panel shows:
  - Participants: 2
  - Video tracks: 1
  - Audio tracks: 2

### In Backend Logs:
- [x] "Agent worker started"
- [x] "Joining room: room-xyz"
- [x] "Avatar session started"
- [x] No error messages

### In LiveKit Dashboard:
- [x] Room created
- [x] 2 participants (you + agent)
- [x] Agent has video track published
- [x] Agent has audio track published

---

## 🆘 Quick Troubleshooting

### Frontend can't connect
```bash
./test-backend.sh  # Test backend endpoints
```

### Agent doesn't join
```bash
ps aux | grep agent_worker  # Check if running
python agent_worker.py dev  # Start if needed
```

### No video track
```bash
echo $AVATALK_WS_URL  # Check if set
# Should output: wss://avatalk-service.com/ws
```

### No audio
```bash
echo $ELEVEN_API_KEY  # Check if set
```

### No captions
```bash
echo $DEEPGRAM_API_KEY  # Check if set
# Also verify transcription_enabled=True in agent code
```

---

## 📚 Documentation Reference

- **FINAL_SETUP_GUIDE.md** - Complete setup and troubleshooting ⭐
- **INTEGRATION_CHECKLIST.md** - Step-by-step testing guide
- **FRONTEND_CHANGES_SUMMARY.md** - What changed in frontend
- **BACKEND_REQUIREMENTS.md** - What backend needs
- **BACKEND_SETUP_GUIDE.md** - Backend configuration
- **test-backend.sh** - Backend testing script ⭐

---

## 🎯 Your Action Items

1. **Run test script:**
   ```bash
   ./test-backend.sh
   ```

2. **If token endpoint works:**
   - Start agent_worker.py
   - Rebuild frontend app
   - Test connection

3. **If token endpoint 404:**
   - Find correct endpoint in backend
   - Update livekitToken.ts
   - Rebuild app

4. **Use debug panel (🐛)** to diagnose issues

5. **Check agent logs** for errors

6. **Refer to FINAL_SETUP_GUIDE.md** for detailed troubleshooting

---

## ✨ Summary

Your frontend is **100% ready**! The setup is complete with:

- ✅ Real video track support (AgentVideoView)
- ✅ Live transcriptions (captions)
- ✅ Debug tools (🐛 panel)
- ✅ Comprehensive error handling
- ✅ Environment properly configured

**All you need now:**
1. Verify token endpoint exists
2. Start agent_worker.py
3. Test!

**Ready to rock! 🚀** Run `./test-backend.sh` to get started!

