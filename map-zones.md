# 3D Map & Visual Design Spec (1 Three.js Unit = 1 Meter)

## Coordinate System
- Origin `(0, 0, 0)` is the **bottom-left interior corner** of `#09-32` (just inside the staircase/entrance corner).
- `+X` = Right (toward Boss / Accounts & HR rooms).
- `-Z` = North / Up on the floorplan (toward Operations Team & AC Ledge).
- Interior footprint of `#09-32` is approximately **11.5 m (W) x 15.0 m (D)**.
- Standard wall height: `2.6 m` (use cutaway/half-height front walls `0.6 m` on the South/East camera-facing edges so the isometric view is never blocked).

---

## Interior Zones (`#09-32` — Exact Scaled Layout)

### 1. Entrance & Staircase (West / Bottom-Left)
- **Geometry:** Staircase strip `1.64 m` wide along the far-left wall (`X: -1.64 to 0`). Main grey entrance door (`1.10 m` wide) located `2.57 m` up from the bottom wall.
- **Visual Landmarks:**
  - Signature **artificial green grass wall** framing the doorway with a glowing green **`EXIT`** sign above the grey door.
  - **Spawning Point:** Players enter here or walk out through this door onto the Exterior Walkway.

### 2. Product / Purchase / IT / Intern / Part-Time (Bottom-Left Open Area)
- **Dimensions:** `4.83 m (W) x 3.72 m (D)` just inside the entrance.
- **Furniture & Props:** 6-seater double desk cluster, bright **orange accent wall** on the left, large office photocopier/printer, stacks of blue-and-white **Lyreco A4 paper boxes**, and colleagues in **red/orange Legate polo shirts**.

### 3. Central Open Floor — Marketing & Marketing/Drafter (Center)
- **Dimensions:** Open floor `~4.51 m` wide between the left wall and Boss's room.
- **Furniture & Props:**
  - **Marketing:** 3-desk single row on the left.
  - **Marketing/Drafter:** 6-seater double desk cluster in the middle.
  - **Materials:** Light grey wood-grain vinyl flooring, white walls with **3 red CNY hanging knots**, frosted glass room dividers with **`LEGATE — Built to last`** decals, and stacked **lime-green plastic stools**.

### 4. Operations Team (Top-Right Extended Room `#09-32`) — **[SOP STATION 2]**
- **Dimensions:** `8.45 m (W) x 4.25 m (D)`. Top wall has full-length windows facing the **AC Ledge**.
- **Furniture & Props:**
  - Central 10-seater desk block (`A1-A5` top row, `A6-A10` bottom row; total `6.00 m x 1.50 m`).
  - **3 wooden cabinets** (`1.17 m` wide x `0.40 m` deep each) lined up along the left interior wall.
  - Highlighted glowing **SO Printer / Dispatch Desk** for Step 2.

### 5. Accounts & HR Room (Bottom-Right) — **[SOP STATIONS 3 & 6]**
- **Dimensions:** `5.18 m (W) x 3.61 m (D)` (entry gap `1.70 m` at top-left of room).
- **Furniture & Props:**
  - 6-seater desk cluster, dark grey flooring, tall **black-and-wood glass cabinets** along the right wall, grey 4-drawer metal filing cabinet, **orange rolling document cart**, lime-green stool, and back windows with orange Legate decals.
  - Highlighted glowing **Synergix Terminal & Invoicing Counter** for Steps 3 & 6.

### 6. Boss & Lady Boss Rooms (Middle-Right — Environmental NPCs / Easter Eggs)
- **Boss Room:** `4.13 m x 3.20 m`. Frosted glass front, dark grey floor, dark wood executive desk, **brown leather chairs**, black/wood wall shelving, framed Chinese calligraphy scrolls & Petra artwork.
- **Lady Boss Room:** `3.58 m x 3.00 m` (directly below Boss). Frosted glass front, dark grey floor, light wood-grain desk, **bright orange executive chairs**, black/wood shelving.

### 7. Storage/Tea Room, Pantry & Toilet (Top-Left — Easter Eggs)
- **Storage/Tea Room (`3.47 m` strip):** Grey textured concrete-effect wall, framed ship painting, black tea-brewing table with kettle & blue water jug, black armchair.
- **Pantry (`1.06 m x 4.45 m`):** Black Toshiba fridge with the colorful **"GENTLE REMINDER"** smiley magnet sign, white **Happie** water dispenser, wood lower cabinets, tall window.
- **Toilet (`2.05 m` wide):** White lockers outside, grey door with green **`VACANT`** hanger sign.

---

## Exterior Floating Islands (Connected Outside the Entrance Door)
Step out the grey Entrance/EXIT door onto a clean elevated walkway (`X < -2.0`) connecting 4 compact mini-diorama islands:

1. **Giant Hypermarket @ Tampines** *(South-West Island — Act 1)*: Iconic Giant green-and-yellow signage, 2 mini grocery aisles, a fresh seafood/butcher counter, and a glowing POS Cashier Lane.
2. **Sales / Field Counter** *(West Island — SOP Step 1)*: Compact showroom booth displaying a mini Invisible Grille & Ultrazip Blind frame + Salesperson NPC holding a tablet.
3. **Warehouse / Production** *(North-West Island — SOP Step 4)*: Industrial roller shutter, yellow-and-black floor striping, fabrication workbench, and stacked grille frames.
4. **Reno Jobsite (HDB Unit)** *(Far-West Island — SOP Step 5)*: Unfinished concrete floor, paint buckets, ladder, newly installed grille/blind, and a giant floating **WhatsApp e-DO phone icon**.

---

## Color Palette (Hex Reference)
- **Office Vinyl Floor:** `#B8BCC0` (light grey wood-grain)
- **Private Room Floor (Boss / Lady Boss / Accounts):** `#7A7E82` (dark grey)
- **Walls:** `#F4F4F2` (matte white)
- **Signature Grass Wall:** `#3B7A28`
- **Signature Orange Accent Wall & Chairs:** `#E67E22`
- **Legate Polo Shirts (NPCs):** `#E53935` (red) & `#FB8C00` (orange)
- **Lime-Green Stools (Easter Egg):** `#9CCC3C`
- **Giant Hypermarket Accent:** `#2E7D32` (green) & `#FDD835` (yellow)
