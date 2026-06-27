import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/theme';

export type SegmentedOption<T extends string> = { label: string; value: T };

export type SegmentedToggleProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Use the accent gradient color for the active pill instead of dark. */
  accentActive?: boolean;
  style?: ViewStyle;
};

/** Pill toggle with a spring-sliding active indicator (Week/Month/Year, income/expense). */
export function SegmentedToggle<T extends string>({
  options,
  value,
  onChange,
  accentActive,
  style,
}: SegmentedToggleProps<T>) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const count = options.length;
  const segWidth = width > 0 ? width / count : 0;
  const activeIndex = Math.max(0, options.findIndex((o) => o.value === value));

  const target = useDerivedValue(() => withSpring(activeIndex * segWidth, theme.motion.spring), [
    activeIndex,
    segWidth,
  ]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: target.value }],
  }));

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width - 8);

  return (
    <View
      onLayout={onLayout}
      style={[
        {
          flexDirection: 'row',
          backgroundColor: theme.colors.pillTrack,
          borderRadius: theme.radius.pill,
          padding: 4,
        },
        style,
      ]}
    >
      {segWidth > 0 && (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: 4,
              left: 4,
              bottom: 4,
              width: segWidth,
              borderRadius: theme.radius.pill,
              backgroundColor: accentActive ? theme.accent.from : theme.colors.pillActive,
            },
            indicatorStyle,
          ]}
        />
      )}
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => {
              if (!active) {
                Haptics.selectionAsync().catch(() => {});
                onChange(opt.value);
              }
            }}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9 }}
          >
            <AppText
              variant="label"
              color={
                active
                  ? accentActive
                    ? '#FFFFFF'
                    : theme.colors.pillActiveText
                  : theme.colors.pillInactiveText
              }
            >
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
