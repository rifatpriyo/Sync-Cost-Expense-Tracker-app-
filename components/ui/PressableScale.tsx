import * as Haptics from 'expo-haptics';
import React from 'react';
import { GestureResponderEvent, Pressable, PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = PressableProps & {
  /** Scale to spring to while pressed. Default 0.94. */
  activeScale?: number;
  /** Fire a light haptic on press-in. Default true. */
  haptic?: boolean | Haptics.ImpactFeedbackStyle;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/** Pressable that springs down on press with optional haptic — the app's tactile baseline. */
export function PressableScale({
  activeScale = 0.94,
  haptic = true,
  onPressIn,
  onPressOut,
  style,
  children,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = (e: GestureResponderEvent) => {
    scale.value = withSpring(activeScale, { damping: 18, stiffness: 320, mass: 0.7 });
    if (haptic) {
      const style =
        typeof haptic === 'boolean' ? Haptics.ImpactFeedbackStyle.Light : haptic;
      Haptics.impactAsync(style).catch(() => {});
    }
    onPressIn?.(e);
  };

  const handlePressOut = (e: GestureResponderEvent) => {
    scale.value = withSpring(1, { damping: 14, stiffness: 260, mass: 0.7 });
    onPressOut?.(e);
  };

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[animatedStyle, style]}
    >
      {children as React.ReactNode}
    </AnimatedPressable>
  );
}
