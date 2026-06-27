import { router } from 'expo-router';
// SDK 56: import the material-top-tabs navigator from expo-router's own entry,
// NOT from @react-navigation/* (which is no longer allowed in app code).
import { TopTabs } from 'expo-router/js-top-tabs';
import React from 'react';

import { BottomTabBar } from '@/components/navigation/BottomTabBar';

export default function TabsLayout() {
  return (
    <TopTabs
      // Render the bar at the bottom and swap in our fully custom frosted bar.
      tabBarPosition="bottom"
      tabBar={(props: any) => (
        <BottomTabBar {...props} onAddPress={() => router.push('/transaction/new')} />
      )}
      screenOptions={{
        swipeEnabled: true,
        animationEnabled: true,
        lazy: false,
      }}
    >
      <TopTabs.Screen name="index" options={{ title: 'Home' }} />
      <TopTabs.Screen name="wallet" options={{ title: 'Wallet' }} />
      <TopTabs.Screen name="stats" options={{ title: 'Stats' }} />
      <TopTabs.Screen name="profile" options={{ title: 'Profile' }} />
    </TopTabs>
  );
}
