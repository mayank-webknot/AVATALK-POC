# Integration Checklist

## 🎯 Complete Integration Guide

Use this checklist to ensure frontend and backend are properly integrated.

---

## ✅ Backend Setup

### 1. Dependencies Installed
```bash
cd backend-directory
pip install -r requirements.txt
```

**Verify:**
- [ ] livekit==1.0.17
- [ ] livekit-agents==1.2.16
- [ ] livekit-plugins-elevenlabs==1.2.16
- [ ] livekit-plugins-deepgram==1.2.16
- [ ] livekit-plugins-openai==1.2.16
- [ ] **Custom Avatalk plugin from GitHub** ⚠️

### 2. Environment Variables Set

Create `.env` file in backend directory:

```bash
# LiveKit
LIVEKIT_API_KEY=your_key_here
LIVEKIT_API_SECRET=your_secret_here
LIVEKIT_WS_URL=wss://your-project.livekit.cloud

# AI Services
ELEVEN_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here
DEEPGRAM_API_KEY=your_key_here

# Avatalk (CRITICAL!)
AVATALK_WS_URL=wss://your-avatalk-service.com/ws
```

**Verify:**
- [ ] All keys are valid and not expired
- [ ] AVATALK_WS_URL is accessible from backend server
- [ ] ElevenLabs voice ID `nH3dKNst9otlofjj0qlP` exists

### 3. Agent Worker Running

```bash
python agent_worker.py dev
```

**Expected Output:**
```
INFO:avatalk-avatar-example:Agent worker started
INFO:livekit.agents:Worker registered with LiveKit server
INFO:avatalk-avatar-example:Waiting for rooms to join...
```

**Verify:**
- [ ] No errors in startup logs
- [ ] Agent shows as online in LiveKit dashboard
- [ ] Avatalk WebSocket connection successful

---

## ✅ Frontend Setup

### 1. Dependencies Installed
```bash
cd /Users/mayankmishra/Developer/AvaTalkPOC
npm install
```

**Verify:**
- [ ] @livekit/react-native installed
- [ ] All peer dependencies resolved
- [ ] No npm warnings about missing dependencies

### 2. Environment Variables Set

Check `.env` file:

```bash
# Token service endpoint
LIVEKIT_TOKEN_URL=http://localhost:7860/token
```

**Verify:**
- [ ] Token service is running
- [ ] Can reach token endpoint from device/simulator

### 3. Code Changes Applied

**New Files Created:**
- [ ] `src/components/AgentVideoView.tsx`
- [ ] `src/components/DebugPanel.tsx`
- [ ] `src/hooks/useAgentTranscripts.ts`

**Files Modified:**
- [ ] `src/screens/CallScreen.tsx` - Uses AgentVideoView
- [ ] `src/components/TranscriptPanel.tsx` - Updated props

### 4. Build and Run

```bash
# iOS
npm run ios

# Android
npm run android
```

**Verify:**
- [ ] App builds without errors
- [ ] No TypeScript errors
- [ ] App launches successfully

---

## ✅ Integration Testing

### Test 1: Connection

**Steps:**
1. Start backend agent (`python agent_worker.py dev`)
2. Launch frontend app
3. Go to Lobby Screen
4. Press "Start Call"

**Expected Result:**
- [ ] Frontend connects to LiveKit room
- [ ] Backend agent automatically joins room
- [ ] Room shows 2 participants (user + agent)

**Debug:** Press 🐛 button and check:
- Room state: `connected`
- Participants: `2`
- Local participant has SID

---

### Test 2: Video Track

**Steps:**
1. After connection, wait 2-3 seconds
2. Check main video view

**Expected Result:**
- [ ] Avatalk avatar video appears
- [ ] Video is smooth (no stuttering)
- [ ] Video fills the view properly

**Debug:** Press 🐛 button and check:
- Video Tracks: Should show `1` track
- Track participant: Not your identity (should be agent)
- Subscribed: ✅
- Muted: 🔊
- Enabled: ✅

**If No Video:**
1. Check backend logs for Avatalk connection errors
2. Verify AVATALK_WS_URL is set
3. Check if Avatalk service is running
4. Look for "Track published" in backend logs

---

### Test 3: Audio Track

**Steps:**
1. Wait for agent greeting (should speak automatically)
2. Or speak into microphone

**Expected Result:**
- [ ] Agent responds with audio
- [ ] Audio is clear and understandable
- [ ] No echo or feedback

**Debug:** Press 🐛 button and check:
- Audio Tracks: Should show `2` tracks (yours + agent's)
- Agent's track subscribed: ✅
- Agent's track muted: 🔊

**If No Audio:**
1. Check device volume
2. Verify ElevenLabs API key in backend
3. Check backend logs for TTS errors
4. Verify audio permissions in app

---

### Test 4: Transcriptions

**Steps:**
1. Wait for agent to speak
2. Check for captions below video

**Expected Result:**
- [ ] Captions appear in TranscriptPanel
- [ ] Text matches what agent says
- [ ] Participant name shows "Ava" or agent identity
- [ ] Text updates in real-time

**Debug:** Press 🐛 button and check:
- Recent Events section
- Look for "TranscriptionReceived" events
- Check event log for transcript text

**If No Transcriptions:**
1. Verify `transcription_enabled=True` in backend
2. Check Deepgram API key
3. Look for transcription errors in backend logs

---

### Test 5: Lip Sync

**Steps:**
1. Listen to agent speak
2. Watch avatar video closely

**Expected Result:**
- [ ] Mouth movements match audio
- [ ] Timing is synchronized
- [ ] No delay between audio and video

**If Out of Sync:**
1. Check network latency
2. Verify Avatalk service performance
3. Check backend logs for timing issues
4. May need to adjust buffering settings

---

## ✅ Backend Information Needed

Ask your backend team for these details:

### Critical Information

1. **Avatalk Service**
   - [ ] What is AVATALK_WS_URL?
   - [ ] Is it running and accessible?
   - [ ] Any authentication required?

2. **LiveKit Server**
   - [ ] Production WebSocket URL?
   - [ ] API credentials location?
   - [ ] Which region?

3. **Agent Identity**
   - [ ] What participant identity does agent use?
   - [ ] What name should frontend display?

4. **Video Configuration**
   - [ ] What resolution? (e.g., 512x512)
   - [ ] What framerate? (e.g., 30fps)
   - [ ] What codec? (H.264, VP8?)

5. **Deployment**
   - [ ] Where is agent deployed?
   - [ ] How to check if it's running?
   - [ ] Monitoring dashboard URL?

---

## 🐛 Troubleshooting Quick Reference

### No Video Track
```
Problem: AgentVideoView shows "Waiting for video..."
Check: 
  1. Backend agent running?
  2. AVATALK_WS_URL set?
  3. Avatalk service running?
  4. Press 🐛 - check Video Tracks count
```

### No Audio
```
Problem: Agent doesn't speak
Check:
  1. ELEVEN_API_KEY set in backend?
  2. Voice ID nH3dKNst9otlofjj0qlP exists?
  3. Device volume up?
  4. Press 🐛 - check Audio Tracks
```

### No Transcriptions
```
Problem: No captions appear
Check:
  1. transcription_enabled=True in backend?
  2. DEEPGRAM_API_KEY set?
  3. Press 🐛 - look for TranscriptionReceived events
```

### Agent Never Joins
```
Problem: Only 1 participant in room
Check:
  1. Backend agent_worker.py running?
  2. Check LiveKit dashboard for agent status
  3. Backend logs show "Joining room"?
```

### Lip Sync Issues
```
Problem: Mouth doesn't match audio
Check:
  1. Network latency high?
  2. Avatalk service performance?
  3. Try reducing network congestion
```

---

## 📱 Debug Panel Reference

Press 🐛 button in call screen to see:

**Room State Section:**
- State: Should be `connected`
- Name: Your room name
- Participants: Should be `2` (you + agent)

**Video Tracks Section:**
- Count: Should be `1` (agent's avatar)
- Subscribed: Should be `✅`
- Muted: Should be `🔊` (unmuted)
- Enabled: Should be `✅`

**Audio Tracks Section:**
- Count: Should be `2` (yours + agent's)
- Agent's track subscribed: `✅`

**Recent Events Section:**
- Look for: TrackPublished, TrackSubscribed
- Look for: TranscriptionReceived
- Check timestamps for delays

---

## ✅ Success Criteria

Your integration is successful when:

1. **Video Works**
   - ✅ Avatalk avatar video displays
   - ✅ Video is smooth and clear
   - ✅ Avatar appears within 3-5 seconds of connection

2. **Audio Works**
   - ✅ Agent greets user automatically
   - ✅ Agent responds to user speech
   - ✅ Audio is clear and understandable

3. **Transcriptions Work**
   - ✅ Captions appear when agent speaks
   - ✅ Text is accurate
   - ✅ Updates in real-time

4. **Synchronization**
   - ✅ Lip movements match audio
   - ✅ No noticeable delay
   - ✅ Captions sync with speech

5. **User Experience**
   - ✅ Connection happens quickly (< 5 seconds)
   - ✅ No errors or crashes
   - ✅ Can toggle captions on/off
   - ✅ Debug panel provides useful info

---

## 📚 Documentation Reference

- **QUICK_START.md** - 3-step quick test
- **FRONTEND_CHANGES_SUMMARY.md** - What changed in frontend
- **BACKEND_REQUIREMENTS.md** - What frontend needs from backend
- **BACKEND_SETUP_GUIDE.md** - Backend configuration details
- **BACKEND_INTEGRATION_GUIDE.md** - Technical integration details

---

## 🎯 Final Checklist

Before going to production:

- [ ] All environment variables documented
- [ ] Backend agent runs reliably
- [ ] Avatalk service is stable
- [ ] All API keys have proper limits/billing
- [ ] Error handling tested
- [ ] Network issues handled gracefully
- [ ] Monitoring and logging in place
- [ ] Load testing completed
- [ ] User acceptance testing done

---

## 🆘 Getting Help

If stuck:

1. **Check Debug Panel** (🐛 button)
2. **Check Backend Logs** (`tail -f backend.log`)
3. **Check LiveKit Dashboard** (livekit.io)
4. **Review Documentation** (see above)
5. **Check Console Logs** (React Native debugger)

Key log searches:
```bash
# Backend
grep -i error backend.log
grep -i avatalk backend.log
grep -i "track published" backend.log

# Frontend
# Look for: [AgentVideo], [AgentTranscripts], [DebugPanel]
```

---

**Integration Status:** ⬜ Not Started | 🟨 In Progress | ✅ Complete

Track your progress with this checklist and refer to specific documentation as needed!

