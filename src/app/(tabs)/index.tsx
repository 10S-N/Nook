import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, font, radius, spacing } from '../../../constants/theme';
import { rentRangeLabel } from '../../../constants/rentRanges';
import { AREAS, TERMS, type Area, type Term } from '../../../types/database';
import { useStore } from '../../../lib/store';
import { ListingCard } from '../../../components/SwipeCard';
import { SwipeDeck } from '../../../components/SwipeDeck';
import { MatchModal } from '../../../components/MatchModal';
import { Avatar, Chip, EmptyState, Screen } from '../../../components/ui';

interface MatchInfo {
  name: string;
  subtitle: string;
  color: string;
  conversationId: string;
}

export default function DiscoverScreen() {
  const { user, profile, deckListings, likeListing, passListing } = useStore();
  const [area, setArea] = useState<'All' | Area>('All');
  const [term, setTerm] = useState<'All' | Term>('All');
  const [match, setMatch] = useState<MatchInfo | null>(null);

  if (!profile) return null;

  const filtered = deckListings.filter(
    (listing) => (area === 'All' || listing.area === area) && (term === 'All' || listing.term === term),
  );

  const handleLike = (listingId: string) => {
    const listing = deckListings.find((l) => l.id === listingId);
    if (!listing) return;
    const conversationId = likeListing(listing);
    setMatch({
      name: listing.lister.name,
      subtitle: `${listing.complexName} · ${listing.term}`,
      color: listing.lister.avatarColor,
      conversationId,
    });
  };

  const firstName = profile.name.split(' ')[0] || user?.name.split(' ')[0] || 'there';
  const hasFilters = area !== 'All' || term !== 'All';

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.hello}>Hi {firstName}</Text>
          <Text style={styles.title}>Find a room</Text>
        </View>
        <Pressable
          onPress={() => router.push('/post')}
          style={styles.postBtn}
          accessibilityRole="button"
          accessibilityLabel="List your room"
        >
          <Ionicons name="add" size={17} color={colors.white} />
          <Text style={styles.postText}>List yours</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          style={{ marginLeft: spacing.sm }}
          accessibilityLabel="Open your profile"
        >
          <Avatar name={profile.name} color={colors.primary} size={38} />
        </Pressable>
      </View>

      <Pressable
        onPress={() => router.push('/setup')}
        style={styles.prefRow}
        accessibilityRole="button"
        accessibilityLabel="Edit your preferences"
      >
        <Ionicons name="location-outline" size={14} color={colors.primary} />
        <Text style={styles.prefText} numberOfLines={1}>
          {profile.area} · {profile.term} · {rentRangeLabel(profile.budget)}
        </Text>
        <Ionicons name="chevron-forward" size={13} color={colors.muted} />
      </Pressable>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <Chip small label="All areas" selected={area === 'All'} onPress={() => setArea('All')} />
          {AREAS.map((option) => (
            <Chip key={option} small label={option} selected={area === option} onPress={() => setArea(option)} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          <Chip small label="Any term" selected={term === 'All'} onPress={() => setTerm('All')} />
          {TERMS.map((option) => (
            <Chip key={option} small label={option} selected={term === option} onPress={() => setTerm(option)} />
          ))}
        </ScrollView>
      </View>

      <View style={styles.deck}>
        <SwipeDeck
          items={filtered}
          likeLabel="Interested"
          passLabel="Not for me"
          renderCard={(listing) => (
            <ListingCard
              listing={listing}
              profile={profile}
              onPress={() => router.push({ pathname: '/listing/[id]', params: { id: listing.id } })}
            />
          )}
          onLike={(listing) => handleLike(listing.id)}
          onPass={(listing) => passListing(listing.id)}
          emptyState={
            <EmptyState
              icon="home-outline"
              title={hasFilters ? 'No rooms under these filters' : 'You have seen every room'}
              body={
                hasFilters
                  ? 'Try another neighborhood or term. New rooms arrive every day.'
                  : 'You liked or passed everything nearby. New listings will appear here as they are posted.'
              }
              action={
                hasFilters ? (
                  <View style={styles.emptyActions}>
                    <Chip label="Show all areas" onPress={() => { setArea('All'); setTerm('All'); }} />
                    <Chip label="List your room" selected onPress={() => router.push('/post')} />
                  </View>
                ) : (
                  <Chip label="List your room" selected onPress={() => router.push('/post')} />
                )
              }
            />
          }
        />
      </View>

      <MatchModal
        visible={match !== null}
        name={match?.name ?? ''}
        subtitle={match?.subtitle ?? ''}
        avatarColor={match?.color ?? colors.sage}
        onClose={() => setMatch(null)}
        onChat={() => {
          const id = match?.conversationId;
          setMatch(null);
          if (id) router.push({ pathname: '/chat/[id]', params: { id } });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  hello: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  title: { fontFamily: font.serif, fontSize: 28, color: colors.ink, letterSpacing: -0.4 },
  postBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.ink,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  postText: { color: colors.white, fontSize: 12.5, fontWeight: '700' },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  prefText: { flex: 1, fontSize: 12, color: colors.inkSoft, fontWeight: '600' },
  filters: { marginTop: spacing.md, gap: spacing.sm },
  filterRow: { paddingHorizontal: spacing.lg, gap: 8 },
  deck: { flex: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  emptyActions: { gap: spacing.sm, alignItems: 'center' },
});
