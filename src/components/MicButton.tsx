import React, {useMemo} from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {useLocalParticipant} from '@livekit/react-native';
import {tw} from 'react-native-tailwindcss';

import {colors} from '../theme/colors';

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
      accessibilityRole="button"
      accessibilityLabel={isMuted ? 'Unmute microphone' : 'Mute microphone'}
      onPress={handleToggle}>
      <Text style={styles.label}>{isMuted ? 'Unmute Mic' : 'Mute Mic'}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  label: {
    color: colors.onPrimary,
    fontWeight: '600',
    fontSize: 16,
  },
});

