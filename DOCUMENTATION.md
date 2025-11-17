================================================================================
                    AVATALK LIVEKIT POC - COMPLETE DOCUMENTATION
================================================================================

TABLE OF CONTENTS
=================
1. Project Overview
2. Architecture & Technology Stack
3. Project Structure
4. Environment Setup
5. Installation & Configuration
6. Code Walkthrough (File by File)
7. Data Flow & User Journey
8. Key Features Implementation
9. Troubleshooting
10. Future Enhancements

================================================================================
1. PROJECT OVERVIEW
================================================================================

WHAT IS THIS PROJECT?
---------------------
AvaTalk POC is a React Native mobile application that demonstrates real-time 
video/audio communication using LiveKit. It allows users to:
- Create or join LiveKit rooms
- Participate in video/audio calls
- Send and receive real-time transcripts via data channels
- Control microphone muting
- View local and remote participants

KEY CHARACTERISTICS:
- Client-side room creation (no backend required for POC)
- Client-side token generation (for POC only)
- Direct connection to LiveKit server
- Works with LiveKit agent workers (automatically joins rooms)

TECHNOLOGY STACK:
- React Native 0.82.1
- TypeScript
- LiveKit React Native SDK (@livekit/react-native)
- React Navigation (Stack Navigator)
- Zustand (State Management)
- React Query (Data Fetching - currently minimal usage)
- Tailwind CSS (via react-native-tailwindcss)

================================================================================
2. ARCHITECTURE & TECHNOLOGY STACK
================================================================================

ARCHITECTURE PATTERN:
---------------------
The app follows a component-based architecture with:
- Context API for LiveKit connection state
- Zustand for session/transcript state
- Custom hooks for business logic
- Screen-based navigation

TECHNOLOGY BREAKDOWN:
---------------------

1. REACT NATIVE (0.82.1)
   - Cross-platform mobile framework
   - Uses Hermes JavaScript engine
   - Supports both iOS and Android

2. LIVEKIT (@livekit/react-native)
   - Real-time communication SDK
   - Handles WebRTC connections
   - Manages video/audio tracks
   - Provides data channel for transcripts

3. REACT NAVIGATION (@react-navigation/native-stack)
   - Navigation between screens
   - Stack-based navigation (Lobby → Call)

4. ZUSTAND (zustand)
   - Lightweight state management
   - Used for transcript storage
   - Simple API, no boilerplate

5. REACT QUERY (@tanstack/react-query)
   - Data fetching and caching
   - Currently minimal usage (can be expanded)

6. JOSE (jose)
   - JWT token generation
   - Used for LiveKit access tokens
   - Client-side token signing

7. REACT NATIVE CONFIG (react-native-config)
   - Environment variable management
   - Loads .env file at build time

8. REACT NATIVE PERMISSIONS (react-native-permissions)
   - Camera and microphone permission handling
   - Platform-specific permission requests

================================================================================
3. PROJECT STRUCTURE
================================================================================

AvaTalkPOC/
├── android/                    # Android native code
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml  # Permissions & app config
│   │   │   └── java/                # Kotlin/Java code
│   ├── build.gradle
│   └── settings.gradle         # Includes LiveKit WebRTC module
│
├── ios/                        # iOS native code
│   ├── AvaTalkPOC/
│   │   ├── AppDelegate.swift
│   │   └── Info.plist
│   └── Podfile                 # CocoaPods dependencies
│
├── src/                        # Source code
│   ├── components/             # Reusable UI components
│   │   ├── ErrorBanner.tsx     # Error display component
│   │   ├── MicButton.tsx       # Microphone toggle button
│   │   ├── SelfView.tsx        # Video participant view
│   │   └── TranscriptPanel.tsx  # Transcript display
│   │
│   ├── context/                # React Context providers
│   │   └── LiveKitContext.tsx  # LiveKit connection state
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useConnection.ts    # Connection management
│   │   ├── usePermissions.ts   # Permission handling
│   │   └── useTranscripts.ts   # Transcript management
│   │
│   ├── navigation/             # Navigation configuration
│   │   └── RootNavigator.tsx   # Stack navigator setup
│   │
│   ├── providers/              # App-level providers
│   │   └── AppProviders.tsx     # Wraps app with providers
│   │
│   ├── screens/                # Screen components
│   │   ├── LobbyScreen.tsx     # Room entry screen
│   │   └── CallScreen.tsx      # Active call screen
│   │
│   ├── services/               # Business logic services
│   │   └── livekitToken.ts     # Token generation
│   │
│   ├── state/                  # State management
│   │   └── useSessionStore.ts  # Zustand store for transcripts
│   │
│   ├── theme/                  # Theming
│   │   └── colors.ts           # Color palette
│   │
│   └── types/                  # TypeScript type definitions
│       ├── livekit.ts          # LiveKit types
│       └── livekit-react-native.d.ts  # Type declarations
│
├── App.tsx                     # Root component
├── index.js                    # Entry point
├── package.json                # Dependencies
├── babel.config.js             # Babel configuration
├── tsconfig.json               # TypeScript configuration
└── .env                        # Environment variables (create this)

================================================================================
4. ENVIRONMENT SETUP
================================================================================

REQUIRED ENVIRONMENT VARIABLES:
--------------------------------
Create a `.env` file in the project root with:

LIVEKIT_WS_URL=wss://your-livekit-domain.com
LIVEKIT_API_KEY=your-api-key
LIVEKIT_API_SECRET=your-api-secret

WHERE TO GET THESE VALUES:
--------------------------

1. LIVEKIT_WS_URL:
   - LiveKit Cloud: Found in your project dashboard
   - Format: wss://your-project.livekit.cloud
   - Self-hosted: Your LiveKit server WebSocket URL

2. LIVEKIT_API_KEY & LIVEKIT_API_SECRET:
   - LiveKit Cloud: 
     * Go to https://cloud.livekit.io
     * Navigate to Settings → API Keys
     * Click "Create API Key"
     * Copy the Key and Secret
   - Self-hosted:
     * Check your LiveKit server configuration
     * Usually in environment variables or config files

IMPORTANT NOTES:
----------------
- The .env file should be in .gitignore (never commit secrets)
- For production, generate tokens server-side (not client-side)
- Client-side token generation is for POC only

================================================================================
5. INSTALLATION & CONFIGURATION
================================================================================

STEP 1: INSTALL DEPENDENCIES
----------------------------
npm install

This installs all packages listed in package.json:
- React Native core
- LiveKit SDK
- Navigation libraries
- State management
- UI libraries
- etc.

STEP 2: CONFIGURE ANDROID (if building for Android)
----------------------------------------------------
1. Android permissions are already configured in:
   android/app/src/main/AndroidManifest.xml

2. LiveKit WebRTC module is configured in:
   android/settings.gradle

3. Build and run:
   npm run android
   OR
   npx react-native run-android

STEP 3: CONFIGURE iOS (if building for iOS)
-------------------------------------------
1. Install CocoaPods dependencies:
   cd ios
   pod install
   cd ..

2. Make sure Xcode is installed and configured

3. Build and run:
   npm run ios
   OR
   npx react-native run-ios

STEP 4: CREATE .ENV FILE
------------------------
Copy the environment variables template and fill in your values:
- LIVEKIT_WS_URL
- LIVEKIT_API_KEY
- LIVEKIT_API_SECRET

STEP 5: START METRO BUNDLER
----------------------------
npm start

This starts the React Native development server on port 8081.

================================================================================
6. CODE WALKTHROUGH (FILE BY FILE)
================================================================================

6.1 ENTRY POINT: index.js
-------------------------
Location: /index.js

WHAT IT DOES:
- Registers the app component with React Native
- This is the first file executed when the app starts

CODE BREAKDOWN:
```javascript
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
```

EXPLANATION:
- AppRegistry: React Native's way to register root components
- appName: "AvaTalkPOC" (from app.json)
- App: Our main App component (from App.tsx)

FLOW:
1. App starts
2. index.js executes
3. Registers App component
4. App.tsx renders

-------------------------------------------------------------------------------

6.2 ROOT COMPONENT: App.tsx
----------------------------
Location: /App.tsx

WHAT IT DOES:
- Root component of the application
- Sets up SafeAreaProvider for safe area handling
- Configures StatusBar
- Wraps app with AppProviders

CODE BREAKDOWN:
```typescript
function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppProviders>
        <RootNavigator />
      </AppProviders>
    </SafeAreaProvider>
  );
}
```

COMPONENT HIERARCHY:
SafeAreaProvider
  └── StatusBar
  └── AppProviders
      └── RootNavigator
          └── (Screens)

EXPLANATION:
- SafeAreaProvider: Handles safe areas (notches, status bars)
- StatusBar: Controls status bar appearance
- AppProviders: Wraps app with context providers
- RootNavigator: Handles screen navigation

-------------------------------------------------------------------------------

6.3 APP PROVIDERS: AppProviders.tsx
-----------------------------------
Location: /src/providers/AppProviders.tsx

WHAT IT DOES:
- Wraps the app with necessary context providers
- Sets up React Query for data fetching
- Provides LiveKit context
- Configures navigation container

CODE BREAKDOWN:
```typescript
const queryClient = new QueryClient();

export const AppProviders: React.FC<Props> = ({children}) => (
  <QueryClientProvider client={queryClient}>
    <LiveKitProvider>
      <NavigationContainer>{children}</NavigationContainer>
    </LiveKitProvider>
  </QueryClientProvider>
);
```

PROVIDER HIERARCHY (Outer to Inner):
1. QueryClientProvider: React Query for data fetching/caching
2. LiveKitProvider: LiveKit connection state management
3. NavigationContainer: React Navigation setup

WHY THIS ORDER:
- QueryClientProvider is outermost (can be used anywhere)
- LiveKitProvider needs to be available to all screens
- NavigationContainer wraps the actual screen components

-------------------------------------------------------------------------------

6.4 LIVEKIT CONTEXT: LiveKitContext.tsx
---------------------------------------
Location: /src/context/LiveKitContext.tsx

WHAT IT DOES:
- Manages LiveKit connection state globally
- Provides connection settings (token, URL, room name)
- Exposes methods to set/reset connection

CODE BREAKDOWN:
```typescript
const defaultState: LiveKitSettings = {
  wsUrl: '',
  token: '',
  roomName: undefined,
  shouldConnect: false,
};

export const LiveKitProvider: React.FC<Props> = ({children}) => {
  const [settings, setSettings] = useState<LiveKitSettings>(defaultState);

  const setConnection = useCallback(
    (cfg: Partial<LiveKitSettings>) => {
      setSettings(prev => ({...prev, ...cfg}));
    },
    [],
  );

  const reset = useCallback(() => {
    setSettings(defaultState);
  }, []);
  // ...
};
```

STATE STRUCTURE:
- wsUrl: LiveKit WebSocket URL
- token: JWT access token
- roomName: Current room name
- shouldConnect: Flag to trigger connection

METHODS:
- setConnection: Updates connection settings
- reset: Clears connection state

USAGE:
- Accessed via useContext(LiveKitContext)
- Used in useConnection hook
- Updated when user joins a room

-------------------------------------------------------------------------------

6.5 NAVIGATION: RootNavigator.tsx
----------------------------------
Location: /src/navigation/RootNavigator.tsx

WHAT IT DOES:
- Defines navigation structure
- Sets up stack navigator with two screens
- Configures navigation options

CODE BREAKDOWN:
```typescript
export type RootStackParamList = {
  Lobby: undefined;
  Call: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => (
  <Stack.Navigator
    initialRouteName="Lobby"
    screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Lobby" component={LobbyScreen} />
    <Stack.Screen name="Call" component={CallScreen} />
  </Stack.Navigator>
);
```

SCREENS:
1. Lobby: Entry screen (initial route)
2. Call: Active call screen

NAVIGATION FLOW:
Lobby Screen → (User joins) → Call Screen
Call Screen → (User disconnects) → Lobby Screen

-------------------------------------------------------------------------------

6.6 LOBBY SCREEN: LobbyScreen.tsx
----------------------------------
Location: /src/screens/LobbyScreen.tsx

WHAT IT DOES:
- Entry point for users
- Collects room name and participant name
- Requests permissions
- Initiates connection to LiveKit

CODE BREAKDOWN:

STATE MANAGEMENT:
```typescript
const [roomName, setRoomName] = useState('');
const [participantName, setParticipantName] = useState('');
const [errorMessage, setErrorMessage] = useState<string | null>(null);
```

HOOKS USED:
- usePermissions: Handles camera/mic permissions
- useConnection: Manages LiveKit connection

JOIN FLOW:
1. User enters room name (optional) and name (optional)
2. Clicks "Join Room"
3. handleJoin() executes:
   a. Requests permissions
   b. Calls connect() with room/name
   c. On success: navigates to Call screen
   d. On error: shows error message

PERMISSION HANDLING:
- Checks if permissions already granted
- Requests if not granted
- Shows error if denied
- Provides link to open settings

UI COMPONENTS:
- TextInput: Room name entry
- TextInput: Participant name entry
- Pressable: Join button
- ActivityIndicator: Loading state
- ErrorBanner: Error display

-------------------------------------------------------------------------------

6.7 CONNECTION HOOK: useConnection.ts
--------------------------------------
Location: /src/hooks/useConnection.ts

WHAT IT DOES:
- Manages LiveKit connection logic
- Generates tokens
- Creates/joins rooms
- Updates LiveKit context

CODE BREAKDOWN:

CONNECT FUNCTION:
```typescript
const connect = useCallback(
  async (roomNameOrEmpty?: string, participantName?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // 1. Get WebSocket URL from config
      const wsUrl = Config.LIVEKIT_WS_URL;
      if (!wsUrl) {
        throw new Error('LIVEKIT_WS_URL must be set in .env file');
      }

      // 2. Generate or use provided room name
      const roomName = roomNameOrEmpty?.trim() || generateRoomName();
      
      // 3. Generate or use provided participant name
      const name = participantName || `Participant-${Date.now()}`;

      // 4. Generate LiveKit access token
      const token = await generateLiveKitToken({
        roomName,
        participantName: name,
        participantIdentity: name,
      });

      // 5. Update context with connection info
      setConnection({
        token,
        wsUrl,
        roomName,
        shouldConnect: true,
      });
    } catch (err) {
      // Error handling
    } finally {
      setIsLoading(false);
    }
  },
  [setConnection],
);
```

CONNECTION FLOW:
1. Validates LIVEKIT_WS_URL exists
2. Generates room name (if not provided)
3. Generates participant name (if not provided)
4. Calls generateLiveKitToken() to create JWT
5. Updates LiveKitContext with connection details
6. Sets shouldConnect = true (triggers connection in CallScreen)

DISCONNECT FUNCTION:
- Calls reset() from context
- Clears all connection state

RETURN VALUES:
- connect: Function to initiate connection
- disconnect: Function to disconnect
- isLoading: Loading state
- error: Error state
- settings: Current connection settings

-------------------------------------------------------------------------------

6.8 TOKEN GENERATION: livekitToken.ts
-------------------------------------
Location: /src/services/livekitToken.ts

WHAT IT DOES:
- Generates LiveKit JWT access tokens
- Creates random room names
- Uses jose library for JWT signing

CODE BREAKDOWN:

GENERATE TOKEN FUNCTION:
```typescript
export const generateLiveKitToken = async (
  options: AccessTokenOptions,
): Promise<string> => {
  // 1. Get API key and secret from environment
  const apiKey = Config.LIVEKIT_API_KEY;
  const apiSecret = Config.LIVEKIT_API_SECRET;

  // 2. Validate they exist
  if (!apiKey || !apiSecret) {
    throw new Error('...');
  }

  // 3. Calculate expiration (6 hours from now)
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 6 * 60 * 60;

  // 4. Encode secret for JWT signing
  const secret = new TextEncoder().encode(apiSecret);

  // 5. Create and sign JWT
  const token = await new SignJWT({
    video: {
      room: options.roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    },
    name: options.participantName,
    metadata: options.metadata || '',
  })
    .setProtectedHeader({alg: 'HS256'})
    .setIssuedAt(now)
    .setExpirationTime(exp)
    .setIssuer(apiKey)
    .setSubject(options.participantIdentity || options.participantName)
    .setAudience(apiKey)
    .sign(secret);

  return token;
};
```

TOKEN STRUCTURE:
- Issuer (iss): API Key
- Subject (sub): Participant identity
- Expiration (exp): 6 hours
- Video permissions:
  * room: Room name
  * roomJoin: Can join room
  * canPublish: Can publish audio/video
  * canSubscribe: Can subscribe to others
  * canPublishData: Can send data messages

GENERATE ROOM NAME:
- Creates unique room name
- Format: "room-{timestamp}-{random}"
- Used when user doesn't provide room name

-------------------------------------------------------------------------------

6.9 CALL SCREEN: CallScreen.tsx
--------------------------------
Location: /src/screens/CallScreen.tsx

WHAT IT DOES:
- Main screen during active call
- Renders LiveKitRoom component
- Displays video, transcripts, controls
- Handles connection lifecycle

CODE BREAKDOWN:

COMPONENT STRUCTURE:
```typescript
export const CallScreen: React.FC = () => {
  const {disconnect, settings} = useConnection();
  const clearTranscripts = useSessionStore(state => state.clearTranscripts);
  const addTranscript = useSessionStore(state => state.addTranscript);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Room configuration
  const roomConfig = useMemo(
    () => ({
      serverUrl: settings.wsUrl,
      token: settings.token,
    }),
    [settings.token, settings.wsUrl],
  );

  // Event handlers
  const handleDisconnected = useCallback(() => {
    disconnect();
  }, [disconnect]);

  const handleError = useCallback(
    (error: Error) => {
      setErrorMessage(error.message);
      addTranscript(`System: ${error.message}`);
    },
    [addTranscript],
  );

  // Cleanup on unmount
  useEffect(
    () => () => {
      clearTranscripts();
      disconnect();
    },
    [clearTranscripts, disconnect],
  );

  return (
    <SafeAreaView>
      <Text>Room: {settings.roomName}</Text>
      <ErrorBanner message={errorMessage} />
      <LiveKitRoom
        audio
        video
        token={roomConfig.token}
        serverUrl={roomConfig.serverUrl}
        connect={settings.shouldConnect}
        onDisconnected={handleDisconnected}
        onError={handleError}
        roomOptions={{
          adaptiveStream: true,
          dynacast: true,
        }}>
        <TranscriptionManager enabled={settings.shouldConnect} />
        <View style={styles.room}>
          <View style={styles.preview}>
            <SelfView />
          </View>
          <View style={styles.sidebar}>
            <TranscriptPanel />
            <View style={styles.controls}>
              <MicButton />
            </View>
          </View>
        </View>
      </LiveKitRoom>
    </SafeAreaView>
  );
};
```

LIVEKITROOM PROPS:
- audio: Enable audio publishing
- video: Enable video publishing
- token: JWT access token
- serverUrl: LiveKit WebSocket URL
- connect: Boolean to trigger connection
- onDisconnected: Callback when disconnected
- onError: Error handler
- roomOptions:
  * adaptiveStream: Adjusts quality based on bandwidth
  * dynacast: Dynamic casting optimization

LAYOUT STRUCTURE:
- Preview area (2/3 height): Video feeds
- Sidebar (1/3 height): Transcripts and controls

CLEANUP:
- Clears transcripts on unmount
- Disconnects from room
- Prevents memory leaks

-------------------------------------------------------------------------------

6.10 VIDEO COMPONENT: SelfView.tsx
-----------------------------------
Location: /src/components/SelfView.tsx

WHAT IT DOES:
- Displays local and remote participant video
- Uses LiveKit ParticipantView component
- Filters local vs remote participants

CODE BREAKDOWN:
```typescript
export const SelfView: React.FC = () => {
  const {localParticipant} = useLocalParticipant();
  const participants = useParticipants();

  // Filter out local participant from remote list
  const remoteParticipants = participants.filter(
    participant => participant.sid !== localParticipant?.sid,
  );

  // Render function for each participant
  const renderParticipant = (participantSid: string, isLocal = false) => (
    <ParticipantView
      key={participantSid}
      participantSid={participantSid}
      track={Track.Source.Camera}
      mirror={isLocal}
      style={[tw.flex1, styles.video]}
    />
  );

  return (
    <View style={[tw.flex1, styles.container]}>
      {localParticipant?.sid ? renderParticipant(localParticipant.sid, true) : null}
      {remoteParticipants.map(participant => renderParticipant(participant.sid))}
    </View>
  );
};
```

HOOKS USED:
- useLocalParticipant: Gets local participant info
- useParticipants: Gets all participants in room

FEATURES:
- Mirrors local video (isLocal = true)
- Shows camera track for each participant
- Responsive layout with flex

-------------------------------------------------------------------------------

6.11 MICROPHONE BUTTON: MicButton.tsx
--------------------------------------
Location: /src/components/MicButton.tsx

WHAT IT DOES:
- Toggle microphone on/off
- Visual feedback (color changes)
- Uses LiveKit local participant API

CODE BREAKDOWN:
```typescript
export const MicButton: React.FC = () => {
  const {isMicrophoneEnabled, localParticipant} = useLocalParticipant();

  const isMuted = useMemo(() => !isMicrophoneEnabled, [isMicrophoneEnabled]);

  const handleToggle = () => {
    localParticipant?.setMicrophoneEnabled(isMuted);
  };

  return (
    <Pressable
      style={[
        tw.itemsCenter,
        tw.justifyCenter,
        styles.button,
        {backgroundColor: isMuted ? colors.danger : colors.primary},
      ]}
      onPress={handleToggle}>
      <Text style={styles.label}>
        {isMuted ? 'Unmute Mic' : 'Mute Mic'}
      </Text>
    </Pressable>
  );
};
```

FUNCTIONALITY:
- Reads microphone state from useLocalParticipant
- Calculates muted state (inverse of enabled)
- Toggles via setMicrophoneEnabled()
- Button color: Red when muted, Blue when unmuted

-------------------------------------------------------------------------------

6.12 TRANSCRIPT HOOK: useTranscripts.ts
----------------------------------------
Location: /src/hooks/useTranscripts.ts

WHAT IT DOES:
- Manages transcript data channel
- Listens for incoming transcript messages
- Sends transcript messages
- Stores transcripts in Zustand store

CODE BREAKDOWN:

DATA RECEIVED HANDLER:
```typescript
useEffect(() => {
  if (!enabled || !room) {
    return;
  }

  const handleDataReceived = (
    payload: Uint8Array,
    participant?: RemoteParticipant | LocalParticipant,
    kind?: DataPacket_Kind,
    topic?: string,
  ) => {
    // Only process transcript topic messages
    if (topic !== TRANSCRIPT_TOPIC) {
      return;
    }

    // Decode payload
    const data = decodePayload(payload);
    if (data) {
      const prefix = data.author ? `${data.author}: ` : '';
      addTranscript(`${prefix}${data.message}`);
    } else {
      const identity = participant?.identity ?? 'Unknown';
      addTranscript(`${identity}: [unparsable message]`);
    }
  };

  room.on(RoomEvent.DataReceived, handleDataReceived);

  return () => {
    room.off(RoomEvent.DataReceived, handleDataReceived);
  };
}, [addTranscript, enabled, room]);
```

SEND TRANSCRIPT:
```typescript
const sendTranscript = useCallback(
  async (message: string) => {
    if (!room?.localParticipant) {
      return;
    }
    const payload: TranscriptPayload = {
      message,
      timestamp: Date.now(),
      author: room.localParticipant.identity,
    };
    const json = JSON.stringify(payload);
    // Convert to Uint8Array (React Native compatible)
    const data = new Uint8Array(
      json.split('').map(char => char.charCodeAt(0)),
    );
    await room.localParticipant.publishData(data, {
      reliable: true,
      topic: TRANSCRIPT_TOPIC,
    });
  },
  [room],
);
```

HOW IT WORKS:
1. Listens to RoomEvent.DataReceived
2. Filters by topic === 'transcript'
3. Decodes Uint8Array to JSON
4. Adds to Zustand store
5. Sends via publishData() with reliable delivery

TRANSCRIPT FORMAT:
```json
{
  "message": "Hello world",
  "author": "Participant-123",
  "timestamp": 1234567890
}
```

-------------------------------------------------------------------------------

6.13 TRANSCRIPT PANEL: TranscriptPanel.tsx
-------------------------------------------
Location: /src/components/TranscriptPanel.tsx

WHAT IT DOES:
- Displays transcript messages
- Auto-scrolls to latest message
- Shows placeholder when empty

CODE BREAKDOWN:
```typescript
export const TranscriptPanel: React.FC = () => {
  const {transcripts} = useTranscripts();
  const scrollRef = useRef<ScrollView | null>(null);

  // Auto-scroll to bottom when new transcript arrives
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollToEnd({animated: true});
    }
  }, [transcripts]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Live Transcript</Text>
      <ScrollView ref={scrollRef} style={[tw.flex1]} contentContainerStyle={[tw.p4]}>
        {transcripts.length === 0 ? (
          <Text style={styles.placeholder}>Waiting for transcript updates…</Text>
        ) : (
          transcripts.map((line, index) => (
            <Text key={`${line}-${index}`} style={styles.line}>
              {line}
            </Text>
          ))
        )}
      </ScrollView>
    </View>
  );
};
```

FEATURES:
- Auto-scrolls to latest message
- Empty state placeholder
- Scrollable list of transcripts
- Each transcript displayed as separate line

-------------------------------------------------------------------------------

6.14 PERMISSIONS HOOK: usePermissions.ts
-----------------------------------------
Location: /src/hooks/usePermissions.ts

WHAT IT DOES:
- Handles camera and microphone permissions
- Platform-specific permission requests
- Tracks permission state

CODE BREAKDOWN:

PERMISSION LIST:
```typescript
const getPermissionList = (): Permission[] => {
  if (Platform.OS === 'ios') {
    return [PERMISSIONS.IOS.CAMERA, PERMISSIONS.IOS.MICROPHONE];
  }

  const base = [PERMISSIONS.ANDROID.CAMERA, PERMISSIONS.ANDROID.RECORD_AUDIO];
  if (Platform.Version >= 31) {
    base.push(PERMISSIONS.ANDROID.BLUETOOTH_CONNECT);
  }
  return base;
};
```

REQUEST FLOW:
1. Check each permission
2. If already granted, mark as granted
3. If not granted, request permission
4. Update state based on result
5. Return true if all granted, false otherwise

PLATFORM DIFFERENCES:
- iOS: Camera, Microphone
- Android: Camera, Record Audio, Bluetooth (Android 12+)

-------------------------------------------------------------------------------

6.15 STATE STORE: useSessionStore.ts
-------------------------------------
Location: /src/state/useSessionStore.ts

WHAT IT DOES:
- Zustand store for transcript state
- Simple state management
- No boilerplate

CODE BREAKDOWN:
```typescript
interface SessionState {
  transcripts: string[];
  addTranscript: (message: string) => void;
  clearTranscripts: () => void;
}

export const useSessionStore = create<SessionState>(set => ({
  transcripts: [],
  addTranscript: message =>
    set(state => ({transcripts: [...state.transcripts, message]})),
  clearTranscripts: () => set({transcripts: []}),
}));
```

USAGE:
- useSessionStore(state => state.transcripts) - Get transcripts
- useSessionStore(state => state.addTranscript) - Add transcript
- useSessionStore(state => state.clearTranscripts) - Clear all

-------------------------------------------------------------------------------

6.16 THEME: colors.ts
---------------------
Location: /src/theme/colors.ts

WHAT IT DOES:
- Centralized color palette
- Material Design-inspired naming
- Easy to modify

COLOR STRUCTURE:
- palette: Raw hex colors
- colors: Semantic color names
  * background: Main background
  * surface: Card/panel background
  * onSurface: Text on surface
  * primary: Primary action color
  * danger: Error/warning color

================================================================================
7. DATA FLOW & USER JOURNEY
================================================================================

COMPLETE USER JOURNEY:
----------------------

STEP 1: APP LAUNCH
------------------
1. index.js executes
2. AppRegistry registers App component
3. App.tsx renders
4. AppProviders wraps RootNavigator
5. RootNavigator shows LobbyScreen (initial route)

STEP 2: LOBBY SCREEN
--------------------
1. User sees input fields for room name and participant name
2. User optionally enters values
3. User clicks "Join Room"
4. handleJoin() executes:
   a. Requests camera/microphone permissions
   b. If permissions denied → Shows error
   c. If permissions granted → Calls connect()

STEP 3: CONNECTION PROCESS
---------------------------
1. useConnection.connect() executes:
   a. Validates LIVEKIT_WS_URL exists
   b. Generates room name (if not provided)
   c. Generates participant name (if not provided)
   d. Calls generateLiveKitToken():
      - Reads API key/secret from .env
      - Creates JWT with room permissions
      - Signs with HS256 algorithm
      - Returns token string
   e. Updates LiveKitContext:
      - Sets token
      - Sets wsUrl
      - Sets roomName
      - Sets shouldConnect = true
2. Navigation navigates to CallScreen

STEP 4: CALL SCREEN INITIALIZATION
-----------------------------------
1. CallScreen renders
2. LiveKitRoom component receives:
   - token
   - serverUrl
   - connect={true} (from shouldConnect)
3. LiveKitRoom establishes WebSocket connection
4. LiveKitRoom authenticates with token
5. LiveKitRoom joins the room
6. LiveKit agent worker automatically joins (if configured)

STEP 5: ACTIVE CALL
------------------
1. Video/Audio tracks published
2. SelfView displays local and remote participants
3. MicButton allows muting/unmuting
4. TranscriptPanel displays messages
5. useTranscripts hook:
   - Listens for data channel messages
   - Filters by 'transcript' topic
   - Adds to Zustand store
   - TranscriptPanel reads from store and displays

STEP 6: TRANSCRIPT FLOW
-----------------------
SENDING:
1. sendTranscript() called (if implemented)
2. Creates payload: {message, author, timestamp}
3. Converts to JSON string
4. Converts to Uint8Array
5. Calls publishData() with topic='transcript'
6. Sent via LiveKit data channel

RECEIVING:
1. RoomEvent.DataReceived fires
2. useTranscripts handler checks topic
3. If topic === 'transcript':
   a. Decodes Uint8Array to JSON
   b. Extracts message and author
   c. Calls addTranscript()
   d. Zustand store updates
   e. TranscriptPanel re-renders
   f. Auto-scrolls to bottom

STEP 7: DISCONNECTION
----------------------
1. User leaves or error occurs
2. handleDisconnected() or cleanup executes
3. disconnect() called
4. LiveKitContext.reset() clears state
5. Transcripts cleared
6. Navigation returns to Lobby (if implemented)

DATA FLOW DIAGRAM:
------------------

User Input (LobbyScreen)
    ↓
useConnection.connect()
    ↓
generateLiveKitToken()
    ↓
LiveKitContext.setConnection()
    ↓
Navigation to CallScreen
    ↓
LiveKitRoom connects
    ↓
WebSocket → LiveKit Server
    ↓
Room joined
    ↓
Video/Audio tracks active
    ↓
Data channel active
    ↓
Transcripts flow via data channel
    ↓
Zustand store updates
    ↓
UI re-renders

================================================================================
8. KEY FEATURES IMPLEMENTATION
================================================================================

8.1 CLIENT-SIDE TOKEN GENERATION
---------------------------------
WHY:
- POC doesn't require backend
- Simplifies setup
- Works for testing

HOW:
- Uses jose library to sign JWTs
- Reads API key/secret from .env
- Creates token with room permissions
- Valid for 6 hours

SECURITY NOTE:
- For production, generate tokens server-side
- Never expose API secret in client code
- Current implementation is for POC only

8.2 ROOM CREATION
-----------------
HOW:
- Room name can be user-provided or auto-generated
- Format: "room-{timestamp}-{random}"
- Room is created when first participant joins
- LiveKit automatically creates room

8.3 VIDEO/AUDIO STREAMS
----------------------
HOW:
- LiveKitRoom component handles WebRTC
- audio={true} enables audio publishing
- video={true} enables video publishing
- adaptiveStream optimizes quality
- dynacast enables dynamic casting

8.4 DATA CHANNEL (TRANSCRIPTS)
------------------------------
HOW:
- Uses LiveKit data channel
- Topic-based filtering ('transcript')
- Reliable delivery (guaranteed)
- Uint8Array payload format
- JSON encoded/decoded

8.5 PERMISSION HANDLING
----------------------
HOW:
- Platform-specific permissions
- Checks existing permissions first
- Requests if needed
- Handles denial gracefully
- Provides settings link

8.6 STATE MANAGEMENT
--------------------
HOW:
- LiveKitContext: Connection state
- Zustand: Transcript state
- React Query: Ready for API calls (minimal usage)
- Local state: UI state (loading, errors)

================================================================================
9. TROUBLESHOOTING
================================================================================

COMMON ISSUES:

1. "LIVEKIT_WS_URL must be set"
   SOLUTION: Create .env file with LIVEKIT_WS_URL

2. "LIVEKIT_API_KEY and LIVEKIT_API_SECRET must be set"
   SOLUTION: Add API keys to .env file

3. "Could not find a declaration file for module '@livekit/react-native'"
   SOLUTION: Type declaration file exists at src/types/livekit-react-native.d.ts

4. Permission denied
   SOLUTION: Grant permissions in device settings

5. Connection fails
   SOLUTION: 
   - Check LIVEKIT_WS_URL is correct
   - Verify API keys are valid
   - Check network connectivity
   - Ensure LiveKit server is running

6. No video/audio
   SOLUTION:
   - Check permissions granted
   - Verify device has camera/mic
   - Check LiveKitRoom props (audio/video enabled)

7. Transcripts not showing
   SOLUTION:
   - Verify data channel is working
   - Check topic matches 'transcript'
   - Ensure reliable delivery is enabled

================================================================================
10. FUTURE ENHANCES
================================================================================

POTENTIAL IMPROVEMENTS:

1. SERVER-SIDE TOKEN GENERATION
   - Move token generation to backend
   - More secure
   - Better control

2. ROOM MANAGEMENT
   - List available rooms
   - Room history
   - Room settings

3. PARTICIPANT MANAGEMENT
   - Participant list
   - Mute/unmute others
   - Remove participants

4. CHAT FEATURES
   - Text chat alongside transcripts
   - File sharing
   - Reactions

5. RECORDING
   - Record sessions
   - Playback
   - Download recordings

6. SCREEN SHARING
   - Share screen
   - View shared screens

7. BETTER ERROR HANDLING
   - Retry logic
   - Offline support
   - Connection quality indicators

8. UI/UX IMPROVEMENTS
   - Better loading states
   - Animations
   - Dark/light theme toggle
   - Customizable layouts

================================================================================
END OF DOCUMENTATION
================================================================================

This documentation covers the complete implementation of the AvaTalk LiveKit POC.
For questions or issues, refer to the troubleshooting section or check the
LiveKit documentation at https://docs.livekit.io/

