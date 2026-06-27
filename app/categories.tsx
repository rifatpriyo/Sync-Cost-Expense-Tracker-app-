import { Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CategoryEditorModal } from '@/components/finance';
import { AppText, Card, CategoryIcon, Screen, ScreenHeader } from '@/components/ui';
import type { Category } from '@/db';
import { useFinanceStore } from '@/store';
import { useTheme } from '@/theme';

export default function CategoriesScreen() {
  const theme = useTheme();
  const categories = useFinanceStore((s) => s.categories);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const open = (cat: Category | null) => {
    setEditing(cat);
    setEditorOpen(true);
  };

  const groups: { title: string; data: Category[] }[] = [
    { title: 'EXPENSE', data: categories.filter((c) => c.kind === 'expense') },
    { title: 'INCOME', data: categories.filter((c) => c.kind === 'income') },
  ];

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        title="Categories"
        subtitle={`${categories.length} total`}
        right={
          <Pressable
            onPress={() => open(null)}
            hitSlop={theme.hitSlop}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: theme.accent.from,
              alignItems: 'center',
              justifyContent: 'center',
              ...theme.shadow('sm'),
            }}
          >
            <Plus size={22} color="#FFFFFF" strokeWidth={2.6} />
          </Pressable>
        }
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, paddingBottom: 60 }}>
        {groups.map((group, gi) => (
          <Animated.View key={group.title} entering={FadeInDown.delay(gi * 80).springify().damping(18)}>
            <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.lg, marginBottom: theme.spacing.sm }}>
              {group.title}
            </AppText>
            <Card padding={theme.spacing.md}>
              {group.data.map((cat, i) => (
                <Pressable key={cat.id} onPress={() => open(cat)}>
                  {i > 0 && <View style={{ height: 1, backgroundColor: theme.colors.separator, marginLeft: 56 }} />}
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: theme.spacing.sm }}>
                    <CategoryIcon name={cat.icon} color={cat.color} size={44} />
                    <AppText variant="bodyMedium" style={{ flex: 1, marginLeft: theme.spacing.md }}>
                      {cat.name}
                    </AppText>
                    <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: cat.color }} />
                  </View>
                </Pressable>
              ))}
            </Card>
          </Animated.View>
        ))}
      </ScrollView>

      <CategoryEditorModal visible={editorOpen} category={editing} onClose={() => setEditorOpen(false)} />
    </Screen>
  );
}
