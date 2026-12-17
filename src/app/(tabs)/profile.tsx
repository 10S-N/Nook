import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, font, radius, spacing } from '../../../constants/theme';
import { rentRangeLabel } from '../../../constants/rentRanges';
import { getComplex } from '../../../constants/utComplexes';
import { useStore } from '../../../lib/store';
import { Avatar, Button, Card, Screen, SectionTitle, Tag, VerifiedBadge } from '../../../components/ui';

export default function ProfileScreen() {
  const { user, profile, myListings, offers, signOut, verificationCount } = useStore();

  if (!profile || !user) return null;

  const myListing = myListings[0];
  const pendingOffers = offers.filter((o) => o.direction === 'received' && o.status === 'pending').length;
  const verified = verificationCount(myListing?.id ?? '') + (myListing?.verifiedPhotos.length ?? 0);

  return (
    <Screen scroll edges={['top']} contentStyle={styles.content}>
      <Text style={styles.kicker}>YOUR SPACE</Text>
      <Text style={styles.title}>Profile</Text>

      <Card style={styles.identity}>
        <Avatar name={profile.name} color={colors.primary} size={64} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.meta}>
            {profile.major} · Class of {profile.gradYear}
          </Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>
      </Card>

      <Card style={styles.verifyCard}>
        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <View style={styles.smallIcon}>
              <Ionicons name="shield-checkmark" size={17} color={colors.primary} />
            </View>
            <View>
              <Text style={styles.cardTitle}>Student verification</Text>
              <Text style={styles.cardBody}>
                {user.verifiedStudent
                  ? 'Verified UT Austin student'
                  : user.isPreview
                    ? 'Preview account · add Supabase keys for real Google sign-in'
                    : 'Signed in with Google · not student-verified'}
              </Text>
            </View>
          </View>
          {user.verifiedStudent ? <Tag label="Verified" tone="sage" /> : <Tag label="Pending" tone="gold" />}
        </View>
        {!user.verifiedStudent ? (
          <View style={styles.pendingBox}>
            <Ionicons name="lock-closed" size={13} color={colors.muted} />
            <Text style={styles.pendingText}>
              UT Austin SSO still needs administrator approval before it can go live. Until then, a Google
              account signs you in, but it does not prove you are a UT student.
            </Text>
          </View>
        ) : null}
      </Card>

      <SectionTitle title="Your search" subtitle="These preferences rank every room and roommate." />
      <Card>
        <View style={styles.prefGrid}>
          <Pref icon="location" label="Neighborhood" value={profile.area} />
          <Pref icon="calendar" label="Term" value={profile.term} />
          <Pref icon="wallet" label="Max rent" value={rentRangeLabel(profile.budget)} />
          <Pref icon="water" label="Bathroom" value={profile.bathType} />
        </View>
        <View style={styles.chipRow}>
          {profile.interests.map((interest) => (
            <Tag key={interest} label={interest} />
          ))}
        </View>
        <Button label="Edit preferences" variant="secondary" icon="create-outline" full onPress={() => router.push('/setup')} />
      </Card>

      <SectionTitle title="Your listing" subtitle="Manage the room you are handing over." />
      {myListing ? (
        <Card>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{myListing.title}</Text>
              <Text style={styles.cardBody}>
                {getComplex(myListing.complexId)?.name ?? myListing.complexName} · ${myListing.rent.toLocaleString()}/mo
              </Text>
            </View>
            <Text style={styles.offerCount}>{pendingOffers}</Text>
          </View>
          <View style={styles.listingMetaRow}>
            <View style={styles.rowLeft}>
              {myListing.verifiedPhotos.length > 0 || verified > 0 ? (
                <VerifiedBadge compact />
              ) : (
                <Tag label="No live photos yet" tone="gold" />
              )}
            </View>
            <Text style={styles.cardBody}>{pendingOffers} offer{pendingOffers === 1 ? '' : 's'} waiting</Text>
          </View>
          <View style={styles.listingActions}>
            <Button
              label="View listing"
              variant="secondary"
              full
              onPress={() => router.push({ pathname: '/listing/[id]', params: { id: myListing.id } })}
              style={{ flex: 1 }}
            />
            <Button
              label="Live photos"
              icon="camera"
              full
              onPress={() => router.push({ pathname: '/verify/[id]', params: { id: myListing.id } })}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ) : (
        <Card>
          <Text style={styles.cardBody}>You have not listed a room yet.</Text>
          <Button label="List your room" icon="add" full onPress={() => router.push('/post')} style={{ marginTop: spacing.md }} />
        </Card>
      )}

      <SectionTitle title="Trust and safety" />
      <Card style={{ padding: 0 }}>
        <InfoRow icon="camera" title="Live photo checks" body="Room photos carry a capture time from this device." />
        <Divider />
        <InfoRow icon="receipt" title="Fee transparency" body={`${getComplex(myListing?.complexId ?? '')?.name ?? 'Each building'} fees are shown on every listing.`} />
        <Divider />
        <InfoRow icon="chatbubble-ellipses" title="Messaging is gated" body="Chats only open after both people are interested." />
        <Divider />
        <InfoRow icon="flag" title="Report a listing" body="Send a report to the review team. Coming with admin access." />
      </Card>

      <Button
        label="Sign out"
        variant="ghost"
        full
        style={{ marginTop: spacing.xl }}
        onPress={() => {
          signOut();
          router.replace('/welcome');
        }}
      />
      <Text style={styles.version}>Nook preview · local demo data</Text>
    </Screen>
  );
}

function Pref({ icon, label, value }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
  return (
    <View style={styles.pref}>
      <Ionicons name={icon} size={15} color={colors.primary} />
      <Text style={styles.prefLabel}>{label}</Text>
      <Text style={styles.prefValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

function InfoRow({ icon, title, body }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; body: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.smallIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoTitle}>{title}</Text>
        <Text style={styles.infoBody}>{body}</Text>
      </View>
    </View>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  content: { paddingTop: spacing.sm },
  kicker: { fontSize: 11, letterSpacing: 1.4, fontWeight: '700', color: colors.muted },
  title: { fontFamily: font.serif, fontSize: 30, color: colors.ink, marginTop: 2 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, marginTop: spacing.lg },
  name: { fontFamily: font.serif, fontSize: 22, color: colors.ink },
  meta: { fontSize: 12.5, color: colors.inkSoft, marginTop: 2 },
  email: { fontSize: 11.5, color: colors.muted, marginTop: 3 },
  verifyCard: { marginTop: spacing.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  smallIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 14.5, fontWeight: '700', color: colors.ink },
  cardBody: { fontSize: 12, color: colors.muted, marginTop: 2, lineHeight: 17 },
  pendingBox: {
    flexDirection: 'row',
    gap: 7,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  pendingText: { flex: 1, fontSize: 11, lineHeight: 16, color: colors.inkSoft },
  prefGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  pref: {
    width: '48%',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
  },
  prefLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase', color: colors.muted },
  prefValue: { fontSize: 12.5, fontWeight: '700', color: colors.ink },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: spacing.lg },
  offerCount: { fontFamily: font.serif, fontSize: 26, color: colors.primary },
  listingMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md },
  listingActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  infoTitle: { fontSize: 13.5, fontWeight: '600', color: colors.ink },
  infoBody: { fontSize: 11.5, color: colors.muted, marginTop: 2, lineHeight: 16 },
  divider: { height: 1, backgroundColor: colors.border, marginHorizontal: spacing.md },
  version: { fontSize: 10.5, color: colors.muted, textAlign: 'center', marginTop: spacing.md },
});
