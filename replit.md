# Memory Experiment

A single-page web application that runs a remote psychology experiment on memory. Participants are assigned one of five encoding techniques, read a timed passage, complete a distractor task, then answer a 10-question multiple-choice quiz. Session data is exported as a downloadable text file.

## Run & Operate

- `pnpm --filter @workspace/memory-experiment run dev` — run the frontend (port auto-assigned)
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite
- Styling: Plain CSS (no Tailwind runtime dependency)
- No backend — fully client-side

## Where things live

- `artifacts/memory-experiment/src/App.tsx` — entire experiment logic (all 6 screens)
- `artifacts/memory-experiment/src/index.css` — all styles (CSS variables, responsive)

## Product

Six sequential screens:
1. **Welcome & Assignment** — Name/ID, Age, technique dropdown
2. **Strategy Instructions** — technique-specific guidance + optional scratchpad
3. **Reading Passage** — 2-min timed passage, no skip, copy/right-click disabled
4. **Distractor Task** — 2-min timer, 15 animal/bird names, auto-advance
5. **Quiz** — 10 MCQ questions, one at a time, locked answers
6. **Results** — score, consent checkbox, downloadable `.txt` session export

## Architecture decisions

- Fully client-side — no server, no database. All state lives in React `useState`.
- Back-navigation blocked via `history.pushState` trap on `popstate`.
- Tab-switch detection via `visibilitychange` event; flags session and writes to export file.
- Timers use `setInterval` in `useEffect`, cleaned up on screen unmount to prevent double-firing.
- Data export uses `Blob` + `URL.createObjectURL` — no server needed.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Screen 3 disables context menu, copy, and cut events globally while active — restored on unmount.
- Distractor auto-advance fires from a `useEffect` watching `animalInputs`; timer advance fires from inside the interval callback.
- `history.pushState` guard runs once on mount to prevent all back-button navigation.
