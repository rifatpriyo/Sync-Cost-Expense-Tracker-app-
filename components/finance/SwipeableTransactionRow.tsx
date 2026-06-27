import * as Haptics from 'expo-haptics';
import { Pencil, Trash2 } from 'lucide-react-native';
import React, { useRef } from 'react';
import { Pressable, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import Reanimated, {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { TransactionRow } from '@/components/finance/TransactionRow';
import type { TransactionWithMeta } from '@/db';
import { useFinanceStore, useUIStore } from '@/store';
import { useTheme } from '@/theme';

const ACTION_W = 140;

/** The revealed Edit + Delete actions; separated so it can use animated hooks. */
function RightActions({
  drag,
  onEdit,
  onDelete,
}: {
  drag: SharedValue<number>;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const theme = useTheme();
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: drag.value + ACTION_W }],
  }));
  return (
    <Reanimated.View style={[{ width: ACTION_W, flexDirection: 'row' }, style]}>
      <Pressable
        onPress={onEdit}
        style={{
          flex: 1,
          backgroundColor: theme.colors.fillStrong,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radius.md,
          marginVertical: 4,
          marginRight: 6,
        }}
      >
        <Pencil size={20} color={theme.colors.text} />
      </Pressable>
      <Pressable
        onPress={onDelete}
        style={{
          flex: 1,
          backgroundColor: theme.signal.expense,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radius.md,
          marginVertical: 4,
        }}
      >
        <Trash2 size={20} color="#FFFFFF" />
      </Pressable>
    </Reanimated.View>
  );
}

export type SwipeableTransactionRowProps = {
  tx: TransactionWithMeta;
  currency: string;
  showAccount?: boolean;
};

/** TransactionRow with swipe-left to reveal Edit + Delete actions (spring + haptic). */
function SwipeableTransactionRowBase({ tx, currency, showAccount }: SwipeableTransactionRowProps) {
  const theme = useTheme();
  const ref = useRef<SwipeableMethods>(null);
  const deleteTransaction = useFinanceStore((s) => s.deleteTransaction);
  const openEdit = useUIStore((s) => s.openEdit);

  return (
    <ReanimatedSwipeable
      ref={ref}
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      containerStyle={{ borderRadius: theme.radius.md }}
      renderRightActions={(_progress, drag) => (
        <RightActions
          drag={drag}
          onEdit={() => {
            Haptics.selectionAsync().catch(() => {});
            ref.current?.close();
            openEdit(tx.id);
          }}
          onDelete={async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            ref.current?.close();
            await deleteTransaction(tx.id);
          }}
        />
      )}
    >
      <View style={{ backgroundColor: theme.colors.card }}>
        <TransactionRow tx={tx} currency={currency} onPress={(t) => openEdit(t.id)} showAccount={showAccount} />
      </View>
    </ReanimatedSwipeable>
  );
}

/** Memoized so each row only re-renders when its own data changes. */
export const SwipeableTransactionRow = React.memo(SwipeableTransactionRowBase);
