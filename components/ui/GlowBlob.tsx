import { MotiView } from 'moti';
import React from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

let counter = 0;

export type GlowBlobProps = {
  size: number;
  /** Core glow color. Default brand orange. */
  color?: string;
  /** Core opacity at the center (0-1). Default 0.55. */
  intensity?: number;
  /** Gently pulse scale/opacity. Default true. */
  pulse?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Soft radial orange/red glow (matching the reference card glow).
 * Uses an SVG radial gradient — cheap and smooth; falls back gracefully since
 * it's purely decorative and pointer-transparent.
 */
export function GlowBlob({
  size,
  color = '#FF5E00',
  intensity = 0.55,
  pulse = true,
  style,
}: GlowBlobProps) {
  const id = React.useMemo(() => `glow-${counter++}`, []);
  const reduceMotion = useReducedMotion();
  const animate = pulse && !reduceMotion;

  // Defer the (purely decorative) SVG gradient until after the first paint so it
  // never costs frames on screen mount.
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    const h = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(h);
  }, []);

  return (
    <MotiView
      pointerEvents="none"
      from={animate ? { opacity: 0.7, scale: 0.92 } : undefined}
      animate={animate ? { opacity: 1, scale: 1.06 } : undefined}
      transition={
        animate
          ? { type: 'timing', duration: 3200, loop: true, repeatReverse: true }
          : undefined
      }
      style={[{ width: size, height: size }, style]}
    >
      {ready && (
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={color} stopOpacity={intensity} />
            <Stop offset="55%" stopColor={color} stopOpacity={intensity * 0.45} />
            <Stop offset="100%" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={size} height={size} fill={`url(#${id})`} />
      </Svg>
      )}
    </MotiView>
  );
}
