import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { colors, radius, shadow, spacing } from '../constants/theme';
import { Button } from './ui';

const SWIPE_THRESHOLD = 105;

/**
 * A single-card swipe deck built on PanResponder, so it runs in Expo Go
 * without extra native gesture libraries.
 * The top card in `items` is draggable; the parent removes it on like/pass.
 */
export function SwipeDeck<T>({
  items,
  renderCard,
  onLike,
  onPass,
  likeLabel = 'Interested',
  passLabel = 'Pass',
  emptyState,
}: {
  items: T[];
  renderCard: (item: T) => React.ReactNode;
  onLike: (item: T) => void;
  onPass: (item: T) => void;
  likeLabel?: string;
  passLabel?: string;
  emptyState?: React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const [position] = useState(() => new Animated.ValueXY());
  const [swiping, setSwiping] = useState(false);
  const top = items[0];

  const animateOut = useCallback(
    (direction: 'left' | 'right') => {
      const item = items[0];
      if (!item || swiping) return;
      setSwiping(true);
      Animated.timing(position, {
        toValue: { x: direction === 'right' ? width * 1.4 : -width * 1.4, y: 30 },
        duration: 230,
        useNativeDriver: false,
      }).start(() => {
        position.setValue({ x: 0, y: 0 });
        setSwiping(false);
        if (direction === 'right') onLike(item);
        else onPass(item);
      });
    },
    [items, onLike, onPass, position, swiping, width],
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > 7 || Math.abs(gesture.dy) > 7,
        onPanResponderMove: Animated.event([null, { dx: position.x, dy: position.y }], {
          useNativeDriver: false,
        }),
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx > SWIPE_THRESHOLD || gesture.vx > 1.1) {
            animateOut('right');
          } else if (gesture.dx < -SWIPE_THRESHOLD || gesture.vx < -1.1) {
            animateOut('left');
          } else {
            Animated.spring(position, {
              toValue: { x: 0, y: 0 },
              useNativeDriver: false,
              friction: 6,
              tension: 60,
            }).start();
          }
        },
      }),
    [animateOut, position],
  );

  const rotate = position.x.interpolate({
    inputRange: [-width, 0, width],
    outputRange: ['-13deg', '0deg', '13deg'],
    extrapolate: 'clamp',
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const passOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  if (!top) {
    return <View style={styles.emptyWrap}>{emptyState}</View>;
  }

  const behind = items.slice(1, 3).reverse();

  return (
    <View style={styles.wrap}>
      <View style={styles.deck}>
        {behind.map((item, index) => {
          const depth = behind.length - index;
          return (
            <View
              key={`behind-${items.length}-${index}`}
              pointerEvents="none"
              style={[
                styles.behindCard,
                {
                  transform: [{ scale: 1 - depth * 0.035 }, { translateY: depth * 10 }],
                  opacity: 1 - depth * 0.18,
                },
              ]}
            >
              {renderCard(item)}
            </View>
          );
        })}

        <Animated.View
          key={`top-${items.length}`}
          style={[
            styles.topCard,
            {
              transform: [{ translateX: position.x }, { translateY: position.y }, { rotate }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          {renderCard(top)}

          <Animated.View pointerEvents="none" style={[styles.stamp, styles.likeStamp, { opacity: likeOpacity }]}>
            <Ionicons name="heart" size={16} color={colors.sage} />
            <Text style={[styles.stampText, { color: colors.sage }]}>INTERESTED</Text>
          </Animated.View>
          <Animated.View pointerEvents="none" style={[styles.stamp, styles.passStamp, { opacity: passOpacity }]}>
            <Ionicons name="close" size={18} color={colors.danger} />
            <Text style={[styles.stampText, { color: colors.danger }]}>PASS</Text>
          </Animated.View>
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <View style={styles.actionSlot}>
          <Button label={passLabel} variant="ghost" icon="close" onPress={() => animateOut('left')} />
        </View>
        <View style={styles.actionSlot}>
          <Button label={likeLabel} icon="heart" onPress={() => animateOut('right')} />
        </View>
      </View>
      <Text style={styles.hint}>Swipe or use the buttons. Tap a card to see details.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  deck: { flex: 1, marginTop: spacing.sm },
  topCard: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  behindCard: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  emptyWrap: { flex: 1, justifyContent: 'center' },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  actionSlot: { flex: 1 },
  hint: {
    textAlign: 'center',
    fontSize: 11.5,
    color: colors.muted,
    marginTop: spacing.md,
  },
  stamp: {
    position: 'absolute',
    top: 26,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 2.5,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    transform: [{ rotate: '-12deg' }],
    backgroundColor: 'rgba(255,255,255,0.9)',
    ...shadow.soft,
  },
  likeStamp: { left: 22, borderColor: colors.sage },
  passStamp: { right: 22, borderColor: colors.danger, transform: [{ rotate: '12deg' }] },
  stampText: { fontSize: 13, fontWeight: '900', letterSpacing: 1 },
});
