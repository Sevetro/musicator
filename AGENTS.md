# Musicator

Online step sequencer. Next.js (App Router), React, TypeScript, Tailwind with daisyUI, Tone.js for sound, react-dnd for drag and drop. Deployed on Vercel: a push to `main` goes live.

Read `docs/product.md` before changing behaviour: vocabulary, how playback works, confirmed bugs and open questions.

## Architecture

- `src/app`: routes. Files used by one route live next to it in `_components`, `_hooks`, `_context`, `_constants`, `_models`, `_utils`.
- `src/core-components`: shared UI building blocks. `src/composite-components`: larger shared parts.
- `src/app/projects/[id]`: the sequencer. Boards live in `SoundBoardsContext`, tempo and ticks in `MetronomeContext`, sound in `useTone`. Both providers are in `template.tsx`.
- `src/db`: Drizzle connection to Postgres (Neon). `src/app/api/health`: readiness check, 503 when the database is unreachable.
- `e2e`: Playwright tests, run with `npx playwright test`. Each test starts with an empty `localStorage`; the config starts the dev server or reuses a running one. `e2e/audio.ts` measures how loud the page is, for tests of sound.
- `.github/workflows/ci.yml`: lint, build and the Playwright tests on every push, against the production build in Chromium and Firefox.

## Decisions

- Music projects are created and kept in the browser (`localStorage`, keys `project<N>`). Only pieces a user chooses to publish go to the database, see "Planned: community" in `docs/product.md` (2026-12-16).
- Accounts: Better Auth inside this app. It replaces the old separate Express server (2026-12-16).
- Database: Neon Postgres with Drizzle. Local work uses the Neon `dev` branch, never production.

## Working rules

- Do not guess intent. If the code, `docs/product.md` and this file do not settle how something should work, ask the owner one question at a time, then record the answer in `docs/product.md`.
- Code that contradicts the documentation is not proof of either. Ask which one is right.
- Product, schema and API choices belong to the owner. List the open decisions with a recommendation before writing code that depends on them.
- Work on a branch. Do not commit before the owner has reviewed the diff, and never push or merge to `main` without an explicit yes.
- This repository is public: no secrets, personal data or private notes in code, docs or commit messages. Never print values from `.env.local`.
- Before calling a change done, use the `verify-app` skill.

## Traps

- Keep `engines.node` in step with what Vercel supports. On a retired Node version every server-rendered page returned 500 with `Promise.all is not a function`.
- `params` is a Promise: `await` it in server components, `use()` it in client ones. A missed one still builds and renders `undefined`.
- Do not run `npm audit fix --force`: it downgrades `drizzle-kit` to an ancient version.
- ESLint stays on 9 until `eslint-plugin-react` accepts 10 (checked 2026-12-16).
- Editors may bundle a newer TypeScript than the project. Check `tsconfig.json` changes against the newest one as well.
- Only Next.js loads `.env.local` by itself. Other tools need `process.loadEnvFile(".env.local")`.
- Use `DATABASE_URL_UNPOOLED` for migrations and `DATABASE_URL` in the app.
- `next build` fails without `DATABASE_URL`, because it loads `/api/health`. CI sets a placeholder; tests that need a real database will need their own one.
- GitHub runners have no sound device. Chromium plays anyway, Firefox stays silent, so CI starts a virtual one before the tests (2026-12-17).

## Known issues

- Confirmed bugs in the sequencer: `docs/product.md`.
- Register, login and e-mail confirmation still call the old server, which is offline.

## Keeping this knowledge current

At the end of each task ask: did we learn something that makes the next one faster or safer? If so, save it and say what was added. If not, add nothing.

- Product behaviour and intent: `docs/product.md`. Update it in the same change as the code.
- Technical facts, decisions and traps: this file. Keep it short, date what may change, and remove what is no longer true.
- Repeatable procedures: a skill in `.claude/skills/<name>/SKILL.md`, written once the procedure has worked, not in advance.
- Each fact lives in one place. Link to it instead of repeating it.
- Add an `AGENTS.md` to a folder only when that part has several rules that apply nowhere else. Put a `CLAUDE.md` with `@AGENTS.md` next to it and link it from this file. Likely candidates: `src/db`, auth, WebSockets.
- Ask the owner before changing a decision or a working rule.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
