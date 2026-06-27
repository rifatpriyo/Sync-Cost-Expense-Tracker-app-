import React from 'react';
import { StyleProp, View, ViewProps, ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

export type CardProps = ViewProps & {
  /** Padding inside the card (theme spacing value). Default 20. */
  padding?: number;
  /** Corner radius (theme radius value). Default xl (24). */
  radius?: number;
  /** Soft shadow level; pass `false` to disable. Default 'md'. */
  elevation?: 'sm' | 'md' | 'lg' | 'xl' | false;
  /** Use the slightly tinted alt surface instead of pure card. */
  alt?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Rounded neumorphic surface used for nearly every block in the app. */
export function Card({
  padding,
  radius: r,
  elevation = 'md',
  alt,
  style,
  children,
  ...rest
}: CardProps) {
  const theme = useTheme();
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: alt ? theme.colors.cardAlt : theme.colors.card,
          borderRadius: r ?? theme.radius.xl,
          padding: padding ?? theme.spacing.xl,
        },
        elevation && theme.shadow(elevation),
        style,
      ]}
    >
      {children}
    </View>
  );
}
