import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font, radius, shadow, spacing } from '../../../constants/theme';
import type { Offer } from '../../../types/database';
import { timeAgo } from '../../../lib/format';
import { useStore } from '../../../lib/store';
import { Avatar, EmptyState, Screen, Tag } from '../../../components/ui';

export default function InboxScreen() {
  const { offers, conversations, respondOffer, matches } = useStore();

  const pendingReceived = offers.filter((o) => o.direction === 'received' && o.status === 'pending');
  const decidedReceived = offers.filter((o) => o.direction === 'received' && o.status !== 'pending');
  const sent = offers.filter((o) => o.direction === 'sent');

  return (
    <Screen scroll edges={['top']} contentStyle={styles.content}>
      <Text style={styles.kicker}>STAY IN THE LOOP</Text>
      <Text style={styles.title}>Inbox</Text>
      <Text style={styles.sub}>
        {matches.length > 0 ? `${matches.length} match${matches.length > 1 ? 'es' : ''} · ` : ''}
        {conversations.length} conversation{conversations.length === 1 ? '' : 's'}
      </Text>

      {pendingReceived.length > 0 ? (
        <>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Offers on your room</Text>
            <Tag label={`${pendingReceived.length} waiting`} tone="gold" />
          </View>
          {pendingReceived.map((offer) => (
            <OfferCard key={offer.id} offer={offer} onRespond={respondOffer} />
          ))}
        </>
      ) : null}

      {decidedReceived.length > 0 ? (
        <>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Offer history</Text>
          </View>
          {decidedReceived.map((offer) => (
            <DecidedOffer
              key={offer.id}
              offer={offer}
              onOpenChat={() =>
                router.push({ pathname: '/chat/[id]', params: { id: `conv-offer-${offer.id}` } })
              }
            />
          ))}
        </>
      ) : null}

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Chats</Text>
      </View>

      {conversations.length === 0 ? (
        <EmptyState
          icon="chatbubbles-outline"
          title="No chats yet"
          body="Swipe right on a room or a student. When they are interested too, the chat opens here."
        />
      ) : (
        conversations.map((conversation) => {
          const last = conversation.messages[conversation.messages.length - 1];
          return (
            <Pressable
              key={conversation.id}
              onPress={() =>
                router.push({ pathname: '/chat/[id]', params: { id: conversation.id } })
              }
              style={({ pressed }) => [styles.chatRow, pressed && { opacity: 0.8 }]}
            >
              <Avatar name={conversation.title} color={conversation.avatarColor} size={48} />
              <View style={{ flex: 1 }}>
                <View style={styles.chatTop}>
                  <Text style={styles.chatName} numberOfLines={1}>
                    {conversation.title}
                  </Text>
                  <Text style={styles.chatTime}>{last ? timeAgo(last.at) : 'new'}</Text>
                </View>
                <Text style={styles.chatSubtitle} numberOfLines={1}>
                  {conversation.subtitle}
                </Text>
                <Text style={styles.chatPreview} numberOfLines={1}>
                  {last ? `${last.from === 'me' ? 'You: ' : ''}${last.text}` : 'Chat unlocked. Say hello.'}
                </Text>
              </View>
            </Pressable>
          );
        })
      )}

      {sent.length > 0 ? (
        <>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Offers you sent</Text>
          </View>
          {sent.map((offer) => (
            <View key={offer.id} style={styles.sentRow}>
              <View style={styles.sentIcon}>
                <Ionicons name="pricetag-outline" size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sentTitle} numberOfLines={1}>
                  ${offer.amount.toLocaleString()}/mo · {offer.listingTitle}
                </Text>
                <Text style={styles.sentMeta}>
                  Asking ${offer.askRent.toLocaleString()} · sent {timeAgo(offer.createdAt)} ago
                </Text>
              </View>
              <StatusPill status={offer.status} />
            </View>
          ))}
        </>
      ) : null}
    </Screen>
  );
}

function OfferCard({ offer, onRespond }: { offer: Offer; onRespond: (id: string, accept: boolean) => void }) {
  const below = offer.askRent - offer.amount;
  return (
    <View style={styles.offerCard}>
      <View style={styles.offerTop}>
        <Avatar name={offer.fromName} color={colors.sage} size={38} />
        <View style={{ flex: 1 }}>
          <Text style={styles.offerName}>{offer.fromName}</Text>
          <Text style={styles.offerMeta}>
            offered ${offer.amount.toLocaleString()}/mo · {below > 0 ? `$${below} below ask` : 'at asking'}
          </Text>
        </View>
        <Text style={styles.offerTime}>{timeAgo(offer.createdAt)}</Text>
      </View>
      <Text style={styles.offerListing} numberOfLines={1}>
        {offer.listingTitle}
      </Text>
      <View style={styles.offerActions}>
        <Pressable
          onPress={() => onRespond(offer.id, false)}
          style={({ pressed }) => [styles.declineBtn, pressed && { opacity: 0.7 }]}
          accessibilityLabel={`Decline offer from ${offer.fromName}`}
        >
          <Text style={styles.declineText}>Decline</Text>
        </Pressable>
        <Pressable
          onPress={() => onRespond(offer.id, true)}
          style={({ pressed }) => [styles.acceptBtn, pressed && { opacity: 0.85 }]}
          accessibilityLabel={`Accept offer from ${offer.fromName}`}
        >
          <Ionicons name="checkmark" size={16} color={colors.white} />
          <Text style={styles.acceptText}>Accept ${offer.amount.toLocaleString()}</Text>
        </Pressable>
      </View>
      <Text style={styles.offerFine}>Accepting opens a chat. No payment happens in the app.</Text>
    </View>
  );
}

function DecidedOffer({ offer, onOpenChat }: { offer: Offer; onOpenChat: () => void }) {
  const accepted = offer.status === 'accepted';
  return (
    <Pressable
      onPress={accepted ? onOpenChat : undefined}
      style={({ pressed }) => [styles.sentRow, pressed && accepted && { opacity: 0.8 }]}
    >
      <View style={styles.sentIcon}>
        <Ionicons name={accepted ? 'checkmark-circle-outline' : 'close-circle-outline'} size={17} color={accepted ? colors.sage : colors.muted} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.sentTitle} numberOfLines={1}>
          ${offer.amount.toLocaleString()}/mo from {offer.fromName}
        </Text>
        <Text style={styles.sentMeta}>{accepted ? 'Chat unlocked · tap to open' : 'Declined. No hard feelings.'}</Text>
      </View>
      <StatusPill status={offer.status} />
    </Pressable>
  );
}

function StatusPill({ status }: { status: Offer['status'] }) {
  const map = {
    pending: { label: 'Pending', bg: colors.goldSoft, fg: '#8A6A24' },
    accepted: { label: 'Accepted', bg: colors.sageSoft, fg: colors.sage },
    declined: { label: 'Declined', bg: colors.surfaceAlt, fg: colors.muted },
  } as const;
  const item = map[status];
  return (
    <View style={[styles.statusPill, { backgroundColor: item.bg }]}>
      <Text style={[styles.statusText, { color: item.fg }]}>{item.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.sm },
  kicker: { fontSize: 11, letterSpacing: 1.4, fontWeight: '700', color: colors.muted },
  title: { fontFamily: font.serif, fontSize: 30, color: colors.ink, marginTop: 2 },
  sub: { fontSize: 13, color: colors.muted, marginTop: 4 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: { fontFamily: font.serif, fontSize: 20, color: colors.ink },
  offerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.soft,
  },
  offerTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  offerName: { fontSize: 15, fontWeight: '700', color: colors.ink },
  offerMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
  offerTime: { fontSize: 11, color: colors.muted },
  offerListing: { fontSize: 12.5, color: colors.inkSoft, marginTop: spacing.md },
  offerActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  declineBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineText: { fontSize: 14, fontWeight: '700', color: colors.inkSoft },
  acceptBtn: {
    flex: 1.4,
    minHeight: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  acceptText: { fontSize: 14, fontWeight: '700', color: colors.white },
  offerFine: { fontSize: 10.5, color: colors.muted, textAlign: 'center', marginTop: spacing.sm },
  chatRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  chatTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  chatName: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.ink },
  chatTime: { fontSize: 11, color: colors.muted },
  chatSubtitle: { fontSize: 11.5, color: colors.sage, marginTop: 1, fontWeight: '600' },
  chatPreview: { fontSize: 12.5, color: colors.muted, marginTop: 3 },
  sentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  sentIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentTitle: { fontSize: 13.5, fontWeight: '600', color: colors.ink },
  sentMeta: { fontSize: 11.5, color: colors.muted, marginTop: 2 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: radius.pill },
  statusText: { fontSize: 10.5, fontWeight: '700' },
});
