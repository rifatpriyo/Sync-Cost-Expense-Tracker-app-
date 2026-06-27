import { PieChart } from 'lucide-react-native';
import React from 'react';

import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function StatsScreen() {
  return (
    <PlaceholderScreen
      title="Statistics"
      subtitle="Curved spending chart & category donut come in Phase 6."
      icon={PieChart}
    />
  );
}
