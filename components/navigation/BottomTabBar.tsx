import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Home, LucideIcon, PieChart, Plus, User, Wallet } from 'lucide-react-native';
import React, { useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Reanimated, {
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { MaterialTopTabBarProps } from 'expo-router/js-top-tabs';

import { PressableScale } from '@/components/ui/PressableScale';
import { useUIStore } from '@/store';
import { useTheme } from '@/theme';

/** Icon for each tab route name. */
const ICONS: Record<string, LucideIcon> = {
  index: Home,
  wallet: Wallet,
  stats: PieChart,
  profile: User,
};

const FAB_SIZE = 60;

export type BottomTabBarProps = MaterialTopTabBarProps;

/**
 * Frosted bottom navigation. Renders 4 swipeable tabs split around a floating
 * dark + button. Icon scale/opacity and the blob indicator are driven by the
 * live pager `position` so they track finger-swipes 1:1. The + opens the global
 * add sheet and rotates 45° into an × while it's open.
 */
export function BottomTabBar({ state, navigation, position }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);

  const sheetOpen = useUIStore((s) => s.sheetOpen);
  const openAdd = useUIStore((s) => s.openAdd);
  const closeSheet = useUIStore((s) => s.closeSheet);

  // Rotate the + into an × (45°) while the add sheet is open.
  const fabRotation = useDerivedValue(() =>
    withSpring(sheetOpen ? 45 : 0, { damping: 14, stiffness: 200 }),
  );
  const fabIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${fabRotation.value}deg` }],
  }));

  const routes = state.routes;
  const tabCount = routes.length; // 4
  // Lay tabs into a 5-slot grid (the middle slot is reserved for the +).
  const SLOTS = 5;
  const slotForTab = (i: number) => (i < tabCount / 2 ? i : i + 1);
  const slotWidth = barWidth / SLOTS;
  const slotCenter = (slot: number) => (slot + 0.5) * slotWidth;

  const inputRange = routes.map((_: unknown, i: number) => i);

  // Morphing blob indicator translateX, tracking the live pager position.
  const BLOB = 46;
  const indicatorTranslate =
    barWidth > 0
      ? position.interpolate({
          inputRange,
          outputRange: routes.map((_: unknown, i: number) => slotCenter(slotForTab(i)) - BLOB / 2),
        })
      : undefined;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}
      onLayout={(e) => setBarWidth(e.nativeEvent.layout.width - theme.spacing.xl * 2)}
    >
      <View style={[styles.barShadow, theme.shadow('lg'), { marginHorizontal: theme.spacing.xl }]}>
        <BlurView
          intensity={theme.dark ? 40 : 60}
          tint={theme.dark ? 'dark' : 'light'}
          style={[
            styles.bar,
            {
              borderRadius: theme.radius.xxl,
              backgroundColor: theme.dark
                ? 'rgba(26,26,29,0.72)'
                : 'rgba(255,255,255,0.72)',
              borderColor: theme.colors.border,
            },
          ]}
        >
          {/* Blob indicator behind the active icon */}
          {indicatorTranslate && (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.blob,
                {
                  width: BLOB,
                  height: BLOB,
                  borderRadius: BLOB / 2,
                  backgroundColor: theme.accent.from + '22',
                  transform: [{ translateX: indicatorTranslate }],
                },
              ]}
            />
          )}

          {routes.map((route: { key: string; name: string }, index: number) => {
            const Icon = ICONS[route.name] ?? Home;
            const isFocused = state.index === index;

            const scale = position.interpolate({
              inputRange: [index - 1, index, index + 1],
              outputRange: [1, 1.16, 1],
              extrapolate: 'clamp',
            });
            const activeOpacity = position.interpolate({
              inputRange: [index - 1, index, index + 1],
              outputRange: [0, 1, 0],
              extrapolate: 'clamp',
            });

            const onPress = () => {
              Haptics.selectionAsync().catch(() => {});
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={[styles.tab, { left: slotForTab(index) * slotWidth, width: slotWidth }]}
                hitSlop={8}
              >
                <Animated.View style={{ transform: [{ scale }] }}>
                  {/* inactive icon (muted) */}
                  <Icon size={24} color={theme.colors.textMuted} strokeWidth={2} />
                  {/* active icon (accent) cross-fades in */}
                  <Animated.View style={[StyleSheet.absoluteFill, { opacity: activeOpacity }]}>
                    <Icon size={24} color={theme.accent.from} strokeWidth={2.4} />
                  </Animated.View>
                </Animated.View>
              </Pressable>
            );
          })}
        </BlurView>
      </View>

      {/* Floating + button, raised above the bar */}
      <PressableScale
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          if (sheetOpen) closeSheet();
          else openAdd();
        }}
        activeScale={0.9}
        haptic={false}
        style={[styles.fabWrap, { bottom: Math.max(insets.bottom, 10) + 26 }]}
      >
        <View style={[styles.fabShadow, theme.shadow('xl')]}>
          <LinearGradient
            colors={[theme.accent.from, theme.accent.to]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}
          >
            <Reanimated.View style={fabIconStyle}>
              <Plus size={28} color="#FFFFFF" strokeWidth={2.6} />
            </Reanimated.View>
          </LinearGradient>
        </View>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 6,
  },
  barShadow: {
    borderRadius: 28,
  },
  bar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  blob: {
    position: 'absolute',
    top: 9,
  },
  tab: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabWrap: {
    position: 'absolute',
    alignSelf: 'center',
  },
  fabShadow: {
    borderRadius: FAB_SIZE / 2,
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
