import React from 'react';
import { StyleProp, StyleSheet, Text, TextProps, TextStyle } from 'react-native';

import { useTheme } from '@/theme';
import type { type as TypeScale } from '@/theme/tokens';

type Variant = keyof typeof TypeScale;
type ColorKey = keyof ReturnType<typeof useTheme>['colors'];

export type AppTextProps = TextProps & {
  variant?: Variant;
  /** A theme color key (e.g. 'textSecondary') or any raw color string. */
  color?: ColorKey | (string & {});
  center?: boolean;
  style?: StyleProp<TextStyle>;
};

/**
 * Single typography component. Resolves an Inter variant + theme color so screens
 * never hardcode fontFamily/fontSize/hex. Defaults to primary `text` color.
 */
export function AppText({
  variant = 'body',
  color = 'text',
  center,
  style,
  ...rest
}: AppTextProps) {
  const theme = useTheme();
  const resolvedColor =
    (theme.colors as Record<string, string>)[color as string] ?? (color as string);

  // If a caller overrides fontSize but not lineHeight, the variant's (small) lineHeight
  // would crush/clip the larger glyphs. Drop it so RN auto-computes a correct line height.
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  let variantStyle: TextStyle = theme.type[variant];
  if (flat?.fontSize != null && flat.lineHeight == null) {
    const { lineHeight: _omit, ...rest2 } = variantStyle;
    variantStyle = rest2;
  }

  return (
    <Text
      {...rest}
      style={[variantStyle, { color: resolvedColor }, center && { textAlign: 'center' }, style]}
    />
  );
}
