import * as Haptics from 'expo-haptics';
import { Delete } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/theme';

/** Apply a keypad key to the current amount string (pure, testable). */
export function applyKey(current: string, key: string): string {
  if (key === 'back') return current.length <= 1 ? '0' : current.slice(0, -1);
  if (key === '.') {
    if (current.includes('.')) return current;
    return current + '.';
  }
  // digit
  if (current === '0') return key;
  // limit to 2 decimal places
  const dot = current.indexOf('.');
  if (dot >= 0 && current.length - dot > 2) return current;
  if (current.replace('.', '').length >= 10) return current;
  return current + key;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];

export function AmountKeypad({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const theme = useTheme();

  const press = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onChange(applyKey(value, key));
  };

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {KEYS.map((key) => (
        <Pressable
          key={key}
          onPress={() => press(key)}
          android_ripple={{ color: theme.colors.fill, borderless: true, radius: 40 }}
          style={({ pressed }) => ({
            width: '33.333%',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 14,
            opacity: pressed ? 0.6 : 1,
          })}
        >
          {key === 'back' ? (
            <Delete size={24} color={theme.colors.textSecondary} />
          ) : (
            <AppText style={{ fontSize: 26, fontFamily: theme.fonts.semibold }}>{key}</AppText>
          )}
        </Pressable>
      ))}
    </View>
  );
}
