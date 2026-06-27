import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { dayjs } from '@/lib/date';
import { useTheme } from '@/theme';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export type CalendarProps = {
  value: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  /** Latest selectable date (inclusive). Default today. */
  maxDate?: string;
};

/** Lightweight, dependency-free month calendar. */
export function Calendar({ value, onChange, maxDate }: CalendarProps) {
  const theme = useTheme();
  const selected = dayjs(value);
  const [cursor, setCursor] = useState(selected.startOf('month'));
  const max = maxDate ? dayjs(maxDate) : dayjs();

  const startWeekday = cursor.day(); // 0=Sun
  const daysInMonth = cursor.daysInMonth();
  const cells: (number | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: theme.spacing.sm }}>
        <Pressable onPress={() => setCursor(cursor.subtract(1, 'month'))} hitSlop={theme.hitSlop}>
          <ChevronLeft size={22} color={theme.colors.text} />
        </Pressable>
        <AppText variant="title">{cursor.format('MMMM YYYY')}</AppText>
        <Pressable onPress={() => setCursor(cursor.add(1, 'month'))} hitSlop={theme.hitSlop}>
          <ChevronRight size={22} color={theme.colors.text} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row' }}>
        {WEEKDAYS.map((w, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
            <AppText variant="tiny" color="textMuted">
              {w}
            </AppText>
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((day, idx) => {
          if (day == null) return <View key={idx} style={{ width: `${100 / 7}%`, height: 40 }} />;
          const date = cursor.date(day);
          const iso = date.format('YYYY-MM-DD');
          const isSelected = date.isSame(selected, 'day');
          const isToday = date.isSame(dayjs(), 'day');
          const disabled = date.isAfter(max, 'day');
          return (
            <Pressable
              key={idx}
              disabled={disabled}
              onPress={() => onChange(iso)}
              style={{ width: `${100 / 7}%`, height: 40, alignItems: 'center', justifyContent: 'center' }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isSelected ? theme.accent.from : 'transparent',
                }}
              >
                <AppText
                  variant="bodyMedium"
                  color={
                    isSelected
                      ? '#FFFFFF'
                      : disabled
                        ? theme.colors.textMuted
                        : isToday
                          ? theme.accent.from
                          : theme.colors.text
                  }
                  style={disabled ? { opacity: 0.4 } : undefined}
                >
                  {day}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
