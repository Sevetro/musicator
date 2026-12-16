---
name: verify-app
description: Check that Musicator works after a change - types, lint, build and every route on a real server. Use before calling any code, dependency or config change done, and whenever asked to test or verify the app.
---

# Verify Musicator

1. Run `npx tsc --noEmit`, `npm run lint`, `npx playwright test` and `npm run build`. Lint may show warnings, not errors.
2. Check the routes on a real server. The script starts its own server on port 3988 and stops it:

   ```
   node .claude/skills/verify-app/scripts/check-routes.mjs
   node .claude/skills/verify-app/scripts/check-routes.mjs dev
   ```

   The first form needs a fresh build. `dev` uses the development server: stop the owner's own `npm run dev` only with their consent, Next.js allows one per project.

3. For changes in the sequencer, open `/projects` in a browser, click "Example project" and look at the board and the console. Opening `/projects/0` directly shows "Not found" until `/projects` has created the example.
4. Report what was not checked. Sound and drag and drop need a human.

A passing build is not enough: the build does not catch wrong `params` handling. When a route is added, add it to the script with its expected status.
