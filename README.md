# YOUTUBER FIGHT

**CHOOSE YOUR CREATOR. ENTER THE ARENA. RULE THE FIGHT.**

A full-stack, playable 3D browser-based multiplayer creator fighting game built with **React**, **TypeScript**, **Vite**, **Babylon.js**, **Node.js**, **Express**, and **Colyseus**.

---

## 1. Architecture Overview

```text
youtuber-fight/
├── packages/
│   └── shared/                 # Deterministic combat engine, 15 fighters, 5 arenas, economy & types
├── apps/
│   ├── server/                 # Node.js + Express REST API + Colyseus authoritative FightRoom
│   └── client/                 # React + Vite + Babylon.js 3D renderer, WebAudio SFX, 20 UI screens
├── infra/
│   └── db/schema.sql           # Production PostgreSQL schema (users, stats, matches, tournaments)
├── scripts/
│   └── dev.mjs                 # Concurrent dev launcher (server + client)
├── docker-compose.yml          # PostgreSQL 16 + Redis 7 services
├── .env.example                # Environment variable template
└── DEVELOPMENT_STATUS.md       # Live implementation & verification tracker
```

### Key Technical Highlights
- **Authoritative Combat Engine (`packages/shared/src/combatEngine.ts`)**: Shared deterministic simulation with 3D arena movement (`X`/`Z`), jumping + gravity, dodge i-frames, directional guard blocking + stamina drain, startup/active/recovery frame windows, world-space hitbox-vs-hurtbox collision checks, knockback, knockdown, combo counter, and Special (50%) / Ultimate (100%) meter abilities.
- **Expandable Roster (`packages/shared/src/roster.ts`)**: All **15 original parody creator fighters** defined via data descriptors (`defineFighter`), allowing new fighters to be added without touching combat logic.
- **3D Engine (`apps/client/src/engine/`)**: Babylon.js WebGL (with WebGPU option on High quality where supported), articulated procedural 3D rigs + optional `.glb` asset override hook (`SceneLoader.ImportMeshAsync`), hit spark particle systems, dynamic tracking camera, and **5 distinct 3D arenas**.
- **Multiplayer (`apps/server/src/rooms/FightRoom.ts`)**: Server-authoritative Colyseus WebSocket rooms (`quick`, `ranked`, `friends` private 6-character room codes) validating inputs at 60Hz, handling disconnects/reconnection (`allowReconnection`), and computing verified match rewards & Elo rating deltas server-side.
- **Persistence & Caching (`apps/server/src/storage/database.ts`)**: Supports PostgreSQL (`DATABASE_URL`) and Redis (`REDIS_URL`), with automatic local JSON + in-memory fallback in development when external DB/cache services are not yet running.

---

## 2. Controls

### Desktop
- **W / A / S / D** (or Arrow Keys): 3D Movement
- **Space**: Jump
- **Shift**: Dodge (with invulnerability frames) / Sprint
- **I**: Block (reduces incoming frontal damage)
- **J**: Light Punch
- **K**: Heavy Punch
- **L**: Kick
- **U**: Special Attack (requires 50% Special Meter)
- **O**: Ultimate Attack (requires 100% Special Meter, guard-crushing)
- **Esc**: Pause / Resume

### Mobile / Touch
- Virtual dual-axis movement joystick + dedicated touch buttons for `PUNCH`, `HEAVY`, `KICK`, `JUMP`, `BLOCK`, `DODGE`, `SPEC`, and `ULT` (auto-enabled on touch devices or toggleable in **Settings**).

---

## 3. Installation & Local Setup

### Prerequisites
- **Node.js 20+** (verified with Node.js `v26.14.0` and `npm` workspaces)
- Optional for production DB/cache: **Docker** (PostgreSQL 16 + Redis 7 via `docker-compose.yml`)

### Steps
```bash
# 1. Install all workspace dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. (Optional) Start PostgreSQL & Redis containers
docker compose up -d

# 4. Build shared, server, and client packages
npm run build

# 5. Run unit & Colyseus multiplayer integration tests
npm test

# 6. Start development mode (API + Colyseus on :3001, Vite HMR on :5173)
npm run dev

# OR start production build (serves built client + API + WebSockets on :3001)
npm start
```

Open **http://localhost:3001** (production) or **http://localhost:5173** (dev).

---

## 4. Environment Variables

See `.env.example` for the full template:
- `PORT` (default `3001`)
- `JWT_SECRET` (required in production for signing auth tokens)
- `DATABASE_URL` (PostgreSQL connection string; see `infra/db/schema.sql`)
- `REDIS_URL` (Redis connection string for matchmaking/cache)
- `GOOGLE_CLIENT_ID` (optional; enables Google OAuth login)
- `CDN_BASE_URL` / `S3_*` (optional; external `.glb` / audio CDN delivery)
- `PAYMENTS_ENABLED` (`false` by default; real-money checkout remains disabled until configured and tested)

---

## 5. Deployment Guide

1. Provision **PostgreSQL 16** and apply `infra/db/schema.sql`.
2. Provision **Redis 7** for shared matchmaking & cache state.
3. Set production environment variables (`NODE_ENV=production`, strong `JWT_SECRET`, `DATABASE_URL`, `REDIS_URL`, `CLIENT_ORIGIN`).
4. Run `npm ci && npm run build`.
5. Launch `npm start` behind a TLS/WebSocket-capable reverse proxy (Nginx, Caddy, Cloudflare, or Fly.io/Railway) ensuring `Upgrade` / `Connection: upgrade` headers are forwarded for Colyseus WebSockets (`wss://`).
6. Upload optional production `.glb` character rigs and `.mp3`/`.ogg` audio stems to your CDN (`CDN_BASE_URL`) or `apps/client/public/assets/`.

---

## 6. Testing Report

| Suite | Scope | Status |
| --- | --- | --- |
| `@yf/shared` unit tests (`npm --workspace=packages/shared test`) | 15 fighters, 5 arenas, frame-window hit detection, out-of-range whiff, block mitigation, rank/XP curves | **5/5 Passed** |
| `@yf/server` unit & integration tests (`npm --workspace=apps/server test`) | Auth (guest/register/login), fighter unlock, disabled payment 503 guard, store purchase, Colyseus Private Room creation, 6-char code lookup, join, ready, 60Hz combat simulation | **2/2 Passed** |
| Production Build (`npm run build`) | TypeScript compilation (`shared`, `server`, `client`) + Vite bundle | **Passed** |
| Live Browser QA (`http://localhost:3001`) | Landing, Guest Login, 15-Fighter Select, 3D Preview, Character Details, 5 Arenas, Tournaments, Ranked Leaderboard, Store, Profile, 3D Fighting Scene & HUD (`KeyD`, `KeyJ`, `KeyK`, `KeyL` vs AI) | **Passed (0 console errors)** |
