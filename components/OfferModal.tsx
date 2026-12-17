import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, radius, spacing } from '../constants/theme';
import type { Listing } from '../types/database';
import { Button, Chip } from './ui';

const money = (n: number) => `$${Math.round(n).toLocaleString()}`;
const startAmount = (rent: number) => Math.max(200, Math.round(rent / 25) * 25);

/**
 * "Send an offer" sheet: the bid side of the bid/ask model.
 * The lister can accept or decline from their inbox.
 */
export function OfferModal({
  visible,
  listing,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  listing: Listing | null;
  onClose: () => void;
  onSubmit: (amount: number) => void;
}) {
  if (!listing) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <OfferSheet key={listing.id} listing={listing} onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  );
}

function OfferSheet({
  listing,
  onClose,
  onSubmit,
}: {
  listing: Listing;
  onClose: () => void;
  onSubmit: (amount: number) => void;
}) {
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState(() => startAmount(listing.rent));

  const diff = listing.rent - amount;
  const percent = Math.round((diff / listing.rent) * 100);
  const isBelow = diff > 0;

  const step = (delta: number) => setAmount((prev) => Math.max(200, Math.round(prev + delta)));

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close offer form" />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
        <View style={styles.handle} />
        <Text style={styles.title}>Make an offer</Text>
        <Text style={styles.subtitle}>
          {listing.complexName} · asking {money(listing.rent)}/mo
        </Text>

        <View style={styles.priceBox}>
          <Pressable onPress={() => step(-25)} style={styles.stepBtn} accessibilityLabel="Decrease offer">
            <Ionicons name="remove" size={22} color={colors.ink} />
          </Pressable>
          <View style={styles.priceValueWrap}>
            <Text style={styles.currency}>$</Text>
            <TextInput
              value={String(amount)}
              onChangeText={(text) => {
                const digits = text.replace(/[^0-9]/g, '');
                setAmount(digits ? Number(digits) : 0);
              }}
              keyboardType="number-pad"
              style={styles.input}
              maxLength={5}
              selectTextOnFocus
              accessibilityLabel="Offer amount in dollars per month"
            />
            <Text style={styles.perMonth}>/mo</Text>
          </View>
          <Pressable onPress={() => step(25)} style={styles.stepBtn} accessibilityLabel="Increase offer">
            <Ionicons name="add" size={22} color={colors.ink} />
          </Pressable>
        </View>

        <Text style={[styles.diff, { color: isBelow ? colors.sage : colors.danger }]}>
          {isBelow
            ? `${money(diff)} below asking (${percent}% off)`
            : amount === listing.rent
              ? 'This is the full asking rent'
              : `${money(-diff)} above asking`}
        </Text>

        <View style={styles.quickRow}>
          {[50, 100, 150].map((cut) => (
            <Chip
              key={cut}
              small
              label={`Ask − $${cut}`}
              onPress={() => setAmount(Math.max(200, listing.rent - cut))}
            />
          ))}
        </View>

        <View style={styles.note}>
          <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
          <Text style={styles.noteText}>
            The lister gets a notification with your number and can accept or decline. If they accept,
            the chat opens to sort out the lease transfer.
          </Text>
        </View>

        <Button
          label={`Send offer of ${money(amount)}/mo`}
          full
          disabled={amount < 200}
          onPress={() => {
            onSubmit(amount);
            onClose();
          }}
        />
        <Text style={styles.instant}>
          Need it now? Claim instantly at {money(listing.buyNowRent)}/mo from the listing page.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.borderStrong,
    marginBottom: spacing.lg,
  },
  title: { fontFamily: font.serif, fontSize: 26, color: colors.ink },
  subtitle: { fontSize: 13.5, color: colors.muted, marginTop: 4 },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    marginTop: spacing.xl,
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceValueWrap: { flexDirection: 'row', alignItems: 'baseline' },
  currency: { fontSize: 22, color: colors.ink, fontWeight: '700' },
  input: {
    fontSize: 40,
    fontWeight: '800',
    color: colors.ink,
    minWidth: 74,
    textAlign: 'center',
    padding: 0,
  },
  perMonth: { fontSize: 14, color: colors.muted, fontWeight: '600' },
  diff: { textAlign: 'center', fontSize: 13.5, fontWeight: '700', marginTop: spacing.md },
  quickRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.lg },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  noteText: { flex: 1, fontSize: 12, lineHeight: 17.5, color: colors.muted },
  instant: { textAlign: 'center', fontSize: 11.5, color: colors.muted, marginTop: spacing.md },
});
