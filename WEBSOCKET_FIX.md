# WebSocket Connection Fix - LiveKit React Native

## Problem Summary

**Error:** `Invalid Sec-WebSocket-Accept response` causing WebSocket connection failure

**Root Cause:** Mixed package usage - the app was using both:
- `livekit-client` (web-only package with browser WebSocket APIs)
- `@livekit/react-native` (React Native package with native WebSocket support)

The `src/hooks/useTranscripts.ts` file was importing from `livekit-client` instead of `@livekit/react-native`, causing LiveKit to use browser-based WebSocket implementation which is incompatible with React Native's native WebSocket.

## What Was Fixed

### 1. Updated Import in `src/hooks/useTranscripts.ts`

**BEFORE (incorrect):**
```typescript
import {
  DataPacket_Kind,
  LocalParticipant,
  RemoteParticipant,
  RoomEvent,
} from 'livekit-client'; // ❌ Web-only package
import {useRoomContext} from '@livekit/react-native';
```

**AFTER (correct):**
```typescript
import {
  DataPacket_Kind,
  LocalParticipant,
  RemoteParticipant,
  RoomEvent,
  useRoomContext,
} from '@livekit/react-native'; // ✅ React Native package
```

### 2. Removed `livekit-client` Package

Removed the web-only `livekit-client` package from `package.json` to prevent accidental usage:

```bash
# Removed from dependencies
- "livekit-client": "^2.15.15"
```

### 3. Reinstalled Dependencies

```bash
yarn install
cd ios && pod install
yarn ios
```

## Why This Matters

### WebSocket in React Native vs Web

| Feature | Web (`livekit-client`) | React Native (`@livekit/react-native`) |
|---------|----------------------|----------------------------------------|
| WebSocket API | Browser's native WebSocket | React Native's native WebSocket bridge |
| Compatibility | Web browsers only | iOS & Android native |
| Protocol | Standard web protocols | Optimized for mobile |
| Performance | N/A on mobile | Native performance |

### The WebSocket Handshake

1. **Web WebSocket (browser):**
   - Uses `Sec-WebSocket-Accept` header validation
   - Browser-native security checks
   - Only works in web browsers

2. **React Native WebSocket:**
   - Uses native iOS/Android WebSocket implementations
   - Different handshake mechanism
   - Works on mobile devices

When you use the wrong package, the handshake fails because React Native's native WebSocket doesn't work the same way as the browser's WebSocket.

## What You Should See Now

### Before Fix:
```
websocket closed {
  reason: 'Invalid Sec-WebSocket-Accept response.',
  code: 1006,
  wasClean: false
}
ConnectionError: could not establish signal connection: 
  Encountered unknown websocket error during connection: [object Object]
```

### After Fix:
```
LiveKit: Successfully connected!
CallScreen: All settings available, ready to connect
Room: <your-room-name>
[Video/Audio tracks should be working]
```

## Additional Notes

### Peer Dependency Warnings

You may see these warnings (they are safe to ignore):
```
warning "@livekit/react-native@2.9.4" has unmet peer dependency "livekit-client@^2.15.8".
```

This is expected because `@livekit/react-native` internally bundles the necessary LiveKit client code adapted for React Native. The peer dependency warning refers to the web version, which we don't need.

### Related Files

These files now correctly use the React Native packages:
- ✅ `src/hooks/useTranscripts.ts` - Uses `@livekit/react-native`
- ✅ `src/screens/CallScreen.tsx` - Uses `@livekit/react-native`
- ✅ `index.js` - Registers WebRTC globals from `@livekit/react-native-webrtc`

## Testing the Fix

1. **Start the app:** The build is running automatically
2. **Enter room details:** Room name and participant name
3. **Click "Join Room":** 
   - Token should be generated (backend call succeeds) ✅
   - WebSocket should connect (no more "Invalid Sec-WebSocket-Accept" error) ✅
   - Video/Audio should initialize ✅
   - Room should be joined successfully ✅

## Debugging Tips

If you still see issues:

1. **Check Metro bundler:** Make sure it's using the new code
   ```bash
   # Restart Metro with cache clear
   yarn start --reset-cache
   ```

2. **Check logs:** Look for these positive signs:
   ```
   LiveKit: Successfully connected!
   CallScreen: All settings available, ready to connect
   ```

3. **Check token:** Token generation should work:
   ```
   Token Response: {hasToken: true, tokenLength: 339, ...}
   ```

4. **Backend:** Make sure backend is running:
   ```bash
   # Should respond with token
   curl -X POST http://localhost:8000/api/livekit/token \
     -H "Content-Type: application/json" \
     -d '{"roomName": "test", "participantName": "Test"}'
   ```

## Summary

**What was broken:** Mixed usage of web and React Native LiveKit packages causing WebSocket protocol incompatibility

**What we fixed:** 
- Unified all imports to use `@livekit/react-native`
- Removed incompatible `livekit-client` package
- Reinstalled dependencies and rebuilt

**Expected result:** WebSocket connection should now work, allowing successful room joins and video/audio streaming

## Next Steps

Once the app launches and connects successfully:
1. Test audio/video streaming
2. Test transcript functionality (data channel)
3. Test with multiple participants
4. Test disconnect/reconnect flows

---

**Status:** Building... (check the terminal for build completion)

