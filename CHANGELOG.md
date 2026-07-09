# Changelog

All notable changes to **Sync Cost** are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] — 2026-07-09

### Fixed
- **Onboarding** — the soft keyboard no longer covers the name input. The screen now lifts
  its content above the keyboard so you can see what you type, and tapping outside the field
  dismisses the keyboard.

## [1.0.0] — 2026-06-28

First public release. 🎉 A polished, offline-first personal expense tracker for Android.

### Added
- **Onboarding** — branded intro with optional name capture.
- **Home dashboard** — neumorphic balance card with count-up animation and privacy mask,
  income/expense summary with period-over-period %, and a recent transactions list.
- **Add / edit / delete transactions** — spring-up bottom sheet with a custom amount keypad,
  category and wallet pickers, date selection, and notes.
- **Statistics** — Week / Month / Year toggle, a curved spending line chart with a draggable
  tooltip, a spending-by-category donut, and a Top Spending list.
- **Budgets** — monthly limits per category with progress bars that warn near/over budget.
- **Wallets** — multiple wallets with per-wallet balances and a total across wallets.
- **Search & filter** — by text, type, category, and date range.
- **Categories** — seeded defaults plus full add/edit/delete with icon and color pickers.
- **Settings** — name, currency (default BDT ৳, selectable), light/dark/system theme,
  CSV export via the share sheet, and reset-data.
- **Animations** — swipeable tabs, swipe-to-delete, staggered entrances, a rotating + → ×
  button, ambient glow, and frosted-glass navigation, with reduce-motion support.
- **Data layer** — offline-first SQLite with migrations, repositories, and Zustand stores.
- **Builds** — arm64-v8a (~59 MB, recommended) and universal (~150 MB) release APKs.

[1.0.0]: https://github.com/rifatpriyo/Sync-Cost-Expense-Tracker-app-/releases/tag/v1.0.0
[1.0.1]: https://github.com/rifatpriyo/Sync-Cost-Expense-Tracker-app-/releases/tag/v1.0.1
