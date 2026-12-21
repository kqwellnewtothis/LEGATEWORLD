# Legate Order-to-Cash SOP & Game Loop

## Core Message
**Cash flow is a relay race, not just Accounts' job.**
Just like shopping at **Giant Hypermarket @ Tampines**, a sale is not complete when the customer says yes — it is only complete when every handoff (Sales -> Ops -> Accounts -> Production -> Install/e-DO -> Invoice) is executed cleanly so cash lands in the bank.

---

## Act 1: Warm-Up — Giant Hypermarket @ Tampines (Outside Island)
Quick 60-second mental model warm-up before entering the office:
1. **Order Slip (Counter):** Pick a custom-cut item (e.g., sliced salmon for Friday).
2. **Cashier Deposit Stamp:** Pay deposit at POS -> slip stamped **PAID**.
3. **Back Kitchen:** Kitchen only prepares once stamped.
4. **Doorstep Photo + Official Giant Receipt:** Proof of delivery + final receipt closes the register.

---

## Act 2: The 6-Step Legate SOP Walkthrough

Each player carries a visible **Job Folder** badge in their HUD tracking their current stage (`0` to `6`) and collected documents (`SO`, `SYNERGIX_OK`, `WO`, `SIGNED_EDO`, `DRAWINGS`, `INVOICE`).

| Step | Station Location | Legate SOP Action | Giant Hypermarket Analogy | Interactive Mechanic / Blocker |
| :--- | :--- | :--- | :--- | :--- |
| **1. Sales Order (SO)** | **Sales Counter** *(Outside Door)* | Salesperson creates the **Sales Order (SO)**. | Counter staff prints the custom order ticket. | Tap to collect `SO` + `Drawings`. |
| **2. Print SO (2-3 Days)** | **Operations Team** *(#09-32 Top-Right)* | Ops prints SOs with installation dates **2-3 days away**, then passes to Accounts. | Checking Friday's pickup schedule before sending to cashier. | Tap printer/desk to print the `SO` packet. |
| **3. Deposit & Synergix** | **Accounts & HR** *(#09-32 Bottom-Right)* | Accounts verifies **deposit payment**, submits SO in **Synergix**, and returns it to Ops. | Cashier scans ticket into POS and stamps **PAID**. | **BLOCKER 1 (Synergix Gate):** If player tries to go to Warehouse before Accounts verifies deposit, block with: *"No Deposit / Not in Synergix — Production Can't Start!"* |
| **4. WO & Fabrication** | **Warehouse / Production** *(Outside Door)* | Ops submits **Work Order (WO)**. Production fabricates finished goods and alerts Ops for DO. | Back kitchen cuts & packs the order, then rings the bell. | Quick 2-second progress bar ("Fabricating...") -> grants `Finished Goods + e-DO`. |
| **5. Install & e-DO Chase** | **Reno Jobsite** *(Outside Door)* | Ops installs on-site. Owner is usually not present (reno site), so Ops sends **e-DO via WhatsApp** for signature & acknowledgement. | Giant drops groceries at HDB door and WhatsApps a photo for confirmation. | **BLOCKER 2 (3-Attempt Chase):** Mini-modal simulating WhatsApp. Player taps through **3 follow-up attempts** (Ops + Salesperson). Show branch outcome: *Signed* (proceed) vs. *No Reply after 3 Attempts -> Void Warranty & LOD (Letter of Demand)*. |
| **6. Full Doc Set & Invoice** | **Accounts & HR** *(#09-32 Bottom-Right)* | Ops hands over **Full Set (SO + Signed DO + Drawings)** to Accounts. Accounts creates **Invoice** (and sends e-copy via Sales if customer requests). | Cashier matches slip + signed delivery + payment to print the official **Giant Receipt**. | **BLOCKER 3 (Incomplete Packet):** Player must tap/submit all 3 docs (`SO` + `Signed e-DO` + `Drawings`). Unlocks final **Legate Digital Receipt**. |

---

## Finale: The Legate Digital Receipt (Mobile Takeaway)
Upon completing Step 6, open a styled, screenshot-friendly **thermal-printer-style receipt modal** on the user's phone:
- **Header:** `LEGATE ENTERPRISE PTE LTD` / `T-Space @ Tampines #09-32` / `(Giant SOP Edition)`
- **Player Name & Timestamp**
- **Line Items:** All 6 completed checkpoints (`[v] SO Created`, `[v] Deposit & Synergix`, `[v] WO Fabricated`, `[v] e-DO Signed (3-Attempt Rule)`, `[v] Full Doc Set Bundled`, `[v] Invoice Issued`)
- **Footer Takeaway:** *"Clean handoffs = Cash in the bank."*
- **Action:** "Save / Screenshot Receipt" button + live counter of how many colleagues have finished.
