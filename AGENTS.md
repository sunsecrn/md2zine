# Repository Guidelines

This guide explains how to contribute to the md2zine React/Vite app that turns markdown-lite into ASCII-styled zines.

## Project Structure & Module Organization
- `src/app`: page shell (App, header, layout) and view composition.
- `src/editor`: Monaco editor setup and options for the source pane.
- `src/preview`: live render pane wiring.
- `src/core`: parsing, rendering, transforms, and figlet font helpers; keep these modules framework-agnostic and pure.
- `src/state`: Zustand store, persistence keys, and defaults.
- `src/styles`: global styles; `src/utils` for small helpers.
- Built assets land in `dist/`; entry HTML is `index.html`.

## Build, Test, and Development Commands
- `npm install` (once) installs dependencies.
- `npm run dev` starts Vite locally (default http://localhost:5173).
- `npm run build` produces the production bundle in `dist/`.
- `npm run preview` serves the built bundle for a release-like check.
- `npm run typecheck` runs `tsc --noEmit` to catch TypeScript regressions.

## Coding Style & Naming Conventions
- TypeScript + React function components; keep modules ESM.
- Match existing formatting: 2-space indent, double quotes, trailing commas where helpful, and semicolons.
- Keep core logic in `src/core` deterministic and side-effect free; UI state changes flow through `useDocStore`.
- Name components in `PascalCase`, helpers in `camelCase`, and favor descriptive file names (`render.ts`, `blocks.ts`, `download.ts`).

## Testing Guidelines
- No automated test suite yet; rely on `npm run typecheck` plus manual verification in `npm run dev`/`npm run preview`.
- When adding tests, prefer Vitest with files like `*.test.ts` co-located near the code or under a `__tests__` folder.
- Cover parsing and rendering edge cases (code fences, ascii-text params, centered quotes) and state persistence behaviors.

## Commit & Pull Request Guidelines
- The repo has no commit history; use concise, imperative commit messages (`Add ascii text align parsing`, `Fix wrap width persistence`).
- For PRs, include: a brief summary, screenshots or before/after ASCII when UI output changes, reproduction steps, and linked issues if applicable.
- Keep changes small and focused; mention any new config keys (`SETTINGS_KEY`, `SOURCE_KEY`) or user-facing toggles.

## Architecture Overview
- Flow: Editor input → `src/core/parse` builds `Block[]` → `src/core/render` formats text/figlet output respecting settings → preview pane renders the ASCII preview and export.
- State: `useDocStore` persists source/settings to `localStorage` and enforces single-column output (`columns: 1` override).
- Dependencies: React 18, Vite 5, Monaco for editing, figlet for ASCII fonts, Zustand for state. Keep third-party additions minimal and browser-friendly.
