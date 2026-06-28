# Contributing to Sync Cost

Thanks for your interest! Sync Cost is a personal project maintained solo by
[Rifat](https://github.com/rifatpriyo), but issues and suggestions are welcome.

## Reporting issues
Open a GitHub issue with:
- what you expected vs. what happened,
- steps to reproduce,
- your device / Android version, and a screenshot if relevant.

## Development setup
```bash
npm install
npx expo start   # press "a" for Android
```
Requires the Expo SDK 56 runtime (New Architecture + Reanimated 4).

## Conventions
- **TypeScript everywhere**, strict mode.
- Keep components small and reusable; centralize colors/spacing/typography in `theme/`.
- Screens never touch raw SQL — go through the repositories in `db/`.
- Run `npx tsc --noEmit` before opening a PR.
- Commit messages follow a short `type: summary` style (e.g. `fix:`, `feat:`, `docs:`).

## Pull requests
Keep PRs focused and describe the change clearly. By contributing, you agree your
work is licensed under the project's [MIT License](LICENSE).
