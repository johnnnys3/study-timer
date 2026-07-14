# Pomodoro Study Timer — session handoff

## What we're building
A Pomodoro study timer in React: 25-min focus / 5-min break, start–pause–reset,
and a counter of completed sessions today.

## How I want to work
**Coach me through it** — don't write the whole thing. Give me the scaffold and
guidance; I write the logic myself. I'm a GCTU student learning React.

## Setup decided
- Fresh **Vite** React project, built inside this folder (`~/Desktop/study timer`).
- Node v24, npm 11 confirmed installed.

## Build plan (4 steps)
1. Show time as `MM:SS` from a `seconds` state value
2. `useEffect` + `setInterval` to tick down each second (clean up the interval!)
3. Start / Pause / Reset buttons toggling an `isRunning` boolean
4. At zero: switch focus <-> break, play a sound, bump the session counter

## Open design question (decide before writing the useEffect)
On pause-then-start: **resume from remaining seconds**, or restart the full 25?
This determines whether I store "seconds remaining" vs a fixed end-time.

## Stretch goals
Editable durations, browser notification, color change between focus/break.
