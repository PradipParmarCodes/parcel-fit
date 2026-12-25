# Parcel Fit driver league

The game uses the Cloudflare Worker configured in vite.config.ts by default. The worker uses D1 for player IDs, team choices, scores, and optional campaign backups. Only players who opt in get a recovery code. Keep that code private. Anyone with the code can access or delete the account. The database stores a digest of the code. Regional teams are chosen manually from a fixed list.

Players submit placement sequences for clean campaign runs after joining. The server checks layouts, counts placement actions, and keeps the best result per puzzle for each week and all time. Weeks begin Monday UTC, based on server receipt. Only the top 25 and the current player are shown, with tied ranks. Teams with five scoring players qualify for the city cup. The Worker has no simulated opponents. It does not establish unique human identity or independently detect automation or hints used outside the submitted moves.

The player can delete their account under Ranks → Driver code, backup and account. Deletion cascades to scores. The optional backup contains campaign state, not currency or driver cosmetics. Scores remain until account deletion. Review the game's privacy notice, support process and Play data disclosures before releasing the client.

## Local testing

Use Node 24 or newer and npm ci. Run these commands from the repository root. Keep the local Worker and Vite in separate terminals.

    npx wrangler d1 migrations apply parcel-fit-league --local
    npx wrangler dev --local --port 8787
    PARCEL_LEAGUE_URL=http://127.0.0.1:8787 npm run dev -- --host 127.0.0.1 --port 5185

Open http://127.0.0.1:5185 in two independent browser profiles. Choose Ranks, join, and solve a level from an empty truck without hints, undo, invalid drops or restarts. Run npm run test:worker with its own temporary database, and npm run test:journey for bonus deliveries. The older SQLite development harness in league.ts is separate from the deployed service.

## Operations

The configuration is in wrangler.jsonc. Apply pending remote migrations before deploying changes to server/worker.ts. Use the existing Worker and D1 database. Never replace a production database with local test data. GET /health checks the Worker process. The Android app uses the https://localhost origin. A web deployment can set GAME_ORIGIN to its own origin. Set PARCEL_LEAGUE_URL to an empty string to disable the league at build time.

The free service has request and D1 quotas. Offline scores are queued locally and submitted when the connection returns. Campaign play does not require a server. Changing level layouts or scoring requires checking both the Worker and the client.
