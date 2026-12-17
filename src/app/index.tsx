import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, font, spacing } from '../../constants/theme';
import { useStore } from '../../lib/store';

export default function EntryGate() {
  const { hydrated, user, profile } = useStore();

  if (!hydrated) {
    return (
      <View style={styles.splash}>
        <View style={styles.mark}>
          <Ionicons name="home" size={26} color={colors.white} />
        </View>
        <Text style={styles.wordmark}>Nook</Text>
        <Text style={styles.tagline}>A calmer way to find your place.</Text>
        <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.xl }} />
      </View>
    );
  }

  if (!user) return <Redirect href="/welcome" />;
  if (!profile) return <Redirect href="/setup" />;
  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  mark: {
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  wordmark: { fontFamily: font.serif, fontSize: 42, color: colors.ink },
  tagline: { fontSize: 14, color: colors.muted, marginTop: spacing.sm },
});
