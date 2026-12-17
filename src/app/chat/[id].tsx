import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, radius, spacing } from '../../../constants/theme';
import { shortTime } from '../../../lib/format';
import { useStore } from '../../../lib/store';
import { Avatar, EmptyState, Screen, Tag } from '../../../components/ui';

export default function ChatScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const conversationId = Array.isArray(params.id) ? params.id[0] : params.id;
  const { getConversation, sendMessage } = useStore();
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const insets = useSafeAreaInsets();
  const conversation = conversationId ? getConversation(conversationId) : undefined;

  if (!conversation) {
    return (
      <Screen edges={['top', 'bottom']}>
        <View style={styles.missingHeader}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.missingTitle}>Chat</Text>
          <View style={{ width: 38 }} />
        </View>
        <EmptyState
          icon="chatbubble-ellipses-outline"
          title="This chat is not open"
          body="Chats unlock after a match or an accepted offer. Find a room you like and say hello."
        />
      </Screen>
    );
  }

  const send = () => {
    if (!draft.trim()) return;
    sendMessage(conversation.id, draft);
    setDraft('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  return (
    <Screen edges={['top']} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12} accessibilityLabel="Go back">
            <Ionicons name="chevron-back" size={20} color={colors.ink} />
          </Pressable>
          <Avatar name={conversation.title} color={conversation.avatarColor} size={38} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>
              {conversation.title}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {conversation.subtitle}
            </Text>
          </View>
          <Tag label="Matched" tone="sage" />
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.messages}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.gateNote}>
            <Ionicons name="shield-checkmark" size={14} color={colors.sage} />
            <Text style={styles.gateText}>
              Chat is unlocked because both of you are interested. Keep personal details in the app until you
              are ready to sign.
            </Text>
          </View>

          {conversation.messages.length === 0 ? (
            <View style={styles.starter}>
              <Text style={styles.starterTitle}>Say hello</Text>
              <Text style={styles.starterBody}>
                Ask about the move-in date, the live photos, or the reletting fee. Kind and clear works best.
              </Text>
            </View>
          ) : (
            conversation.messages.map((message) => {
              const mine = message.from === 'me';
              return (
                <View key={message.id} style={[styles.messageRow, mine ? styles.rowMine : styles.rowTheirs]}>
                  <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
                    <Text style={[styles.bubbleText, mine ? styles.bubbleTextMine : styles.bubbleTextTheirs]}>
                      {message.text}
                    </Text>
                    <Text style={[styles.time, mine ? styles.timeMine : styles.timeTheirs]}>
                      {shortTime(message.at)}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a message..."
            placeholderTextColor={colors.muted}
            style={styles.input}
            multiline
            maxLength={800}
          />
          <Pressable
            onPress={send}
            disabled={!draft.trim()}
            style={({ pressed }) => [
              styles.sendBtn,
              !draft.trim() && { opacity: 0.4 },
              pressed && { transform: [{ scale: 0.94 }] },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Send message"
          >
            <Ionicons name="arrow-up" size={20} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.bg,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  missingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  missingTitle: { fontFamily: font.serif, fontSize: 20, color: colors.ink },
  name: { fontSize: 15, fontWeight: '700', color: colors.ink },
  subtitle: { fontSize: 11.5, color: colors.muted, marginTop: 1 },
  messages: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.sm, flexGrow: 1 },
  gateNote: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.sageSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  gateText: { flex: 1, fontSize: 11, lineHeight: 16, color: colors.sage, fontWeight: '600' },
  starter: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  starterTitle: { fontFamily: font.serif, fontSize: 24, color: colors.ink },
  starterBody: { fontSize: 13, lineHeight: 20, color: colors.muted, textAlign: 'center', marginTop: spacing.sm },
  messageRow: { flexDirection: 'row' },
  rowMine: { justifyContent: 'flex-end' },
  rowTheirs: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '82%', borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: 10 },
  bubbleMine: { backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  bubbleTheirs: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 6,
  },
  bubbleText: { fontSize: 14.5, lineHeight: 21 },
  bubbleTextMine: { color: colors.white },
  bubbleTextTheirs: { color: colors.ink },
  time: { fontSize: 9.5, marginTop: 4, alignSelf: 'flex-end' },
  timeMine: { color: 'rgba(255,255,255,0.72)' },
  timeTheirs: { color: colors.muted },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    flex: 1,
    maxHeight: 110,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 22,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.ink,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
