# Sync Cost

A polished, offline-first personal **expense tracker** for Android, built with React Native + Expo. Soft neumorphic UI, fluid animations, and a fully local SQLite database (structured so cloud sync can be layered on later).

## Tech stack

- **Expo SDK 56** (managed) + **TypeScript**
- **Expo Router** (file-based) with a custom, swipeable bottom tab bar
- **expo-sqlite** for the offline-first data layer
- **Zustand** for state
- **react-native-reanimated 4** + **react-native-gesture-handler** + **moti** for animation
- **react-native-gifted-charts** (+ **react-native-svg**) for the curved line chart & donut
- **@gorhom/bottom-sheet**, **react-native-pager-view**, **expo-blur**, **expo-linear-gradient**, **@shopify/react-native-skia**
- **lucide-react-native** icons, **Inter** fonts, **dayjs**, **expo-haptics**

## Project structure

```
app/                 # Expo Router screens
  (tabs)/            # home (index), wallet, stats, profile  — swipeable
  transaction/       # add/edit transaction (modal)
components/          # ui/ primitives, navigation/ (BottomTabBar), feature components
db/                  # schema, migrations, repositories  (Phase 2)
store/               # zustand stores
theme/               # colors, tokens, ThemeProvider (light/dark)
lib/                 # currency, csv, date helpers
assets/
```

## Getting started

```bash
npm install
npx expo start        # then press 'a' for Android, or scan with Expo Go
```

> Requires the Expo SDK 56 native runtime (uses the New Architecture + Reanimated 4).
> Use a dev build or a matching Expo Go. Verify on Android throughout.

## Android build (APK)

A `preview` EAS profile is provided (see Phase: Running & building):

```bash
eas build -p android --profile preview
```

## Design language

Off-white (`#F4F4F6`) light screens with rounded white cards and soft shadows,
anchored by a near-black Mastercard-style **balance card** with an orange → red
(`#FF8A00` → `#FF3D00`) glow. Dark pill toggles, a frosted bottom nav with a
floating **+** button, and a draggable curved chart. Light & dark themes via a
centralized token system; default light. Default currency **BDT (৳)**, selectable.

## Build phases

This app is built incrementally. See the commit history — each phase is a commit:

1. Scaffold + navigation shell (swipeable tabs, floating +) ✅
2. SQLite schema + repositories + Zustand stores
3. Onboarding
4. Home
5. Add/Edit transaction sheet
6. Statistics
7. Budgets
8. Accounts/wallets + search
9. Settings/Profile (currency, theme, CSV export, reset)
10. Animation & polish pass
