import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, font, spacing } from '../../../constants/theme';
import { useStore } from '../../../lib/store';
import { RoommateCard } from '../../../components/SwipeCard';
import { SwipeDeck } from '../../../components/SwipeDeck';
import { MatchModal } from '../../../components/MatchModal';
import { Chip, EmptyState, Screen } from '../../../components/ui';

interface MatchInfo {
  name: string;
  subtitle: string;
  color: string;
  conversationId: string;
}

export default function RoommatesScreen() {
  const { profile, deckRoommates, likeRoommate, passRoommate } = useStore();
  const [match, setMatch] = useState<MatchInfo | null>(null);

  if (!profile) return null;

  return (
    <Screen edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.kicker}>LIVING HABITS FIRST</Text>
        <Text style={styles.title}>Find a roommate</Text>
        <Text style={styles.sub}>
          Swipe on students whose rhythm fits yours. A match opens a chat for both of you.
        </Text>
      </View>

      <View style={styles.deck}>
        <SwipeDeck
          items={deckRoommates}
          likeLabel="Say hi"
          passLabel="Pass"
          renderCard={(roommate) => <RoommateCard roommate={roommate} profile={profile} />}
          onLike={(roommate) => {
            const conversationId = likeRoommate(roommate);
            setMatch({
              name: roommate.name,
              subtitle: `${roommate.major} · ${roommate.year} · ${roommate.term}`,
              color: roommate.avatarColor,
              conversationId,
            });
          }}
          onPass={(roommate) => passRoommate(roommate.id)}
          emptyState={
            <EmptyState
              icon="people-outline"
              title="No new faces right now"
              body="You have seen every student nearby. Check back soon, or post your room to let them find you."
              action={<Chip label="List your room" selected onPress={() => router.push('/post')} />}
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
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md },
  kicker: { fontSize: 11, letterSpacing: 1.4, fontWeight: '700', color: colors.muted },
  title: { fontFamily: font.serif, fontSize: 28, color: colors.ink, marginTop: 2 },
  sub: { fontSize: 13, lineHeight: 19, color: colors.muted, marginTop: 6 },
  deck: { flex: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
});
