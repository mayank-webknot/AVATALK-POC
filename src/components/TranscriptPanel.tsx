import React, {useEffect, useRef} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {tw} from 'react-native-tailwindcss';

import {useTranscripts} from '../hooks/useTranscripts';
import {colors} from '../theme/colors';

export const TranscriptPanel: React.FC = () => {
  const {transcripts} = useTranscripts({enabled: true});
  const scrollRef = useRef<ScrollView | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollToEnd({animated: true});
    }
  }, [transcripts]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Live Transcript</Text>
      <ScrollView
        ref={ref => {
          scrollRef.current = ref;
        }}
        style={[tw.flex1]}
        contentContainerStyle={[tw.p4]}>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.onSurface,
    fontSize: 18,
    fontWeight: '600',
  },
  line: {
    color: colors.onSurfaceSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  placeholder: {
    color: colors.onSurfaceSecondary,
    fontStyle: 'italic',
  },
});

