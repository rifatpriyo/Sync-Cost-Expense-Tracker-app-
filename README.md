<div align="center">

# 💸 Sync Cost

### A polished, offline‑first personal expense tracker for Android

Track every taka with ease — a beautiful, neumorphic finance app with fluid
animations, charts, budgets and multi‑wallet support. **Your data never leaves your device.**

![Version](https://img.shields.io/badge/release-v1.0.1-FF5E00?style=for-the-badge)
![Platform](https://img.shields.io/badge/platform-Android-3DDC84?style=for-the-badge&logo=android&logoColor=white)
![Expo SDK](https://img.shields.io/badge/Expo_SDK-56-000020?style=for-the-badge&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.85-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-555?style=for-the-badge)

<br/>

[![Download APK](https://img.shields.io/badge/⬇%20Download%20APK-v1.0.1-FF3D00?style=for-the-badge&logo=android&logoColor=white)](https://github.com/rifatpriyo/Sync-Cost-Expense-Tracker-app-/releases/latest)
&nbsp;
[![Latest Release](https://img.shields.io/github/v/release/rifatpriyo/Sync-Cost-Expense-Tracker-app-?style=for-the-badge&label=release&color=222)](https://github.com/rifatpriyo/Sync-Cost-Expense-Tracker-app-/releases)

</div>

---

## ✨ Overview

**Sync Cost** is a fully offline personal finance app built with **React Native + Expo (SDK 56)**
and **TypeScript**. It pairs a soft, neumorphic visual language with a fast SQLite data layer and
60fps Reanimated animations. Everything works without an internet connection — the schema is
structured so cloud sync can be layered on later (hence the name).

> **Current release: `v1.0.1`** — feature‑complete, offline‑first.

---

## 📱 Screenshots

<table>
  <tr>
    <td align="center"><b>Home</b></td>
    <td align="center"><b>Statistics</b></td>
    <td align="center"><b>Add Transaction</b></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/01-home.png" width="240"/></td>
    <td><img src="assets/screenshots/02-statistics.png" width="240"/></td>
    <td><img src="assets/screenshots/03-add-transaction.png" width="240"/></td>
  </tr>
  <tr>
    <td align="center"><b>Wallets</b></td>
    <td align="center"><b>Profile &amp; Settings</b></td>
    <td align="center"></td>
  </tr>
  <tr>
    <td><img src="assets/screenshots/04-wallets.png" width="240"/></td>
    <td><img src="assets/screenshots/05-profile.png" width="240"/></td>
    <td></td>
  </tr>
</table>

---

## 🚀 Features

- 🏠 **Home dashboard** — neumorphic balance card with masked toggle & count‑up animation, income/expense summary with period‑over‑period %, and a recent transactions list.
- ➕ **Add / edit / delete transactions** — spring‑up bottom sheet with a custom amount keypad, category & wallet pickers, date selection and notes.
- 📊 **Statistics** — Week / Month / Year toggle, a smooth curved spending line chart with a draggable tooltip, a spending‑by‑category donut, and a Top Spending list.
- 🎯 **Budgets** — set a monthly limit per category with progress bars that turn amber near the limit and red when over.
- 👛 **Multiple wallets** — per‑wallet balances, a total across wallets, and quick filtering.
- 🔎 **Search & filter** — by text, type, category and date range, over a virtualized list.
- 🗂️ **Categories** — seeded defaults plus full add / edit / delete with icon & color pickers.
- ⚙️ **Settings** — name, currency (default **BDT ৳**, selectable), **light / dark / system theme**, **CSV export** via the share sheet, and reset‑data.
- 🎬 **Fluid motion** — swipeable tabs, swipe‑to‑delete, staggered entrances, a rotating + → × FAB, ambient orange→red glow, and frosted‑glass navigation — all on the UI thread, with reduce‑motion support.

---

## 🛠️ Tech Stack

| Area | Technology |
|------|-----------|
| Framework | React Native + **Expo SDK 56** (managed) |
| Language | TypeScript (strict) |
| Navigation | Expo Router (file‑based) + custom swipeable bottom tabs |
| Database | `expo-sqlite` (offline‑first, migrations + repositories) |
| State | Zustand |
| Animation | `react-native-reanimated` 4 · `react-native-gesture-handler` · `moti` |
| Charts | `react-native-gifted-charts` + `react-native-svg` |
| UI | `@gorhom/bottom-sheet` · `expo-blur` · `expo-linear-gradient` · `@shopify/react-native-skia` |
| Icons / Fonts | `lucide-react-native` · Inter (`@expo-google-fonts`) |
| Misc | `dayjs` · `expo-haptics` · `expo-file-system` · `expo-sharing` |

---

## 🏗️ Project Structure

```
app/                 # Expo Router screens
  (tabs)/            # home · wallet · stats · profile  (swipeable)
  budgets / search / categories / onboarding
components/          # ui/ primitives · finance/ widgets · charts/ · navigation/
db/                  # schema · migrations · repositories (no raw SQL in screens)
store/               # Zustand stores (settings · finance · ui · theme)
theme/               # colors · tokens · ThemeProvider (light/dark)
lib/                 # currency · date · csv · stats · icons helpers
assets/              # icons, screenshots
```

---

## ▶️ Getting Started

```bash
# install dependencies
npm install

# start the dev server (then press "a" for Android)
npx expo start
```

> Requires the Expo SDK 56 runtime (New Architecture + Reanimated 4) — use a dev build or a matching Expo Go.

### 📦 Install the APK (v1.0.1)

Grab the latest APK from the [releases page](https://github.com/rifatpriyo/Sync-Cost-Expense-Tracker-app-/releases/latest) — prebuilt APKs also live in [`dist/`](dist/):

| Build | File | Size | Use |
|-------|------|------|-----|
| ⭐ **arm64‑v8a** (recommended) | `dist/arm64-v8a/Sync-Cost-1.0.1-arm64-v8a.apk` | ~58 MB | All modern phones |
| Universal | `dist/universal/Sync-Cost-1.0.0-universal.apk` | ~150 MB | Older 32‑bit / x86 devices (still v1.0.0) |

Copy the APK to your phone and open it (allow "install from unknown sources").

### 🔨 Build it yourself

```bash
cd android
# arm64-only (recommended, slim):
./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
# universal (all ABIs):
./gradlew :app:assembleRelease
# output: android/app/build/outputs/apk/release/app-release.apk
```

---

## 🎨 Design Language

Off‑white (`#F4F4F6`) light screens with rounded white cards and soft shadows, anchored by a
near‑black Mastercard‑style **balance card** with an orange → red (`#FF8A00` → `#FF3D00`) glow.
Dark pill toggles, a frosted bottom nav with a floating **+** button, and a draggable curved
chart. Light & dark themes via a centralized token system. Typography is **Inter**.

---

## 👤 Author

**Rifat** — [@rifatpriyo](https://github.com/rifatpriyo)

Designed & built solo. 

## 📄 License

Released under the **MIT License**.
