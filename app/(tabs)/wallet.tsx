import { Wallet } from 'lucide-react-native';
import React from 'react';

import { PlaceholderScreen } from '@/components/ui/PlaceholderScreen';

export default function WalletScreen() {
  return (
    <PlaceholderScreen
      title="Wallet"
      subtitle="Your accounts & wallet cards arrive in Phase 8."
      icon={Wallet}
    />
  );
}
