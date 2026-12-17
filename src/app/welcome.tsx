import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font, radius, shadow, spacing } from '../../constants/theme';
import { supabaseConfigured } from '../../lib/supabase';
import { useStore } from '../../lib/store';
import { Button, Screen } from '../../components/ui';

const TRUST_POINTS = [
  {
    icon: 'shield-checkmark' as const,
    title: 'Real students only',
    body: 'Every account is tied to a UT student identity. No bots, no random strangers.',
  },
  {
    icon: 'camera' as const,
    title: 'Live, timestamped photos',
    body: 'Listers capture the room through the app so you see its real condition.',
  },
  {
    icon: 'receipt' as const,
    title: 'Fees before you sign',
    body: 'Reletting fees and transfer rules are shown up front, before any agreement.',
  },
];

export default function WelcomeScreen() {
  const { signInWithGoogle, profile } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      router.replace(profile ? '/(tabs)' : '/setup');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll edges={['top', 'bottom']} contentStyle={styles.content}>
      <View style={styles.brandRow}>
        <View style={styles.mark}>
          <Ionicons name="home" size={20} color={colors.white} />
        </View>
        <Text style={styles.brand}>Nook</Text>
      </View>

      <View style={styles.hero}>
        <Text style={styles.kicker}>SUBLEASE, WITHOUT THE NOISE</Text>
        <Text style={styles.headline}>Find your nook</Text>
        <Text style={styles.headlineAccent}>near campus.</Text>
        <Text style={styles.sub}>
          A warm, verified home base for UT Austin students who need a room, or need to hand one over.
        </Text>
      </View>

      <View style={styles.points}>
        {TRUST_POINTS.map((point) => (
          <View key={point.title} style={styles.point}>
            <View style={styles.pointIcon}>
              <Ionicons name={point.icon} size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.pointTitle}>{point.title}</Text>
              <Text style={styles.pointBody}>{point.body}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <Button
          label={Platform.OS === 'web' ? 'Continue with demo account' : 'Continue with Google'}
          icon={Platform.OS === 'web' ? 'sparkles' : 'logo-google'}
          variant="secondary"
          full
          loading={busy}
          onPress={handleGoogle}
        />

        {error ? (
          <View style={styles.errorBox} accessibilityRole="alert">
            <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.lockedCard}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: true }}
            style={styles.lockedRow}
            onPress={() => {}}
          >
            <View style={styles.lockedIcon}>
              <Ionicons name="school" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.lockedTitle}>UT Austin SSO</Text>
              <Text style={styles.lockedBody}>Student verification. Waiting on university administrator access.</Text>
            </View>
            <View style={styles.lockPill}>
              <Ionicons name="lock-closed" size={11} color={colors.muted} />
              <Text style={styles.lockText}>Soon</Text>
            </View>
          </Pressable>
        </View>

        <Text style={styles.demoNote}>
          {Platform.OS === 'web'
            ? 'Portfolio preview: continue with a demo account. Real Google sign-in works in the phone app.'
            : supabaseConfigured
              ? 'You will finish signing in on Google, then return to Nook.'
              : 'Preview mode: add Supabase keys to .env.local to turn on real Google sign-in.'}
        </Text>
        <Text style={styles.legal}>
          By continuing you agree to treat people and their homes with care. Nook never asks for a deposit
          before a lease review.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.md, paddingBottom: spacing.xl },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontFamily: font.serif, fontSize: 24, color: colors.ink },
  hero: { marginTop: spacing.xxl },
  kicker: { fontSize: 11.5, letterSpacing: 1.6, fontWeight: '700', color: colors.muted },
  headline: {
    fontFamily: font.serif,
    fontSize: 46,
    lineHeight: 52,
    color: colors.ink,
    letterSpacing: -1,
    marginTop: spacing.md,
  },
  headlineAccent: {
    fontFamily: font.serif,
    fontSize: 46,
    lineHeight: 52,
    color: colors.primary,
    letterSpacing: -1,
  },
  sub: { fontSize: 15.5, lineHeight: 23, color: colors.inkSoft, marginTop: spacing.lg },
  points: { marginTop: spacing.xxl, gap: spacing.sm },
  point: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    ...shadow.soft,
  },
  pointIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointTitle: { fontSize: 14.5, fontWeight: '700', color: colors.ink },
  pointBody: { fontSize: 12.5, lineHeight: 18, color: colors.muted, marginTop: 3 },
  actions: { marginTop: spacing.xxl, gap: spacing.md },
  lockedCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  lockedRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  lockedIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  lockedBody: { fontSize: 11.5, lineHeight: 16, color: colors.muted, marginTop: 2 },
  lockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.bgDeep,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  lockText: { fontSize: 10.5, fontWeight: '700', color: colors.muted },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: colors.danger, fontWeight: '600' },
  demoNote: { fontSize: 11.5, color: colors.muted, textAlign: 'center', marginTop: spacing.xs },
  legal: { fontSize: 11, lineHeight: 16, color: colors.muted, textAlign: 'center', marginTop: spacing.md },
});
