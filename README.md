# BF6 Weapon Stats

Battlefield 6 weapon statistics and time-to-kill (TTK) rankings.

**Live site:** https://bf6-weapon-stats.vercel.app/

## Features

- Rank weapons and barrel/loadout variants by TTK at any distance from 0 to 100 m
- Filter the ranking by weapon category
- Weapon pages with fire rate, magazine, reload time, loadouts, damage by distance, TTK by distance, and a table of damage, shots to kill, and TTK values
- Sign in with Discord to add or edit weapons

## Tech Stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS, Recharts
- Prisma with PostgreSQL
- Auth.js (Discord provider)

## Local Setup

```bash
npm install
```

Create a `.env` file with the following variables:

- `DATABASE_URL`: PostgreSQL connection string
- `DISCORD_CLIENT_ID` and `DISCORD_CLIENT_SECRET`: Discord OAuth application credentials
- `AUTH_SECRET`: secret used by Auth.js

Database migrations are in `prisma/migrations`. Then start the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Scripts

- `npm run dev`: start the development server
- `npm run build`: build for production
- `npm run typecheck`: run TypeScript type checks
- `npm run lint`: run ESLint
- `npm run format:check`: check Prettier formatting
