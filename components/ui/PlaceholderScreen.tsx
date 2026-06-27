import { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { useTheme } from '@/theme';

/** Temporary scaffold screen used while a tab's real content is built in later phases. */
export function PlaceholderScreen({
  title,
  subtitle,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
}) {
  const theme = useTheme();
  return (
    <Screen padded>
      <Animated.View entering={FadeInDown.delay(60).springify().damping(18)}>
        <AppText variant="h1" style={{ marginTop: theme.spacing.lg }}>
          {title}
        </AppText>
      </Animated.View>

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View entering={FadeInDown.delay(140).springify().damping(16)}>
          <Card
            alt
            style={{ alignItems: 'center', paddingVertical: theme.spacing.xxxl, width: 260 }}
          >
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: theme.accent.from + '1A',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: theme.spacing.lg,
              }}
            >
              <Icon size={30} color={theme.accent.from} strokeWidth={2.2} />
            </View>
            <AppText variant="title" center>
              {title}
            </AppText>
            <AppText
              variant="caption"
              color="textMuted"
              center
              style={{ marginTop: theme.spacing.sm }}
            >
              {subtitle}
            </AppText>
          </Card>
        </Animated.View>
      </View>
    </Screen>
  );
}
