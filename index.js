/**
 * @format
 */

import 'react-native-get-random-values';

// Import and register globals for LiveKit React Native
// This must be called before any LiveKit operations
import {registerGlobals as registerLiveKitGlobals} from '@livekit/react-native';
import {registerGlobals as registerWebRTCGlobals} from '@livekit/react-native-webrtc';

// Register LiveKit React Native globals (includes proper WebSocket for RN)
registerLiveKitGlobals();

// Register WebRTC globals - required for WebRTC operations
registerWebRTCGlobals();

// Add base64FromArrayBuffer function for LiveKit compatibility
// This function is expected by LiveKit libraries
// Using manual base64 encoding to avoid any potential circular references with Buffer
if (typeof global.base64FromArrayBuffer === 'undefined') {
  global.base64FromArrayBuffer = function(arrayBuffer) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const bytes = new Uint8Array(arrayBuffer);
    let result = '';
    let i = 0;
    
    while (i < bytes.length) {
      const a = bytes[i++];
      const b = i < bytes.length ? bytes[i++] : 0;
      const c = i < bytes.length ? bytes[i++] : 0;
      
      const bitmap = (a << 16) | (b << 8) | c;
      
      result += chars.charAt((bitmap >> 18) & 63);
      result += chars.charAt((bitmap >> 12) & 63);
      result += i - 2 < bytes.length ? chars.charAt((bitmap >> 6) & 63) : '=';
      result += i - 1 < bytes.length ? chars.charAt(bitmap & 63) : '=';
      }
    
    return result;
  };
}

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
