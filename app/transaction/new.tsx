import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Card, Screen } from '@/components/ui';
import { useTheme } from '@/theme';

/** Placeholder for the add/edit transaction flow — replaced by a bottom sheet in Phase 5. */
export default function NewTransactionScreen() {
  const theme = useTheme();
  return (
    <Screen padded edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText variant="h2">Add Transaction</AppText>
        <Pressable
          onPress={() => router.back()}
          hitSlop={theme.hitSlop}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: theme.colors.fill,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={20} color={theme.colors.text} />
        </Pressable>
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Card alt style={{ alignItems: 'center', paddingVertical: theme.spacing.huge }}>
          <AppText variant="title" center>
            Coming in Phase 5
          </AppText>
          <AppText variant="caption" color="textMuted" center style={{ marginTop: 8 }}>
            Amount keypad, category picker, account & date.
          </AppText>
        </Card>
      </View>
    </Screen>
  );
}
