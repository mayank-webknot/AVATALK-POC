# Testing Transcripts - Debug Guide

## Why Transcripts Aren't Working

Transcripts require a **LiveKit Agent** (backend) to send data messages. Your frontend is ready and listening, but there's no agent sending data.

---

## Check Console Logs

After joining a room, look for these logs in DevTools:

### ✅ Good Signs (Listener is Ready):
```
[Transcripts] Setting up data listener for room: xxx
[Transcripts] Listener attached successfully
```

### ❌ Bad Signs (No Data):
```
[Transcripts] Not enabled or no room
```

### 🎯 When Data is Received:
```
[Transcripts] Data received: {topic: "transcript", kind: ..., participantIdentity: "..."}
[Transcripts] Decoded transcript: {message: "...", author: "..."}
```

---

## Quick Test: Send Transcript Manually

Add this test button to your app to simulate receiving a transcript:

### Option 1: Test with Local Participant (Send to Yourself)

Add to `CallScreen.tsx`:

```typescript
// Inside CallScreen component, before return:
const room = useRoomContext();

const testTranscript = async () => {
  if (!room?.localParticipant) {
    console.log('No local participant');
    return;
  }
  
  const payload = {
    message: 'This is a test transcript!',
    author: 'Test User',
    timestamp: Date.now(),
  };
  
  const json = JSON.stringify(payload);
  const data = new Uint8Array(json.split('').map(char => char.charCodeAt(0)));
  
  await room.localParticipant.publishData(data, {
    reliable: true,
    topic: 'transcript',
  });
  
  console.log('Test transcript sent!');
};

// In JSX, add a test button:
<Pressable onPress={testTranscript} style={{padding: 10, backgroundColor: 'green'}}>
  <Text style={{color: 'white'}}>Send Test Transcript</Text>
</Pressable>
```

---

## Option 2: Check if Backend Agent is Running

Your backend needs to:

1. **Join the same room** as the frontend
2. **Send data messages** with this format:

```python
# Python example (if using livekit-agents)
import json
from livekit import rtc

# In your agent code:
payload = json.dumps({
    "message": "Hello from AI!",
    "author": "AI Agent",
    "timestamp": int(time.time() * 1000)
})

await room.local_participant.publish_data(
    payload.encode(),
    reliable=True,
    topic="transcript"  # IMPORTANT: Must be "transcript"
)
```

```javascript
// Node.js example
const payload = JSON.stringify({
  message: 'Hello from AI!',
  author: 'AI Agent',
  timestamp: Date.now()
});

await room.localParticipant.publishData(
  new TextEncoder().encode(payload),
  { reliable: true, topic: 'transcript' }
);
```

---

## Common Issues

### 1. Wrong Topic Name
❌ `topic: "transcripts"` (with 's')  
✅ `topic: "transcript"` (no 's')

### 2. Wrong Data Format
❌ Sending raw string  
✅ Sending JSON with `{message, author, timestamp}`

### 3. No Agent Connected
- Check if your backend agent is running
- Verify agent joined the same room
- Check backend logs for errors

### 4. Agent Not Publishing Data
- Verify agent has permission to publish data
- Check `canPublishData: true` in token

---

## Expected Flow

```mermaid
sequenceDiagram
    participant FE as Frontend (React Native)
    participant LK as LiveKit Server
    participant BE as Backend Agent

    FE->>LK: Join room
    BE->>LK: Join same room
    BE->>LK: publishData({message: "...", topic: "transcript"})
    LK->>FE: DataReceived event
    FE->>FE: Decode & display transcript
```

---

## Debugging Steps

1. **Join a room in the app**
2. **Open DevTools Console** (in Metro/browser)
3. **Look for these logs**:
   ```
   [Transcripts] Setting up data listener for room: xxx
   [Transcripts] Listener attached successfully
   ```
4. **If you see those**, the frontend is ready!
5. **Now check backend**:
   - Is agent running?
   - Did agent join the room?
   - Is agent sending data?

---

## Quick Backend Test (Python)

```python
# test_transcript.py
import asyncio
import json
from livekit import api, rtc

async def test():
    # Get token from your backend
    token = "your-token-here"
    url = "wss://cenomipoc-2d7h8693.livekit.cloud"
    
    room = rtc.Room()
    await room.connect(url, token)
    
    print("Connected to room!")
    
    # Send test transcript
    payload = json.dumps({
        "message": "Test transcript from Python!",
        "author": "Backend Test",
        "timestamp": int(time.time() * 1000)
    })
    
    await room.local_participant.publish_data(
        payload.encode(),
        reliable=True,
        topic="transcript"
    )
    
    print("Transcript sent!")
    await asyncio.sleep(2)

asyncio.run(test())
```

---

## Summary

✅ **Frontend is ready** (listening for data)  
❌ **Backend not sending** (no agent publishing transcripts)  

**Next Steps**:
1. Check console logs to confirm listener is active
2. Implement backend agent to send transcript data
3. Or use the test button above to simulate it

---

## Need Help?

**Console shows**: `[Transcripts] Listener attached successfully`  
→ Frontend is working! Problem is backend.

**Console shows**: `[Transcripts] Not enabled or no room`  
→ Room not connected yet or hook disabled.

**Console shows nothing**:  
→ Check if `useTranscripts` hook is being called.

---

**Bottom line**: Your app is ready to receive transcripts. You just need a backend agent to send them!
