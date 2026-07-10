# Agents Guide

## What is this

A single-profile music player SPA (React 19 + TypeScript 6 + Vite 8) deployed to GitHub Pages at `/vinyl/`. Uses Tailwind CSS v4 (via Vite plugin, not PostCSS). State management: Zustand. Storage: IndexedDB via `idb`.

## Commands

```bash
npm run dev        # Vite dev server
npm run build      # tsc -b && vite build (type-check + bundle)
npm run lint       # eslint .
npm run preview    # serve dist/ locally
npm run deploy     # gh-pages -d dist (triggers build via predeploy)
```

No test suite exists. No `typecheck` script — `npm run build` is the type-check.

## Architecture

- **Entry:** `src/main.tsx` → `src/App.tsx`
- **Views:** `App.tsx` switches between `LibraryView` and `PlaylistDetail` via `uiStore.view` (not React Router for in-app nav, though `react-router-dom` is a dep)
- **Components:** organized by feature under `src/components/`: `library/`, `player/`, `playlists/`, `profile/`, `queue/` (empty), `shared/` (empty)
- **Stores (Zustand):** `libraryStore`, `playerStore`, `playlistStore`, `profileStore`, `queueStore`, `uiStore` — all in `src/stores/`
- **Storage layer:** `src/services/storage/` — two providers behind interfaces: `LocalCatalogProvider` (reads catalog JSON from local files) and `IndexedDBUserProvider` (user data). Swap implementations in `storage/index.ts`.
- **AudioEngine:** singleton class in `src/services/AudioEngine.ts` — owns the `<audio>` element, drives playback, syncs stores. UI never touches `<audio>` directly. Creates Web Audio graph lazily on first user gesture (browser requirement).
- **Types:** all domain models in `src/types/models.ts`

## Conventions

- Tailwind v4: imported via `@tailwindcss/vite` plugin (not `@tailwind base`). Utility classes only, no config file.
- `verbatimModuleSyntax: true` — use `import type` for type-only imports.
- `erasableSyntaxOnly: true` — no enums, no namespaces, no parameter properties (TS 6).
- `noUnusedLocals: true` / `noUnusedParameters: true` — unused code will fail the build.
- `tsconfig.json` uses project references (`tsc -b`), not a single config.
- No `src/pages/` — routing is in-component via zustand.
- Deploy base path is `/vinyl/` (set in `vite.config.ts` `base`).
- Song catalog lives in `public/playlist.json`, fetched at runtime. To add songs, add an entry there plus the audio file in `public/songs/`.
- Profile presets are hardcoded in `ProfileGate.tsx` (currently: adi, rishabh).
