import React, {useState} from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {tw} from 'react-native-tailwindcss';

import {ErrorBanner} from '../components/ErrorBanner';
import {useConnection} from '../hooks/useConnection';
import {usePermissions} from '../hooks/usePermissions';
import {RootStackParamList} from '../navigation/RootNavigator';
import {colors} from '../theme/colors';
import {showSimulatorWarning, delayForAudioInit, logAudioConfig} from '../utils/audioConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'Lobby'>;

export const LobbyScreen: React.FC<Props> = ({navigation}) => {
  // 🔒 Room name is hardcoded to match JWT token
  const [roomName, setRoomName] = useState("test-room");
  const [participantName, setParticipantName] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const {requestPermissions, denied, openSettings} = usePermissions();
  const {connect, isLoading, error} = useConnection();

  const handleJoin = async () => {
    console.log('LobbyScreen: handleJoin called');
    setErrorMessage(null);
    
    console.log('LobbyScreen: Requesting permissions...');
    const canJoin = await requestPermissions();
    console.log('LobbyScreen: Permissions result:', canJoin);
    
    if (!canJoin) {
      setErrorMessage(
        'Camera and microphone permissions are required to join the room.',
      );
      return;
    }

    // Log audio configuration and show simulator warning
    logAudioConfig();
    showSimulatorWarning();
    
    // Add delay before connecting to prevent iOS Simulator AudioUnit crash
    console.log('LobbyScreen: Preparing audio system...');
    await delayForAudioInit();

    try {
      // Connect with optional room name (will generate if empty)
      console.log('LobbyScreen: Starting connection...', {
        roomName: roomName.trim() || 'will generate',
        participantName: participantName.trim() || 'will generate',
      });
      
      const connectPromise = connect(roomName.trim() || undefined, participantName.trim() || undefined);
      console.log('LobbyScreen: connect() called, waiting for result...');
      
      await connectPromise;
      console.log('LobbyScreen: connect() completed successfully');
      
      // Small delay to ensure state is updated before navigation
      // React state updates are batched, so we need to wait a tick
      console.log('LobbyScreen: Waiting 200ms for state to propagate...');
      await new Promise<void>(resolve => setTimeout(() => resolve(), 200));
      
      console.log('LobbyScreen: Connection complete, navigating to Call screen...');
      navigation.navigate('Call');
    } catch (err) {
      console.error('LobbyScreen: Connection failed with error:', err);
      console.error('LobbyScreen: Error details:', {
        message: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      });
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to join the room.',
      );
      // Don't navigate if connection failed
      return;
    }
  };

  const handlePermissions = () => {
    if (denied) {
      openSettings();
    } else {
      requestPermissions();
    }
  };

  return (
    <KeyboardAvoidingView
      style={[tw.flex1, styles.container]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.content}>
        <Text style={styles.title}>AvaTalk POC</Text>
        <Text style={styles.subtitle}>
          🔒 Using hardcoded JWT token. Room locked to: {roomName}
        </Text>
        <TextInput
          value={participantName}
          onChangeText={setParticipantName}
          placeholder="Your name (optional)"
          placeholderTextColor={colors.onSurfaceSecondary}
          autoCapitalize="words"
          style={styles.input}
        />
        <TextInput
          value={roomName}
          editable={false}
          placeholder="Room name (locked)"
          placeholderTextColor={colors.onSurfaceSecondary}
          autoCapitalize="none"
          style={[styles.input, styles.inputLocked]}
          returnKeyType="join"
          onSubmitEditing={handleJoin}
        />
        <Pressable
          style={({pressed}) => [
            styles.joinButton,
            pressed ? styles.joinButtonPressed : null,
          ]}
          onPress={handleJoin}>
          <Text style={styles.joinLabel}>
            {isLoading ? 'Joining…' : 'Join Room'}
          </Text>
        </Pressable>
        {isLoading ? (
          <ActivityIndicator size="large" color={colors.accent} />
        ) : null}
        <ErrorBanner
          message={
            errorMessage ??
            (error ? 'Unable to connect to LiveKit.' : null)
          }
          onRetry={handleJoin}
        />
        <Text style={styles.permissionHint} onPress={handlePermissions}>
          {denied
            ? 'Permissions denied. Tap to open settings.'
            : 'Need to manage permissions? Tap here.'}
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 24,
  },
  title: {
    color: colors.onSurface,
    fontSize: 28,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.onSurfaceSecondary,
    fontSize: 16,
    lineHeight: 22,
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.onSurface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
  },
  inputLocked: {
    backgroundColor: '#2a2a2a',
    opacity: 0.7,
  },
  joinButton: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
  },
  joinButtonPressed: {
    backgroundColor: colors.primaryDark,
  },
  joinLabel: {
    color: colors.onPrimary,
    fontWeight: '600',
    fontSize: 16,
  },
  permissionHint: {
    color: colors.onSurfaceSecondary,
    textDecorationLine: 'underline',
  },
});

