import React, {useEffect, useRef} from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {tw} from 'react-native-tailwindcss';

import {colors} from '../theme/colors';

interface TranscriptEntry {
  text: string;
  participant: string;
  timestamp: number;
  isFinal: boolean;
}

interface TranscriptPanelProps {
  transcripts: TranscriptEntry[];
  currentTranscript?: string;
}

export const TranscriptPanel: React.FC<TranscriptPanelProps> = ({
  transcripts,
  currentTranscript,
}) => {
  const scrollRef = useRef<ScrollView | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollToEnd({animated: true});
    }
  }, [transcripts, currentTranscript]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Live Captions</Text>
      <ScrollView
        ref={ref => {
          scrollRef.current = ref;
        }}
        style={[tw.flex1]}
        contentContainerStyle={[tw.p4]}>
        {transcripts.length === 0 && !currentTranscript ? (
          <Text style={styles.placeholder}>
            Waiting for agent to speak...
          </Text>
        ) : (
          <>
            {transcripts.map((entry, index) => (
              <View key={`${entry.timestamp}-${index}`} style={styles.transcriptEntry}>
                <Text style={styles.participant}>{entry.participant}</Text>
                <Text style={styles.line}>{entry.text}</Text>
              </View>
            ))}
            {currentTranscript && (
              <View style={styles.transcriptEntry}>
                <Text style={[styles.line, styles.currentTranscript]}>
                  {currentTranscript}
                </Text>
              </View>
            )}
          </>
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
    fontSize: 16,
    fontWeight: '600',
  },
  transcriptEntry: {
    marginBottom: 12,
  },
  participant: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  line: {
    color: colors.onSurface,
    fontSize: 14,
    lineHeight: 20,
  },
  currentTranscript: {
    color: colors.onSurfaceSecondary,
    fontStyle: 'italic',
  },
  placeholder: {
    color: colors.onSurfaceSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});

