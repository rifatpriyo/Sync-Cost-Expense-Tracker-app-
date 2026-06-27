import React from 'react';
import { View, ViewStyle } from 'react-native';

import { getIcon } from '@/lib/icons';

export type CategoryIconProps = {
  name?: string | null;
  color: string;
  /** Diameter of the rounded tinted chip. Default 44. */
  size?: number;
  /** Icon glyph size. Defaults to ~52% of size. */
  iconSize?: number;
  style?: ViewStyle;
};

/** A category/wallet icon inside a soft rounded chip tinted with the category color. */
export function CategoryIcon({ name, color, size = 44, iconSize, style }: CategoryIconProps) {
  const Icon = getIcon(name);
  const glyph = iconSize ?? Math.round(size * 0.5);
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: color + '1F',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Icon size={glyph} color={color} strokeWidth={2.2} />
    </View>
  );
}
