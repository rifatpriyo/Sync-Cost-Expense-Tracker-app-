import React, { useEffect } from 'react';
import { Platform, StyleProp, TextInput, TextStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { symbolFor } from '@/lib/currency';

Animated.addWhitelistedNativeProps({ text: true });
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

export type AnimatedNumberProps = {
  value: number;
  currency?: string;
  decimals?: boolean;
  /** Hide digits behind dots (privacy / masked balance). */
  masked?: boolean;
  duration?: number;
  style?: StyleProp<TextStyle>;
};

/**
 * Count-up number that animates on the UI thread. Formatting runs in a worklet
 * (grouped thousands + currency symbol) so there's no JS-thread per-frame work.
 */
export function AnimatedNumber({
  value,
  currency = 'BDT',
  decimals = true,
  masked = false,
  duration = 750,
  style,
}: AnimatedNumberProps) {
  const sv = useSharedValue(value);
  const symbol = currency ? symbolFor(currency) : '';

  useEffect(() => {
    sv.value = withTiming(value, { duration, easing: Easing.out(Easing.cubic) });
  }, [value, duration, sv]);

  const text = useDerivedValue(() => {
    'worklet';
    if (masked) return `${symbol}••••••`;
    const v = sv.value;
    const neg = v < 0;
    const n = Math.abs(v);
    const str = decimals ? n.toFixed(2) : String(Math.round(n));
    const dot = str.indexOf('.');
    const ip = dot >= 0 ? str.slice(0, dot) : str;
    const dp = dot >= 0 ? str.slice(dot + 1) : '';
    let out = '';
    let c = 0;
    for (let i = ip.length - 1; i >= 0; i--) {
      out = ip[i] + out;
      c++;
      if (c % 3 === 0 && i > 0) out = ',' + out;
    }
    return `${neg ? '-' : ''}${symbol}${out}${dp ? '.' + dp : ''}`;
  });

  const animatedProps = useAnimatedProps(() => {
    return { text: text.value, defaultValue: text.value } as any;
  });

  return (
    <AnimatedTextInput
      editable={false}
      underlineColorAndroid="transparent"
      animatedProps={animatedProps}
      // controlled-by-animatedProps; keep RN from managing value
      value={undefined}
      style={[
        // tabular-nums keeps every digit the same width so the count-up never
        // jitters or overlaps; single TextInput layer => no ghosting.
        { padding: 0, margin: 0, fontVariant: ['tabular-nums'] },
        Platform.OS === 'android' ? { includeFontPadding: false } : null,
        style,
      ]}
      pointerEvents="none"
    />
  );
}
