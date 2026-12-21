# AGENTS.md — Legate SOP World (T-Space #09-32 & Giant Hypermarket)

## Project Overview
An interactive, real-time 3D multiplayer web app for a ~30-person company presentation at **Legate Enterprise Pte Ltd** (T-Space @ Tampines, #09-32).
Colleagues join on their phones via QR code, walk around a stylized low-poly 3D diorama of their real office connected to **Giant Hypermarket @ Tampines**, and play through Legate's end-to-end Order-to-Cash SOP.

## Tech Stack (Strict)
- **Framework:** Vite + React + TypeScript
- **3D Engine:** Three.js (or `@react-three/fiber` + `@react-three/drei`)
- **Multiplayer:** Supabase Realtime (`Broadcast` for ephemeral player positions, `Presence` for online user list & join/leave). **Do NOT write player coordinates to a Postgres database.**
- **Hosting:** Vercel (static frontend build from private GitHub repo).

## Mobile Performance Budgets (CRITICAL — 30 Phones on Shared Office Wi-Fi)
- Target **60 FPS on mid-range mobile phones** (iOS Safari & Android Chrome).
- **Procedural low-poly geometry only:** Build rooms, desks, cabinets, and avatars using Three.js primitives and `InstancedMesh` where repeated. No heavy `.glb` files or 4K textures. Total initial bundle < 3 MB.
- **No real-time shadows:** Use `HemisphereLight` + `DirectionalLight` without shadow maps, and flat/toon/lambert materials (`MeshLambertMaterial` or `MeshStandardMaterial` with low roughness/metalness).
- **Multiplayer throttling:** Broadcast local player `{ id, name, color, x, z, rotY, step }` at **max 8-10 Hz** (or on tap-target change) and linearly interpolate (`lerp`) remote avatars on the client.
- **No player-to-player collision:** Avatars MUST pass through each other so nobody can block doorways.

## Controls & UX
- **Isometric fixed-angle camera** (slight zoom/pan allowed, auto-follows player).
- **Tap-to-walk on mobile** (raycast onto walkable floor plane + animated destination ring); WASD / Arrow keys supported on desktop.
- **Spectator / Presenter Mode (`?host=true`):**
  - Free-panning overhead camera for projecting on the big screen.
  - Hidden **Host Control Panel** (protected by a simple PIN in `.env`) that broadcasts `phase` locks/unlocks to all connected clients (e.g., `LOBBY`, `ACT1_GIANT`, `ACT2_LEGATE`, `RECEIPT_FINALE`) so the presenter controls the pace of the talk.

## Source of Truth Docs
- Always read `docs/sop-flow.md` before implementing game state, station interactions, blockers, or the Digital Receipt.
- Always read `docs/map-zones.md` before building 3D geometry, coordinates, colors, or landmarks.
