# Parcel Fit player league pilot

Use Node 24+ and the project's npm dependencies. Run `node_modules/.bin/tsx work/league-checks.ts` for the in-memory service checks. To run the local two-session demo, start these commands in separate terminals.

    LEAGUE_DB=:memory: node_modules/.bin/tsx server/start.ts
    PARCEL_LEAGUE_URL=http://127.0.0.1:8787 npm run dev -- --host 127.0.0.1 --port 5185

Open http://127.0.0.1:5185 in two independent browser profiles. Go to Rivals → Player league and choose teams. Complete a campaign delivery from scratch in each. The local server loses in-memory results on shutdown. A file path in LEAGUE_DB enables persistence.

Builds without PARCEL_LEAGUE_URL hide the online controls. A remote build needs a provisioned HTTPS service, persistent SQLite storage, and the correct GAME_ORIGIN for web clients. The service listens on loopback and expects a reverse proxy for HTTPS. It has no production deployment or Google Play Games binding.

The pilot uses a random bearer recovery code per installation and selected teams, not location tracking. The code gives control of the account including deletion and backup restore. Only campaign progress is backed up, manually. The service validates placements but cannot prove identity, detect all automation or establish that no hints were used. Weekly scores use receipt time in UTC. Before public use, add account recovery safeguards, abuse controls, operational backups, and confirm audience eligibility, privacy disclosures and retention settings.
