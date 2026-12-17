import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors, spacing } from '../../constants/theme';
import { StoreProvider } from '../../lib/store';

/** iPhone 17 screen size in points. */
const PHONE_WIDTH = 402;
const PHONE_HEIGHT = 874;
const BEZEL = 10;
const FRAME_WIDTH = PHONE_WIDTH + BEZEL * 2;
const FRAME_HEIGHT = PHONE_HEIGHT + BEZEL * 2;

/** On laptop screens, show the web app inside an iPhone 17 frame like a prototype. */
function WebPhoneFrame({ children }: { children: React.ReactNode }) {
  const { width, height } = useWindowDimensions();
  const framed = Platform.OS === 'web' && width >= 600;

  if (!framed) return <>{children}</>;

  // Scale the whole phone, not the layout inside it, so text keeps its iPhone 17 width.
  const scale = Math.min(1, (height - 104) / FRAME_HEIGHT, (width - 96) / FRAME_WIDTH);

  return (
    <View style={styles.stage}>
      <View style={{ width: FRAME_WIDTH * scale, height: FRAME_HEIGHT * scale }}>
        <View
          style={[
            styles.phone,
            { width: FRAME_WIDTH, height: FRAME_HEIGHT, transform: [{ scale }], transformOrigin: 'top left' },
          ]}
        >
          <View style={styles.phoneScreen}>
            <View style={styles.statusBar}>
              <Text style={styles.statusTime}>9:41</Text>
              <View style={styles.island} />
              <View style={styles.statusIcons}>
                <Ionicons name="cellular" size={16} color={colors.ink} />
                <Ionicons name="wifi" size={17} color={colors.ink} />
                <Ionicons name="battery-full" size={21} color={colors.ink} />
              </View>
            </View>
            <View style={styles.appArea}>{children}</View>
            <View pointerEvents="none" style={styles.homeIndicator} />
          </View>
        </View>
      </View>
      <Text style={styles.caption}>Nook · interactive iPhone 17 preview</Text>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <WebPhoneFrame>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
            <Stack.Screen name="setup" />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="listing/[id]" />
            <Stack.Screen name="chat/[id]" />
            <Stack.Screen name="verify/[id]" />
            <Stack.Screen name="post" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          </Stack>
        </WebPhoneFrame>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    backgroundColor: '#EFE6DB',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  phone: {
    backgroundColor: '#2B211B',
    borderRadius: 72,
    borderWidth: BEZEL,
    borderColor: '#2B211B',
    overflow: 'hidden',
    boxShadow: '0 30px 60px rgba(60, 40, 25, 0.28), 0 8px 18px rgba(60, 40, 25, 0.16)',
  },
  phoneScreen: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: 62,
    overflow: 'hidden',
  },
  statusBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 4,
    backgroundColor: colors.bg,
  },
  statusTime: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: 0.2,
  },
  island: {
    width: 122,
    height: 35,
    borderRadius: 18,
    backgroundColor: '#1B1512',
  },
  statusIcons: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
  },
  appArea: { flex: 1 },
  homeIndicator: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(51, 39, 31, 0.28)',
  },
  caption: {
    fontSize: 12.5,
    letterSpacing: 0.4,
    color: colors.muted,
  },
});
