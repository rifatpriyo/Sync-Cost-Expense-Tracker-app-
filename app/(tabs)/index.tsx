import { Home } from 'lucide-react-native';
import React from 'react';

import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function HomeScreen() {
  return (
    <PlaceholderScreen
      title="Home"
      subtitle="Balance card, summary & recent transactions land here in Phase 4."
      icon={Home}
    />
  );
}
