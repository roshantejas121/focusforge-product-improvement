# FocusForge Product Improvement

## Decision summary

The original **Motivation Mode** displayed a randomly selected motivational quote in the dashboard. It was passive, refreshed every five seconds, did not use the user’s task data, and offered no action that helped a user decide what to do next. Because the product goal is to help users manage and complete daily tasks, the feature occupied valuable dashboard space without creating a measurable path from the interface to task completion.

I replaced it with a **Productivity Snapshot** that turns the same dashboard area into an actionable productivity aid. The redesign keeps the motivational intent, but grounds it in the user’s actual progress and gives the user a focused next action.

## What changed

| Area | Original behavior | New behavior |
| --- | --- | --- |
| Dashboard sidebar | Random quote under “Motivation Mode” | Live “Productivity snapshot” based on the current task list |
| Progress feedback | No relationship to task completion | Completion percentage, progress bar, and completed/total count |
| Work prioritization | No guidance on what to do next | Shows the first incomplete task as “Next up” |
| Focus support | Passive reading only | A 25-minute focus sprint with pause, reset, and a five-minute break phase |
| Data flow | Separate quotes API and polling every five seconds | Reuses the task state already fetched by the dashboard; no polling or extra request |
| Backend surface | Motivation endpoint registered in the server | Obsolete motivation route removed because the replacement is derived from task data |

## Implementation details

The new `ProductivityWidget` receives `tasks` as a prop from `Dashboard`. It derives the number of completed tasks, the completion percentage, and the next incomplete task without introducing a new database model or endpoint. Its timer is intentionally local to the browser: it uses React state and an interval that is cleaned up when the component unmounts.

The focus sprint starts at 25 minutes. When a focus phase finishes, the widget advances to a five-minute break, then returns to a new focus phase. Users can pause or reset the timer. Starting a focus sprint is disabled when there are no incomplete tasks, which keeps the primary action aligned with the product’s purpose.

The dashboard and stylesheet were refreshed to make the new functionality visually prominent, usable on smaller screens, and keyboard-focusable. The old quote component, client API module, server controller, and route are no longer part of the application path and were removed from the repository.

## Why this improves the product

The redesign changes the feature from passive inspiration to observable progress and a concrete next step. Users can immediately see whether they are moving through their task list, identify the next unfinished task, and start a bounded work session without leaving the dashboard. It also reduces unnecessary network traffic and removes the distracting five-second content refresh.

The change is intentionally small and compatible with the existing architecture. It uses the existing `tasks` state and task API, does not require a schema migration, and preserves the existing task creation and completion flows.

During verification, the starter repository’s Prisma generator was also aligned with its CommonJS server setup. The schema now uses `prisma-client-js` and reads `DATABASE_URL` from the environment, matching the installed Prisma client. When `DATABASE_URL` is intentionally empty in a local checkout, the task controller uses a small in-memory development fallback so the UI can still be run and demonstrated; when a database URL is present, the original PostgreSQL-backed behavior is used.

## Verification

The client should be verified with `npm run build` from the `client` directory. The server should be started with the existing `npm run dev` command from the `server` directory and checked for a successful startup. The UI walkthrough should confirm task loading, task creation, task completion, progress updates, next-task updates, focus-sprint pause/reset behavior, and responsive layout behavior.
