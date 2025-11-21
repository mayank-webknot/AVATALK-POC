# Quick Start Guide

## 🚀 Getting Started with Updated Frontend

### What Changed?

Your frontend now displays the **real Avatalk video avatar** from your backend agent instead of the custom illustrated avatar.

---

## ⚡ Quick Test (3 Steps)

### 1. Make sure backend is running
```bash
# In your backend directory
python agent_worker.py dev
```

### 2. Rebuild your app
```bash
# In this directory
npm run ios
# or
npm run android
```

### 3. Test the call
1. Open app
2. Press "Start Call"
3. Wait for agent to connect
4. You should see the real Avatalk avatar video!

---

## 🐛 Debugging

Press the **🐛 button** in the call screen to see:
- Connection status
- Video/audio tracks
- Agent participant info
- Event log

---

## 📋 What Backend Needs to Provide

Ask your backend team for:

1. **LiveKit Server URL** (wss://...)
2. **Agent Participant Identity** (what name does agent use?)
3. **Avatalk Service Status** (is it running and configured?)
4. **Environment Variables** (are they all set?)

See `BACKEND_REQUIREMENTS.md` for full details.

---

## 📁 New Files

- `src/components/AgentVideoView.tsx` - Displays agent video
- `src/components/DebugPanel.tsx` - Debug tools
- `src/hooks/useAgentTranscripts.ts` - Transcription listener

---

## 📖 Full Documentation

- **FRONTEND_CHANGES_SUMMARY.md** - All changes explained
- **BACKEND_INTEGRATION_GUIDE.md** - Technical integration details
- **BACKEND_REQUIREMENTS.md** - What we need from backend

---

## ✅ Expected Behavior

When working correctly:
- ✅ Video shows Avatalk animated avatar
- ✅ Audio plays when agent speaks
- ✅ Captions show what agent says
- ✅ Lip sync matches audio perfectly

---

## 🆘 Need Help?

1. Check debug panel (🐛 button)
2. Read `FRONTEND_CHANGES_SUMMARY.md` troubleshooting section
3. Verify backend agent is running
4. Check LiveKit dashboard for room/participant status

