# Legate SOP World (T-Space #09-32 & Giant Hypermarket)

Interactive 3D multiplayer walkthrough built for Legate Enterprise Pte Ltd (~30 concurrent players on mobile/desktop).

## Quick Setup
1. **Unzip & Upload to GitHub:** Create a **Private** repo named `legate-sop-world` and upload all files from this starter pack.
2. **Add Local Reference Photos:** Drop your `#09-32` floorplan PDFs and office photos into the `reference/` folder on your computer. (It is listed in `.gitignore` so private photos stay off GitHub.)
3. **Configure Supabase Realtime (Free):**
   - Create a free project at https://supabase.com (select **Singapore** region).
   - Copy your **Project URL** and **anon public key** from Project Settings -> API.
   - Duplicate `.env.example` -> `.env` and paste your keys.
4. **Build with Kiro, Antigravity & Codex:**
   - **Kiro:** Prompt it to read `AGENTS.md`, `docs/sop-flow.md`, and `docs/map-zones.md` to generate the Vite + React + Three.js + Supabase spec and starter scaffold.
   - **Antigravity:** Build and visually iterate on the 3D `#09-32` interior and exterior islands using `docs/map-zones.md` and your local `reference/` photos.
   - **Codex:** Implement isolated modules (Supabase Broadcast/Presence hook, 3 SOP blocker modals, thermal Digital Receipt, and `?host=true` presenter controls).
5. **Deploy on Vercel:** Import your private GitHub repo into https://vercel.com, add the 3 environment variables from `.env`, and click **Deploy**.
