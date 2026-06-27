import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

export type ScreenProps = {
  children: React.ReactNode;
  /** Which safe-area edges to inset. Default top only (bottom owned by tab bar). */
  edges?: Edge[];
  /** Override the background color (defaults to theme background). */
  background?: string;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Page container: applies the theme background + safe-area insets. */
export function Screen({
  children,
  edges = ['top'],
  background,
  padded,
  style,
}: ScreenProps) {
  const theme = useTheme();
  return (
    <SafeAreaView
      edges={edges}
      style={[
        { flex: 1, backgroundColor: background ?? theme.colors.background },
        padded && { paddingHorizontal: theme.spacing.xl },
        style,
      ]}
    >
      {children}
    </SafeAreaView>
  );
}
