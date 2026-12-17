import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, font, radius, shadow, spacing } from '../../constants/theme';
import { COMPLEXES } from '../../constants/utComplexes';
import { makeId } from '../../lib/format';
import { LISTING_PHOTOS } from '../../lib/mockData';
import { useStore } from '../../lib/store';
import { TERMS, type BathType, type Listing, type Term } from '../../types/database';
import { Button, Chip, FieldLabel, Screen, SectionTitle } from '../../components/ui';

export default function PostScreen() {
  const { profile, createListing } = useStore();
  const [complexId, setComplexId] = useState(COMPLEXES[0].id);
  const [title, setTitle] = useState('');
  const [term, setTerm] = useState<Term>('Summer Session 2');
  const [rent, setRent] = useState('1100');
  const [buyNow, setBuyNow] = useState('1050');
  const [bathType, setBathType] = useState<BathType>('Private bath');
  const [parking, setParking] = useState(false);
  const [furnished, setFurnished] = useState(true);
  const [description, setDescription] = useState('');

  if (!profile) return null;

  const complex = COMPLEXES.find((c) => c.id === complexId) ?? COMPLEXES[0];
  const rentValue = Number(rent) || 0;
  const buyNowValue = Number(buyNow) || 0;
  const valid = rentValue >= 200 && buyNowValue >= 200 && buyNowValue <= rentValue;

  const publish = () => {
    const id = makeId('l-user');
    const listing: Listing = {
      id,
      complexId: complex.id,
      complexName: complex.name,
      title: title.trim() || `Room in ${complex.name}`,
      area: complex.area,
      address: 'Exact address shared after a match',
      rent: rentValue,
      buyNowRent: buyNowValue,
      term,
      startDate: 'Flexible',
      endDate: 'Flexible',
      bathType,
      parking,
      furnished,
      photos: LISTING_PHOTOS,
      verifiedPhotos: [],
      amenities: ['Live verification pending'],
      lifestyle: profile.interests.slice(0, 3),
      description:
        description.trim() ||
        `A room in ${complex.name}, ${complex.area}. Message me for the full walkthrough and the lease transfer details.`,
      lister: {
        name: profile.name,
        major: profile.major,
        year: `Class of ${profile.gradYear}`,
        avatarColor: colors.primary,
      },
      mine: true,
      postedAt: new Date().toISOString(),
    };
    createListing(listing);
    router.replace({ pathname: '/listing/[id]', params: { id } });
  };

  return (
    <Screen edges={['top', 'bottom']} style={{ flex: 1 }}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.close} hitSlop={12} accessibilityLabel="Close">
          <Ionicons name="close" size={20} color={colors.ink} />
        </Pressable>
        <Text style={styles.headerTitle}>List your room</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.kicker}>HAND OVER YOUR LEASE</Text>
        <Text style={styles.title}>A calm, clear listing.</Text>
        <Text style={styles.sub}>
          Set your asking rent and an instant claim price. Students can claim it or send an offer.
        </Text>

        <SectionTitle title="The building" subtitle="This fills in the reletting fee and transfer rule." />
        <View style={styles.wrapRow}>
          {COMPLEXES.map((option) => (
            <Chip
              key={option.id}
              label={option.name}
              selected={complexId === option.id}
              onPress={() => setComplexId(option.id)}
            />
          ))}
        </View>

        <View style={styles.field}>
          <FieldLabel>Listing title</FieldLabel>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Sunny private room, 5 min walk to campus"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <FieldLabel>Term</FieldLabel>
          <View style={styles.wrapRow}>
            {TERMS.map((option) => (
              <Chip key={option} label={option} selected={term === option} onPress={() => setTerm(option)} />
            ))}
          </View>
        </View>

        <View style={styles.priceGrid}>
          <View style={{ flex: 1 }}>
            <FieldLabel>Asking rent /mo</FieldLabel>
            <TextInput
              value={rent}
              onChangeText={setRent}
              keyboardType="number-pad"
              style={styles.input}
              placeholder="1100"
              placeholderTextColor={colors.muted}
            />
          </View>
          <View style={{ flex: 1 }}>
            <FieldLabel>Instant claim /mo</FieldLabel>
            <TextInput
              value={buyNow}
              onChangeText={setBuyNow}
              keyboardType="number-pad"
              style={styles.input}
              placeholder="1050"
              placeholderTextColor={colors.muted}
            />
          </View>
        </View>
        {!valid ? (
          <Text style={styles.error}>Use a rent above $200. The claim price must be at or below the asking rent.</Text>
        ) : (
          <Text style={styles.helper}>
            A lower claim price moves faster. Buyers can still send a custom offer.
          </Text>
        )}

        <View style={styles.field}>
          <FieldLabel>Bathroom</FieldLabel>
          <View style={styles.wrapRow}>
            {(['Private bath', 'Shared bath'] as BathType[]).map((option) => (
              <Chip key={option} label={option} selected={bathType === option} onPress={() => setBathType(option)} />
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <FieldLabel>Details</FieldLabel>
          <View style={styles.wrapRow}>
            <Chip label="Parking spot" icon="car-outline" selected={parking} onPress={() => setParking(!parking)} />
            <Chip label="Furnished" icon="bed-outline" selected={furnished} onPress={() => setFurnished(!furnished)} />
          </View>
        </View>

        <View style={styles.field}>
          <FieldLabel>Description</FieldLabel>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Tell students about the room, roommates, bills, and the transfer."
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.textarea]}
            multiline
            maxLength={700}
          />
        </View>

        <View style={styles.policyCard}>
          <Ionicons name="receipt-outline" size={16} color={colors.primary} />
          <Text style={styles.policyText}>
            With {complex.name}, the reletting fee is {complex.policy.relettingFee.toLowerCase()}. Nook will show
            this to every student before they claim.
          </Text>
        </View>

        <Button
          label="Publish listing"
          icon="arrow-forward"
          full
          disabled={!valid}
          onPress={publish}
          style={{ marginTop: spacing.xl }}
        />
        <Text style={styles.footnote}>
          Preview build: listings live in this session only. Photos need live verification next.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  close: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  kicker: { fontSize: 11, letterSpacing: 1.4, fontWeight: '700', color: colors.muted },
  title: { fontFamily: font.serif, fontSize: 30, color: colors.ink, marginTop: 2 },
  sub: { fontSize: 13.5, lineHeight: 20, color: colors.muted, marginTop: spacing.sm },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  field: { marginTop: spacing.xl },
  priceGrid: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 13,
    fontSize: 15,
    color: colors.ink,
    ...shadow.soft,
  },
  textarea: { minHeight: 110, textAlignVertical: 'top' },
  helper: { fontSize: 11.5, color: colors.muted, marginTop: spacing.sm, lineHeight: 16 },
  error: { fontSize: 11.5, color: colors.danger, marginTop: spacing.sm, lineHeight: 16 },
  policyCard: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xl,
  },
  policyText: { flex: 1, fontSize: 11.5, lineHeight: 17, color: colors.primaryDark },
  footnote: { fontSize: 10.5, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 15 },
});
