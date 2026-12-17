import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, font, radius, shadow, spacing } from '../../constants/theme';
import { AREAS, TERMS, type Area, type BathType, type Guests, type Noise, type Profile, type Sleep, type Term } from '../../types/database';
import { useStore } from '../../lib/store';
import { RENT_RANGES, rentRangeMaxForBudget } from '../../constants/rentRanges';
import { Button, Chip, Dropdown, FieldLabel, Screen } from '../../components/ui';

const INTERESTS = ['Quiet study', 'Coffee runs', 'Gym', 'Cooks a lot', 'Pet friendly', 'Gaming', 'Outdoors', 'Night owl'];
const GRAD_YEARS = ['2027', '2028', '2029', '2030'];

export default function SetupScreen() {
  const { user, profile, saveProfile } = useStore();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Profile>({
    name: profile?.name ?? user?.name ?? '',
    major: profile?.major ?? '',
    gradYear: profile?.gradYear ?? '2028',
    area: profile?.area ?? 'West Campus',
    term: profile?.term ?? 'Summer Session 2',
    budget: profile?.budget ?? 1000,
    bathType: profile?.bathType ?? 'Private bath',
    parking: profile?.parking ?? false,
    furnished: profile?.furnished ?? true,
    cleanliness: profile?.cleanliness ?? 3,
    sleep: profile?.sleep ?? 'Flexible',
    guests: profile?.guests ?? 'Sometimes',
    noise: profile?.noise ?? 'Balanced',
    interests: profile?.interests ?? ['Quiet study', 'Coffee runs'],
  });

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const toggleInterest = (interest: string) =>
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : prev.interests.length >= 4
          ? prev.interests
          : [...prev.interests, interest],
    }));

  const stepOneValid = form.name.trim().length > 1 && form.major.trim().length > 1;

  const finish = () => {
    saveProfile({ ...form, name: form.name.trim(), major: form.major.trim() });
    router.replace('/(tabs)');
  };

  return (
    <Screen edges={['top', 'bottom']} style={{ flex: 1 }}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => (step === 0 ? router.replace('/welcome') : setStep(0))}
          style={styles.back}
          hitSlop={12}
        >
          <Ionicons name="chevron-back" size={20} color={colors.ink} />
        </Pressable>
        <View style={styles.progress}>
          <View style={[styles.progressFill, { width: step === 0 ? '50%' : '100%' }]} />
        </View>
        <Text style={styles.stepText}>{step + 1}/2</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {step === 0 ? (
          <>
            <Text style={styles.kicker}>A LITTLE ABOUT YOU</Text>
            <Text style={styles.title}>Let’s make this feel like home.</Text>
            <Text style={styles.sub}>
              Your profile helps other students trust you. It takes about a minute, and you can change it any
              time.
            </Text>

            <View style={styles.fieldGroup}>
              <FieldLabel>Full name</FieldLabel>
              <TextInput
                value={form.name}
                onChangeText={(v) => set('name', v)}
                placeholder="Sarah Chen"
                placeholderTextColor={colors.muted}
                style={styles.input}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Major</FieldLabel>
              <TextInput
                value={form.major}
                onChangeText={(v) => set('major', v)}
                placeholder="Business, Computer Science, Design..."
                placeholderTextColor={colors.muted}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Graduation year</FieldLabel>
              <View style={styles.wrapRow}>
                {GRAD_YEARS.map((year) => (
                  <Chip key={year} label={year} selected={form.gradYear === year} onPress={() => set('gradYear', year)} />
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Little things you like (up to 4)</FieldLabel>
              <View style={styles.wrapRow}>
                {INTERESTS.map((interest) => (
                  <Chip
                    key={interest}
                    label={interest}
                    selected={form.interests.includes(interest)}
                    onPress={() => toggleInterest(interest)}
                  />
                ))}
              </View>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.kicker}>YOUR IDEAL PLACE</Text>
            <Text style={styles.title}>What are you looking for?</Text>
            <Text style={styles.sub}>
              Nook uses these to rank rooms and roommates. We show the reasoning, not just a price list.
            </Text>

            <View style={styles.fieldGroup}>
              <FieldLabel>Neighborhood</FieldLabel>
              <View style={styles.wrapRow}>
                {AREAS.map((area: Area) => (
                  <Chip key={area} label={area} selected={form.area === area} onPress={() => set('area', area)} />
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Term</FieldLabel>
              <View style={styles.wrapRow}>
                {TERMS.map((term: Term) => (
                  <Chip key={term} label={term} selected={form.term === term} onPress={() => set('term', term)} />
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Max rent per month</FieldLabel>
              <Dropdown
                title="Max rent per month"
                value={String(rentRangeMaxForBudget(form.budget))}
                options={RENT_RANGES.map((range) => ({ label: range.label, value: String(range.max) }))}
                onChange={(value) => set('budget', Number(value))}
              />
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Bathroom</FieldLabel>
              <View style={styles.wrapRow}>
                {(['Private bath', 'Shared bath'] as BathType[]).map((value) => (
                  <Chip key={value} label={value} selected={form.bathType === value} onPress={() => set('bathType', value)} />
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Must-haves</FieldLabel>
              <View style={styles.wrapRow}>
                <Chip
                  label="Parking spot"
                  icon="car-outline"
                  selected={form.parking}
                  onPress={() => set('parking', !form.parking)}
                />
                <Chip
                  label="Furnished"
                  icon="bed-outline"
                  selected={form.furnished}
                  onPress={() => set('furnished', !form.furnished)}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>How tidy is your space?</FieldLabel>
              <View style={styles.wrapRow}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <Chip
                    key={value}
                    label={value === 5 ? '5 · spotless' : String(value)}
                    selected={form.cleanliness === value}
                    onPress={() => set('cleanliness', value)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Sleep schedule</FieldLabel>
              <View style={styles.wrapRow}>
                {(['Early bird', 'Flexible', 'Night owl'] as Sleep[]).map((value) => (
                  <Chip key={value} label={value} selected={form.sleep === value} onPress={() => set('sleep', value)} />
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Guests at home</FieldLabel>
              <View style={styles.wrapRow}>
                {(['Rarely', 'Sometimes', 'Often'] as Guests[]).map((value) => (
                  <Chip key={value} label={value} selected={form.guests === value} onPress={() => set('guests', value)} />
                ))}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <FieldLabel>Noise level</FieldLabel>
              <View style={styles.wrapRow}>
                {(['Quiet', 'Balanced', 'Lively'] as Noise[]).map((value) => (
                  <Chip key={value} label={value} selected={form.noise === value} onPress={() => set('noise', value)} />
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={step === 0 ? 'Next' : 'Finish setup'}
          full
          disabled={step === 0 && !stepOneValid}
          onPress={() => (step === 0 ? setStep(1) : finish())}
        />
        <Text style={styles.footerNote}>You can edit these later in your profile.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  back: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progress: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  progressFill: { height: 6, borderRadius: 3, backgroundColor: colors.primary },
  stepText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  kicker: { fontSize: 11.5, letterSpacing: 1.4, fontWeight: '700', color: colors.muted, marginTop: spacing.md },
  title: { fontFamily: font.serif, fontSize: 31, lineHeight: 38, color: colors.ink, marginTop: spacing.sm, letterSpacing: -0.4 },
  sub: { fontSize: 14, lineHeight: 21, color: colors.muted, marginTop: spacing.md },
  fieldGroup: { marginTop: spacing.xl },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.ink,
    ...shadow.soft,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  footerNote: { fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: spacing.sm },
});
