import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {tw} from 'react-native-tailwindcss';

import {colors} from '../theme/colors';

interface Props {
  message: string | null;
  onRetry?: () => void;
}

export const ErrorBanner: React.FC<Props> = ({message, onRetry}) => {
  if (!message) {
    return null;
  }

  return (
    <View style={[tw.p4, styles.container]}>
      <Text style={styles.title}>Connection issue</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <Text style={styles.action} onPress={onRetry}>
          Try again
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.danger,
    borderRadius: 12,
  },
  title: {
    color: colors.onPrimary,
    fontWeight: '700',
    marginBottom: 4,
  },
  message: {
    color: colors.onPrimary,
    marginBottom: 8,
  },
  action: {
    color: colors.onPrimary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

