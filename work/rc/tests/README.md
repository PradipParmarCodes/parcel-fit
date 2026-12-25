Use the repository root. Run npm test, npm run test:journey, npm run test:worker, node_modules/.bin/tsx work/league-checks.ts and node_modules/.bin/tsx work/rc-checks.ts.

Chrome checks require local Chrome and playwright-core (tested with 1.66.1 via NODE_PATH outside the repository). Start Vite on 127.0.0.1 port 5184. Use an isolated test profile. The tests create disposable contexts and block external requests. The solution is read by a test-only Vite response hook. Inputs still go through the browser.

```sh
npm run build
node work/rc/tests/web.cjs
for mode in regression campaign edge daily soak; do
  node work/rc/tests/browser.cjs after "$mode" || exit 1
done
mkdir -p work/rc/recheck
node work/rc/tests/browser.cjs recheck
```

The web test uses a local server for dist. The two Android scripts are records of the emulator harness. They require an isolated disposable API 35 emulator with the debug app open offline. Never use a player device. The profiling script replaces that emulator's campaign with synthetic fixtures. Run copies in a temporary directory with an adb wrapper pinned to that emulator, WebView debugging on port 19485, layout.cjs compiled from src/layout.ts and a seeds JSON array containing the version 2 test saves and board dimensions for deliveries 7 and 101. No emulator data or credentials are included here.
