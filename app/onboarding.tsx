import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { ArrowRight } from 'lucide-react-native';
import React, { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, TextInput, TouchableWithoutFeedback, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { GlowBlob } from '@/components/ui/GlowBlob';
import { PressableScale } from '@/components/ui/PressableScale';
import { useSettingsStore } from '@/store';
import { accent, cardDark, radius, spacing } from '@/theme';

/** Decorative Mastercard-style dark card used as the onboarding hero. */
function HeroCard() {
  return (
    <Animated.View
      entering={FadeInUp.delay(120).springify().damping(16).mass(0.9)}
      style={{
        width: 250,
        height: 158,
        borderRadius: radius.xl,
        overflow: 'hidden',
        transform: [{ rotate: '-8deg' }],
      }}
    >
      <LinearGradient
        colors={[cardDark.from, cardDark.to]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1, padding: spacing.xl, justifyContent: 'space-between' }}
      >
        {/* corner glow */}
        <View style={{ position: 'absolute', top: -50, right: -50 }}>
          <GlowBlob size={150} pulse={false} intensity={0.7} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText variant="label" color="#FFFFFF">
            My Wallet
          </AppText>
          {/* mastercard mark */}
          <View style={{ flexDirection: 'row' }}>
            <View
              style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: accent.from }}
            />
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: accent.to,
                marginLeft: -10,
                opacity: 0.85,
              }}
            />
          </View>
        </View>
        <AppText variant="h3" color="#FFFFFF" style={{ letterSpacing: 3 }}>
          ••••  ••••  ••••  402
        </AppText>
      </LinearGradient>
    </Animated.View>
  );
}

export default function OnboardingScreen() {
  const [name, setName] = useState('');
  const setNameSetting = useSettingsStore((s) => s.setName);
  const setOnboardingDone = useSettingsStore((s) => s.setOnboardingDone);

  const start = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const trimmed = name.trim();
    if (trimmed) await setNameSetting(trimmed);
    await setOnboardingDone(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0C' }}>
      {/* ambient background glows */}
      <View style={{ position: 'absolute', top: -120, left: -100 }}>
        <GlowBlob size={420} intensity={0.4} />
      </View>
      <View style={{ position: 'absolute', bottom: 40, right: -140 }}>
        <GlowBlob size={400} intensity={0.3} color={accent.to} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView style={{ flex: 1, paddingHorizontal: spacing.xxl }} edges={['top', 'bottom']}>
        {/* Tap anywhere outside the input to dismiss the keyboard. */}
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          {/* Hero */}
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <HeroCard />
          </View>
        </TouchableWithoutFeedback>

        {/* Copy + CTA */}
        <Animated.View entering={FadeInDown.delay(260).springify().damping(18)}>
          <AppText variant="caption" color={accent.from} style={{ letterSpacing: 2, marginBottom: spacing.sm }}>
            SYNC COST
          </AppText>
          <AppText variant="display" color="#FFFFFF">
            Track every{'\n'}taka with ease.
          </AppText>
          <AppText variant="body" color="#9A9AA0" style={{ marginTop: spacing.md }}>
            A beautiful, offline-first expense tracker. Manage your spending on the go — your data
            stays on your device.
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(360).springify().damping(18)}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="What should we call you? (optional)"
            placeholderTextColor="#6E6E76"
            returnKeyType="done"
            onSubmitEditing={start}
            style={{
              marginTop: spacing.xxl,
              backgroundColor: 'rgba(255,255,255,0.06)',
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.1)',
              paddingHorizontal: spacing.lg,
              paddingVertical: spacing.lg,
              color: '#FFFFFF',
              fontFamily: 'Inter_500Medium',
              fontSize: 15,
            }}
          />
        </Animated.View>

        <Animated.View entering={FadeIn.delay(460)} style={{ marginTop: spacing.xl, marginBottom: spacing.md }}>
          <PressableScale onPress={start} activeScale={0.96} haptic={false}>
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: radius.pill,
                height: 58,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppText variant="title" color="#0A0A0C">
                Get Started
              </AppText>
              <ArrowRight size={20} color="#0A0A0C" strokeWidth={2.6} style={{ marginLeft: 8 }} />
            </View>
          </PressableScale>
        </Animated.View>
      </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
