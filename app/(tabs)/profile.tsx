import { User } from 'lucide-react-native';
import React from 'react';

import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function ProfileScreen() {
  return (
    <PlaceholderScreen
      title="Profile"
      subtitle="Name, currency, theme & CSV export settle in Phase 9."
      icon={User}
    />
  );
}
