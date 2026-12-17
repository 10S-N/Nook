import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font, radius, spacing } from '../constants/theme';
import { Avatar, Button } from './ui';

/** The Tinder-style gate: chat unlocks only after both sides are interested. */
export function MatchModal({
  visible,
  name,
  subtitle,
  avatarColor,
  onChat,
  onClose,
}: {
  visible: boolean;
  name: string;
  subtitle: string;
  avatarColor: string;
  onChat: () => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.card}>
          <View style={styles.glow} />
          <View style={styles.heartBadge}>
            <Ionicons name="heart" size={22} color={colors.white} />
          </View>
          <Text style={styles.title}>It’s a match</Text>
          <Text style={styles.sub}>
            You and {name.split(' ')[0]} are both interested. The chat is open, so say hello when you’re ready.
          </Text>
          <View style={styles.personRow}>
            <Avatar name="You" color={colors.primary} size={54} />
            <View style={styles.linkDots}>
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
            </View>
            <Avatar name={name} color={avatarColor} size={54} />
          </View>
          <Text style={styles.meta}>{subtitle}</Text>
          <Button label="Say hi" icon="chatbubble-ellipses" full onPress={onChat} />
          <Pressable onPress={onClose} style={styles.keep}>
            <Text style={styles.keepText}>Keep browsing</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    backgroundColor: colors.bg,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: -70,
    width: 220,
    height: 140,
    borderRadius: 110,
    backgroundColor: colors.primarySoft,
    opacity: 0.8,
  },
  heartBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  title: { fontFamily: font.serif, fontSize: 32, color: colors.ink, marginTop: spacing.md },
  sub: { fontSize: 13.5, lineHeight: 20, color: colors.muted, textAlign: 'center', marginTop: spacing.sm },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  linkDots: { flexDirection: 'row', gap: 4 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong },
  meta: { fontSize: 12, color: colors.muted, marginTop: spacing.md, marginBottom: spacing.xl },
  keep: { paddingVertical: spacing.md },
  keepText: { fontSize: 13.5, fontWeight: '600', color: colors.inkSoft },
});
