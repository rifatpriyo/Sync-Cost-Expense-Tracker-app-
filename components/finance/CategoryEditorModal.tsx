import * as Haptics from 'expo-haptics';
import { Check, Trash2, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { GradientButton } from '@/components/ui/GradientButton';
import { SegmentedToggle } from '@/components/ui/SegmentedToggle';
import type { Category, TxType } from '@/db';
import { ICON_NAMES } from '@/lib/icons';
import { SWATCHES } from '@/lib/palette';
import { useFinanceStore } from '@/store';
import { useTheme } from '@/theme';

export function CategoryEditorModal({
  visible,
  category,
  onClose,
}: {
  visible: boolean;
  category: Category | null;
  onClose: () => void;
}) {
  const theme = useTheme();
  const addCategory = useFinanceStore((s) => s.addCategory);
  const updateCategory = useFinanceStore((s) => s.updateCategory);
  const deleteCategory = useFinanceStore((s) => s.deleteCategory);

  const [name, setName] = useState('');
  const [kind, setKind] = useState<TxType>('expense');
  const [color, setColor] = useState(SWATCHES[0]);
  const [icon, setIcon] = useState('Shapes');

  useEffect(() => {
    if (!visible) return;
    if (category) {
      setName(category.name);
      setKind(category.kind);
      setColor(category.color);
      setIcon(category.icon);
    } else {
      setName('');
      setKind('expense');
      setColor(SWATCHES[0]);
      setIcon('Shapes');
    }
  }, [visible, category]);

  const onSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const payload = { name: trimmed, kind, color, icon };
    if (category) await updateCategory(category.id, payload);
    else await addCategory(payload);
    onClose();
  };

  const onDelete = () => {
    if (!category) return;
    Alert.alert('Delete category', 'Transactions in this category will also be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteCategory(category.id);
          onClose();
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radius.xxl,
            borderTopRightRadius: theme.radius.xxl,
            paddingTop: theme.spacing.xl,
            paddingBottom: theme.spacing.huge,
            maxHeight: '88%',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: theme.spacing.xl }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <CategoryIcon name={icon} color={color} size={40} />
              <AppText variant="h3" style={{ marginLeft: theme.spacing.md }}>
                {category ? 'Edit Category' : 'New Category'}
              </AppText>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={theme.hitSlop}
              style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.colors.fill, alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} color={theme.colors.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: theme.spacing.xl, paddingTop: theme.spacing.lg }}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Category name"
              placeholderTextColor={theme.colors.textMuted}
              style={{
                backgroundColor: theme.colors.fill,
                borderRadius: theme.radius.md,
                paddingHorizontal: theme.spacing.lg,
                paddingVertical: theme.spacing.md,
                color: theme.colors.text,
                fontFamily: theme.fonts.medium,
                fontSize: 16,
              }}
            />

            <View style={{ marginTop: theme.spacing.lg }}>
              <SegmentedToggle<TxType>
                options={[
                  { label: 'Expense', value: 'expense' },
                  { label: 'Income', value: 'income' },
                ]}
                value={kind}
                onChange={setKind}
              />
            </View>

            <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.sm }}>
              Color
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
              {SWATCHES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setColor(c)}
                  style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}
                >
                  {color === c && <Check size={16} color="#FFFFFF" strokeWidth={3} />}
                </Pressable>
              ))}
            </View>

            <AppText variant="label" color="textMuted" style={{ marginTop: theme.spacing.xl, marginBottom: theme.spacing.sm }}>
              Icon
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
              {ICON_NAMES.map((ic) => (
                <Pressable
                  key={ic}
                  onPress={() => setIcon(ic)}
                  style={{
                    borderRadius: 16,
                    borderWidth: 2,
                    borderColor: icon === ic ? color : 'transparent',
                    padding: 2,
                  }}
                >
                  <CategoryIcon name={ic} color={color} size={42} />
                </Pressable>
              ))}
            </View>

            <View style={{ marginTop: theme.spacing.xxl, gap: theme.spacing.md }}>
              <GradientButton label={category ? 'Save Category' : 'Add Category'} onPress={onSave} disabled={!name.trim()} />
              {category && <GradientButton label="Delete Category" variant="danger" icon={Trash2} onPress={onDelete} />}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
