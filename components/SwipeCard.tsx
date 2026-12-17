import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { avatarTints, colors, font, radius, shadow, spacing } from '../constants/theme';
import { scoreListing, scoreRoommate } from '../lib/matchScore';
import type { Listing, Profile, Roommate } from '../types/database';
import { Avatar, MatchPill, Tag, VerifiedBadge } from './ui';

function money(n: number) {
  return `$${Math.round(n).toLocaleString()}`;
}

export function ListingCard({
  listing,
  profile,
  onPress,
}: {
  listing: Listing;
  profile: Profile;
  onPress?: () => void;
}) {
  const { score, headline } = scoreListing(listing, profile);
  const isVerified = listing.verifiedPhotos.length > 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${listing.title}, ${money(listing.rent)} per month, ${score} percent match`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.97 }]}
    >
      <View style={styles.photoWrap}>
        <Image source={listing.photos[0]} style={styles.photo} resizeMode="cover" />
        <View style={styles.topRow}>
          <MatchPill score={score} />
          {isVerified ? <VerifiedBadge compact /> : <Tag label="Photos: not live" tone="gold" />}
        </View>
        <View style={styles.pricePill}>
          <Text style={styles.price}>{money(listing.rent)}</Text>
          <Text style={styles.priceUnit}>/mo</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { flex: 1 }]} numberOfLines={2}>
            {listing.title}
          </Text>
        </View>
        <Text style={styles.meta}>
          {listing.complexName} · {listing.area}
        </Text>
        <Text style={styles.meta}>
          {listing.term} · {listing.startDate} – {listing.endDate}
        </Text>

        <View style={styles.tags}>
          <Tag label={listing.bathType} />
          {listing.parking ? <Tag label="Parking" /> : null}
          {listing.furnished ? <Tag label="Furnished" /> : null}
        </View>

        <View style={styles.divider} />
        <View style={styles.footerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headline}>{headline}</Text>
            <View style={styles.listerRow}>
              <Avatar name={listing.lister.name} color={listing.lister.avatarColor} size={20} />
              <Text style={styles.listerText}>
                {listing.lister.name} · {listing.lister.year}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </View>
      </View>
    </Pressable>
  );
}

export function RoommateCard({
  roommate,
  profile,
  onPress,
}: {
  roommate: Roommate;
  profile: Profile;
  onPress?: () => void;
}) {
  const { score, headline } = scoreRoommate(roommate, profile);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${roommate.name}, ${score} percent roommate match`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.97 }]}
    >
      <View style={[styles.profileHeader, { backgroundColor: roommate.avatarColor }]}>
        <View style={styles.profileTopRow}>
          <MatchPill score={score} />
          <View style={styles.studentTag}>
            <Ionicons name="school" size={12} color={colors.white} />
            <Text style={styles.studentTagText}>UT student</Text>
          </View>
        </View>
        <View style={styles.profileIdentity}>
          <Avatar name={roommate.name} color="rgba(255,255,255,0.22)" size={64} />
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{roommate.name}</Text>
            <Text style={styles.profileMeta}>
              {roommate.major} · {roommate.year}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.statRow}>
          <Stat icon="wallet" label="Budget" value={`${money(roommate.budgetMin)}–${money(roommate.budgetMax)}`} />
          <Stat icon="location" label="Area" value={roommate.areas[0]} />
          <Stat icon="calendar" label="Term" value={roommate.term.replace(' Only', '')} />
        </View>

        <Text style={styles.bio} numberOfLines={3}>
          {roommate.bio}
        </Text>

        <View style={styles.habitRow}>
          <Habit icon="sparkles" label={`${roommate.cleanliness}/5 tidy`} />
          <Habit icon={roommate.sleep === 'Night owl' ? 'moon' : 'sunny'} label={roommate.sleep} />
          <Habit icon="people" label={`Guests ${roommate.guests.toLowerCase()}`} />
        </View>

        <View style={styles.tags}>
          {roommate.interests.slice(0, 3).map((interest, i) => (
            <Tag key={interest} label={interest} tone={i === 0 ? 'sage' : 'neutral'} />
          ))}
        </View>

        <View style={styles.divider} />
        <View style={styles.footerRow}>
          <Text style={styles.headline}>{headline}</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </View>
      </View>
    </Pressable>
  );
}

function Stat({ icon, label, value }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={14} color={colors.primary} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function Habit({ icon, label }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string }) {
  return (
    <View style={styles.habit}>
      <Ionicons name={icon} size={13} color={colors.inkSoft} />
      <Text style={styles.habitText}>{label}</Text>
    </View>
  );
}

/** Deterministic color for a new student card. */
export function tintFor(name: string): string {
  const sum = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return avatarTints[sum % avatarTints.length];
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.card,
  },
  photoWrap: { flex: 1.15, minHeight: 190, backgroundColor: colors.surfaceAlt },
  photo: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  topRow: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pricePill: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: 'rgba(38, 26, 18, 0.72)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    gap: 2,
  },
  price: { color: colors.white, fontSize: 20, fontWeight: '800' },
  priceUnit: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600' },
  body: { flex: 1, padding: spacing.lg, justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  title: { fontFamily: font.serif, fontSize: 20, color: colors.ink, lineHeight: 25 },
  meta: { fontSize: 12.5, color: colors.muted, marginTop: 4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md },
  divider: { height: 1, backgroundColor: colors.border, marginTop: spacing.md },
  footerRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: spacing.sm },
  headline: { fontSize: 12.5, fontWeight: '600', color: colors.sage },
  listerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  listerText: { fontSize: 11.5, color: colors.muted },
  profileHeader: { padding: spacing.lg, paddingBottom: spacing.xl, minHeight: 160, justifyContent: 'space-between' },
  profileTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  studentTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  studentTagText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  profileIdentity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  profileName: { fontFamily: font.serif, fontSize: 26, color: colors.white },
  profileMeta: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  statRow: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 10, gap: 2 },
  statLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, color: colors.muted },
  statValue: { fontSize: 12.5, fontWeight: '700', color: colors.ink },
  bio: { fontSize: 13, lineHeight: 19, color: colors.inkSoft, marginTop: spacing.md },
  habitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.md },
  habit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  habitText: { fontSize: 11.5, color: colors.inkSoft, fontWeight: '600' },
});
