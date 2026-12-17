import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, radius, shadow, spacing } from '../../../constants/theme';
import { areaMedian, getComplex } from '../../../constants/utComplexes';
import { dateTime, money } from '../../../lib/format';
import { scoreListing } from '../../../lib/matchScore';
import { useStore } from '../../../lib/store';
import { OfferModal } from '../../../components/OfferModal';
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  Header,
  MatchPill,
  Screen,
  SectionTitle,
  Tag,
  VerifiedBadge,
} from '../../../components/ui';

export default function ListingDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const listingId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { getListing, profile, claimListing, likeListing, sendOffer, offers } = useStore();
  const [offerOpen, setOfferOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const listing = listingId ? getListing(listingId) : undefined;

  if (!listing || !profile) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Header title="Room" onBack={() => router.back()} />
        <EmptyState
          icon="home-outline"
          title="This room is not here"
          body="It may have been taken down. Go back and check the other rooms."
        />
      </Screen>
    );
  }

  const score = scoreListing(listing, profile);
  const complex = getComplex(listing.complexId);
  const median = areaMedian(listing.area);
  const diff = median - listing.rent;
  const myPendingOffers = offers.filter(
    (o) => o.listingId === listing.id && o.direction === 'received' && o.status === 'pending',
  );
  const isMine = Boolean(listing.mine);
  const verifiedCount = listing.verifiedPhotos.length;

  const openChat = () => {
    const conversationId = likeListing(listing);
    router.push({ pathname: '/chat/[id]', params: { id: conversationId } });
  };

  const onPhotoScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / (width - spacing.lg * 2));
    setPhotoIndex(index);
  };

  return (
    <Screen edges={['top']} style={styles.screen}>
      <Header title={isMine ? 'Your listing' : 'Room details'} onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.carouselWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            onScroll={onPhotoScroll}
            scrollEventThrottle={32}
          >
            {listing.photos.map((photo, index) => (
              <Image
                key={index}
                source={photo}
                style={[styles.photo, { width: width - spacing.lg * 2 }]}
                resizeMode="cover"
              />
            ))}
          </ScrollView>
          <View style={styles.counter}>
            <Ionicons name="images-outline" size={12} color={colors.white} />
            <Text style={styles.counterText}>
              {Math.min(photoIndex + 1, listing.photos.length)}/{listing.photos.length}
            </Text>
          </View>
          {verifiedCount > 0 ? (
            <View style={styles.verifiedFloat}>
              <VerifiedBadge compact />
            </View>
          ) : null}
        </View>

        <View style={styles.headerBlock}>
          <View style={styles.badgeRow}>
            <MatchPill score={score.score} />
            <Tag label={listing.term} tone="primary" />
            <Tag label={listing.area} />
          </View>
          <Text style={styles.title}>{listing.title}</Text>
          <Text style={styles.meta}>
            {listing.complexName} · {listing.address}
          </Text>

          <View style={styles.priceRow}>
            <View>
              <Text style={styles.price}>
                {money(listing.rent)}
                <Text style={styles.priceUnit}>/mo</Text>
              </Text>
              <Text style={styles.priceSub}>
                {diff > 0
                  ? `${money(diff)} below the ${listing.area} median`
                  : diff === 0
                    ? 'At the area median'
                    : `${money(-diff)} above the area median`}
              </Text>
            </View>
            <View style={styles.instantBox}>
              <Text style={styles.instantLabel}>Instant claim</Text>
              <Text style={styles.instantValue}>{money(listing.buyNowRent)}/mo</Text>
            </View>
          </View>

          <View style={styles.tags}>
            <Tag label={listing.bathType} />
            <Tag label={listing.parking ? 'Parking spot' : 'No parking'} />
            <Tag label={listing.furnished ? 'Furnished' : 'Unfurnished'} />
          </View>
        </View>

        <Card style={styles.matchCard}>
          <View style={styles.matchHead}>
            <View style={{ flex: 1 }}>
              <Text style={styles.matchScore}>{score.score}% match</Text>
              <Text style={styles.matchHeadline}>{score.headline}</Text>
            </View>
            <View style={styles.sparkIcon}>
              <Ionicons name="sparkles" size={18} color={colors.primary} />
            </View>
          </View>
          {score.factors.map((factor) => (
            <View key={factor.label} style={styles.factor}>
              <View style={styles.factorTop}>
                <Text style={styles.factorLabel}>{factor.label}</Text>
                <Text style={styles.factorPoints}>
                  {factor.points}/{factor.max}
                </Text>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${(factor.points / factor.max) * 100}%` }]} />
              </View>
              <Text style={styles.factorDetail}>{factor.detail}</Text>
            </View>
          ))}
          <Text style={styles.matchNote}>
            Nook ranks more than price. A room can cost more and still be a better fit for your term, layout,
            and daily rhythm.
          </Text>
        </Card>

        <Card style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color={colors.primary} />
            <Text style={styles.detailText}>
              {listing.startDate} – {listing.endDate}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="key-outline" size={16} color={colors.primary} />
            <Text style={styles.detailText}>Sublease transfer through {listing.complexName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="cube-outline" size={16} color={colors.primary} />
            <Text style={styles.detailText}>{listing.amenities.join(' · ')}</Text>
          </View>
        </Card>

        <SectionTitle title="The space" />
        <Text style={styles.description}>{listing.description}</Text>
        <View style={styles.tags}>
          {listing.lifestyle.map((tag) => (
            <Tag key={tag} label={tag} tone="sage" />
          ))}
        </View>

        <SectionTitle
          title="Proof of authenticity"
          subtitle="Live photos captured in the app, with a time stamp. No recycled photos."
        />
        <Card>
          {verifiedCount === 0 ? (
            <View style={styles.noProof}>
              <Ionicons name="camera-outline" size={20} color={colors.gold} />
              <Text style={styles.noProofText}>
                This room has no live photos yet. Ask the lister to capture them before you send money.
              </Text>
            </View>
          ) : (
            listing.verifiedPhotos.map((photo) => (
              <View key={photo.id} style={styles.proofRow}>
                {photo.uri ? (
                  <Image source={{ uri: photo.uri }} style={styles.proofImage} />
                ) : (
                  <View style={[styles.proofImage, styles.proofPlaceholder]}>
                    <Ionicons name="camera" size={18} color={colors.sage} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.proofRoom}>{photo.room}</Text>
                  <Text style={styles.proofTime}>Captured {dateTime(photo.capturedAt)}</Text>
                </View>
                <VerifiedBadge compact />
              </View>
            ))
          )}
          {isMine ? (
            <Button
              label={verifiedCount > 0 ? 'Add more live photos' : 'Capture live photos'}
              icon="camera"
              variant="secondary"
              full
              style={{ marginTop: spacing.md }}
              onPress={() => router.push({ pathname: '/verify/[id]', params: { id: listing.id } })}
            />
          ) : null}
        </Card>

        <SectionTitle
          title="Lease transfer & fees"
          subtitle={`Sample figures for ${complex?.name ?? listing.complexName}. Confirm with the leasing office.`}
        />
        <Card>
          <FeeRow label="Reletting fee" value={complex?.policy.relettingFee ?? 'Ask the leasing office'} />
          <FeeRow label="Application fee" value={complex?.policy.applicationFee ?? 'Ask the leasing office'} />
          <FeeRow label="Deposit" value={complex?.policy.deposit ?? 'Ask the leasing office'} />
          <FeeRow label="Transfer rule" value={complex?.policy.transferRule ?? 'Confirm with the leasing office'} isLast />
          <Pressable style={styles.feeHelp} onPress={openChat} accessibilityRole="button">
            <Ionicons name="chatbubble-ellipses-outline" size={15} color={colors.primary} />
            <Text style={styles.feeHelpText}>Ask about these fees before you sign</Text>
          </Pressable>
        </Card>

        <SectionTitle title="Who you are renting from" />
        <Card style={styles.listerCard}>
          <Avatar name={listing.lister.name} color={listing.lister.avatarColor} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={styles.listerName}>{listing.lister.name}</Text>
            <Text style={styles.listerMeta}>
              {listing.lister.major} · {listing.lister.year}
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
              <Tag label="UT student" tone="sage" />
              <Tag label="Replies in about a day" />
            </View>
          </View>
        </Card>

        {isMine ? (
          <Card style={styles.mineCard}>
            <Text style={styles.mineTitle}>
              {myPendingOffers.length > 0
                ? `${myPendingOffers.length} offer${myPendingOffers.length > 1 ? 's' : ''} waiting`
                : 'No offers yet'}
            </Text>
            <Text style={styles.mineBody}>
              Every offer shows the amount and the gap from your asking rent. Accepting opens a chat.
            </Text>
            <Button
              label="Open your inbox"
              full
              onPress={() => router.push('/(tabs)/inbox')}
              style={{ marginTop: spacing.md }}
            />
          </Card>
        ) : null}
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
        {isMine ? (
          <Button
            label="Capture live photos"
            icon="camera"
            full
            onPress={() => router.push({ pathname: '/verify/[id]', params: { id: listing.id } })}
          />
        ) : (
          <>
            <Button label="Send offer" variant="secondary" onPress={() => setOfferOpen(true)} style={{ flex: 1 }} />
            <Button
              label={`Claim at ${money(listing.buyNowRent)}`}
              icon="flash"
              style={{ flex: 1.25 }}
              onPress={() => {
                const conversationId = claimListing(listing);
                router.push({ pathname: '/chat/[id]', params: { id: conversationId } });
              }}
            />
          </>
        )}
      </View>

      <OfferModal
        visible={offerOpen}
        listing={listing}
        onClose={() => setOfferOpen(false)}
        onSubmit={(amount) => sendOffer(listing, amount)}
      />
    </Screen>
  );
}

function FeeRow({ label, value, isLast = false }: { label: string; value: string; isLast?: boolean }) {
  return (
    <View style={[styles.feeRow, isLast && { borderBottomWidth: 0 }]}>
      <Text style={styles.feeLabel}>{label}</Text>
      <Text style={styles.feeValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  carouselWrap: { borderRadius: radius.lg, overflow: 'hidden', marginTop: spacing.sm },
  photo: { height: 270, backgroundColor: colors.surfaceAlt },
  counter: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(38, 26, 18, 0.7)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  counterText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  verifiedFloat: { position: 'absolute', left: spacing.md, bottom: spacing.md },
  headerBlock: { marginTop: spacing.lg },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  title: { fontFamily: font.serif, fontSize: 26, lineHeight: 32, color: colors.ink, marginTop: spacing.md },
  meta: { fontSize: 13, color: colors.muted, marginTop: 5 },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
  price: { fontSize: 30, fontWeight: '800', color: colors.ink },
  priceUnit: { fontSize: 14, fontWeight: '600', color: colors.muted },
  priceSub: { fontSize: 12, color: colors.sage, fontWeight: '600', marginTop: 2 },
  instantBox: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'flex-end',
  },
  instantLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, color: colors.primaryDark },
  instantValue: { fontSize: 15, fontWeight: '800', color: colors.primaryDark, marginTop: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md },
  matchCard: { marginTop: spacing.xl },
  matchHead: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  matchScore: { fontFamily: font.serif, fontSize: 24, color: colors.ink },
  matchHeadline: { fontSize: 12.5, color: colors.sage, fontWeight: '600', marginTop: 2 },
  sparkIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  factor: { marginTop: spacing.md },
  factorTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  factorLabel: { fontSize: 12.5, fontWeight: '700', color: colors.inkSoft },
  factorPoints: { fontSize: 11.5, fontWeight: '700', color: colors.muted },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt, marginTop: 6, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: colors.sage },
  factorDetail: { fontSize: 11, color: colors.muted, marginTop: 4 },
  matchNote: { fontSize: 11, lineHeight: 16, color: colors.muted, marginTop: spacing.md },
  detailCard: { marginTop: spacing.md, gap: spacing.md },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  detailText: { flex: 1, fontSize: 12.5, color: colors.inkSoft, lineHeight: 18 },
  description: { fontSize: 14, lineHeight: 22, color: colors.inkSoft },
  noProof: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  noProofText: { flex: 1, fontSize: 12, lineHeight: 18, color: colors.inkSoft },
  proofRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  proofImage: { width: 54, height: 54, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  proofPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  proofRoom: { fontSize: 13, fontWeight: '700', color: colors.ink },
  proofTime: { fontSize: 11, color: colors.muted, marginTop: 2 },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  feeLabel: { fontSize: 12.5, fontWeight: '600', color: colors.inkSoft, flex: 1 },
  feeValue: { fontSize: 12, color: colors.muted, flex: 1.4, textAlign: 'right', lineHeight: 17 },
  feeHelp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: spacing.md,
  },
  feeHelpText: { fontSize: 12, fontWeight: '700', color: colors.primary },
  listerCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  listerName: { fontSize: 16, fontWeight: '700', color: colors.ink },
  listerMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
  mineCard: { marginTop: spacing.xl, backgroundColor: colors.surfaceAlt },
  mineTitle: { fontFamily: font.serif, fontSize: 19, color: colors.ink },
  mineBody: { fontSize: 12, lineHeight: 18, color: colors.muted, marginTop: 4 },
  bottomBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadow.card,
  },
});
