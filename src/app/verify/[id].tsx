import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, font, radius, spacing } from '../../../constants/theme';
import { shortTime } from '../../../lib/format';
import { useStore } from '../../../lib/store';
import { Button, Chip, EmptyState, Header, Screen } from '../../../components/ui';

const ROOMS = ['Bedroom', 'Bathroom', 'Kitchen', 'Living room', 'Balcony'];

interface Shot {
  uri: string;
  room: string;
  at: string;
}

export default function VerifyScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const listingId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { getListing, addVerification } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [room, setRoom] = useState('Bedroom');
  const [shots, setShots] = useState<Shot[]>([]);
  const [clock, setClock] = useState(new Date());
  const [busy, setBusy] = useState(false);

  const listing = listingId ? getListing(listingId) : undefined;

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!listing) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Header title="Verify room" onBack={() => router.back()} />
        <EmptyState icon="home-outline" title="Listing not found" body="Go back and pick your room again." />
      </Screen>
    );
  }

  if (!permission) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Header title="Verify room" onBack={() => router.back()} />
        <View style={styles.centered}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.centerText}>Checking camera access...</Text>
        </View>
      </Screen>
    );
  }

  if (!permission.granted) {
    return (
      <Screen edges={['top', 'bottom']}>
        <Header title="Verify room" onBack={() => router.back()} />
        <View style={styles.centered}>
          <View style={styles.permissionIcon}>
            <Ionicons name="camera" size={26} color={colors.primary} />
          </View>
          <Text style={styles.permissionTitle}>Nook needs your camera</Text>
          <Text style={styles.centerText}>
            Live photos prove the room is real and current. Photos stay in the app and carry a time stamp.
          </Text>
          <Button label="Allow camera" icon="camera" onPress={requestPermission} style={{ marginTop: spacing.xl }} />
        </View>
      </Screen>
    );
  }

  const capture = async () => {
    if (!cameraRef.current || busy) return;
    setBusy(true);
    try {
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      if (picture?.uri) {
        setShots((prev) => [...prev, { uri: picture.uri, room, at: new Date().toISOString() }]);
      }
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    shots.forEach((shot) => addVerification(listing.id, shot.room, shot.uri));
    router.back();
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <Header title="Verify your room" onBack={() => router.back()} />

      <View style={styles.body}>
        <View style={styles.cameraWrap}>
          <CameraView ref={cameraRef} style={styles.camera} facing="back" />
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE · {clock.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' })}</Text>
          </View>
          <View style={styles.roomBadge}>
            <Ionicons name="home" size={11} color={colors.white} />
            <Text style={styles.roomBadgeText}>{room}</Text>
          </View>
          <Text style={styles.overlayHint}>Include the window and the floor. Keep the light on.</Text>
        </View>

        <Text style={styles.label}>Which room is this?</Text>
        <View style={styles.roomRow}>
          {ROOMS.map((option) => (
            <Chip
              key={option}
              small
              label={option}
              selected={room === option}
              onPress={() => setRoom(option)}
            />
          ))}
        </View>

        <View style={styles.captureRow}>
          <Pressable
            onPress={capture}
            disabled={busy}
            style={({ pressed }) => [styles.shutter, busy && { opacity: 0.6 }, pressed && { transform: [{ scale: 0.95 }] }]}
            accessibilityRole="button"
            accessibilityLabel="Take verification photo"
          >
            <View style={styles.shutterInner} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.shotCount}>
              {shots.length} photo{shots.length === 1 ? '' : 's'} ready
            </Text>
            <Text style={styles.shotHint}>Take one photo per room. Each one gets a capture time.</Text>
          </View>
          {shots.length > 0 ? (
            <Button label="Save" disabled={shots.length === 0} onPress={save} />
          ) : null}
        </View>

        {shots.length > 0 ? (
          <View style={styles.shotsRow}>
            {shots.map((shot, index) => (
              <View key={`${shot.uri}-${index}`} style={styles.shot}>
                <Image source={{ uri: shot.uri }} style={styles.shotImage} />
                <Text style={styles.shotRoom} numberOfLines={1}>
                  {shot.room}
                </Text>
                <Text style={styles.shotTime}>{shortTime(shot.at)}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  cameraWrap: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.ink,
    minHeight: 280,
  },
  camera: { flex: 1 },
  liveBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(38, 26, 18, 0.66)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#E86A5A' },
  liveText: { color: colors.white, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  roomBadge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(182, 90, 56, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  roomBadgeText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  overlayHint: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11.5,
    textAlign: 'center',
  },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', color: colors.muted, marginTop: spacing.lg },
  roomRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  captureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, marginTop: spacing.lg },
  shutter: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.primary },
  shotCount: { fontSize: 13.5, fontWeight: '700', color: colors.ink },
  shotHint: { fontSize: 11, color: colors.muted, marginTop: 3, lineHeight: 16 },
  shotsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  shot: { width: 76 },
  shotImage: { width: 76, height: 76, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  shotRoom: { fontSize: 10.5, fontWeight: '700', color: colors.ink, marginTop: 4 },
  shotTime: { fontSize: 10, color: colors.muted },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  permissionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  permissionTitle: { fontFamily: font.serif, fontSize: 22, color: colors.ink },
  centerText: { fontSize: 13, lineHeight: 20, color: colors.muted, textAlign: 'center', marginTop: spacing.sm },
});
