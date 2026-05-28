# KoinX - Tax Loss Harvesting Dashboard

Welcome to the **KoinX Tax Loss Harvesting Tool**, a highly responsive, performant, and beautifully designed capital gains optimizer built using React, TypeScript, and Vanilla CSS. 

This application simulates the actual tax harvesting workflows used by digital asset investors, providing real-time projected savings, portfolio insights, interactive sorting, and simulated API lifecycles.

---

## 🚀 Getting Started

Follow these steps to run the application locally on your machine.

### 📋 Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed (v18 or higher recommended).

### 🔧 Installation

1. **Clone or Navigate to the Workspace Directory**:
   ```bash
   cd koinx
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Build for Production**:
   ```bash
   npm run build
   ```

5. **Run Lint Checks**:
   ```bash
   npm run lint
   ```
   *Both build and lint run cleanly with **0 errors and 0 warnings**.*

---

## 🔗 Backend Database Integration (Supabase)

This application is fully integrated with a **Supabase PostgreSQL database** backend (Project Reference: `qdtubddvyprdtoeqgity`). All portfolio records and capital gains structures are pulled directly from live tables rather than hardcoded client-side mocks.

### 🛢️ Database Schema
We created and seeded two core tables in the `public` schema:
1. **`capital_gains`**:
   - `id`: `SERIAL` (Primary Key)
   - `stcg_profits`: `DOUBLE PRECISION` (Short-term profits, seeded at `70,200.88`)
   - `stcg_losses`: `DOUBLE PRECISION` (Short-term losses, seeded at `1,548.53`)
   - `ltcg_profits`: `DOUBLE PRECISION` (Long-term profits, seeded at `5,020.00`)
   - `ltcg_losses`: `DOUBLE PRECISION` (Long-term losses, seeded at `3,050.00`)
2. **`holdings`**:
   - `id`: `SERIAL` (Primary Key)
   - `coin`: `TEXT` (Symbol, e.g., `'WETH'`, `'USDC'`)
   - `coin_name`: `TEXT` (Full Name)
   - `logo`: `TEXT` (Coingecko vector URL)
   - `current_price`: `DOUBLE PRECISION`
   - `total_holding`: `DOUBLE PRECISION`
   - `average_buy_price`: `DOUBLE PRECISION`
   - `stcg_balance`: `DOUBLE PRECISION` (STCG asset volume)
   - `stcg_gain`: `DOUBLE PRECISION` (Current STCG gain/loss)
   - `ltcg_balance`: `DOUBLE PRECISION` (LTCG asset volume)
   - `ltcg_gain`: `DOUBLE PRECISION` (Current LTCG gain/loss)

### 🔄 Client Mappings
The custom fetch hook in `src/services/api.ts` queries the relational PostgreSQL schemas using the official `@supabase/supabase-js` client SDK. It dynamically maps flat tables back to the highly structured, nested TypeScript interfaces expected by the React UI context.

---

## 🎨 Design System & Aesthetics
- **Premium Themes**: Implemented a modern dark interface using harmonic CSS Custom Properties in `index.css`.
- **Pre-Harvesting Card**: Styled in high-contrast dark glassmorphism representing the static baseline data.
- **After Harvesting Card**: Highlighted in an electric blue-to-indigo gradient box to denote real-time calculations.
- **Micro-Animations**: Equipped with custom keyframes (`slide-down`, `slide-up`, `fade-in`, and `pulse-glow`) for interactive buttons, badges, and the savings alert.
- **Modern Typography**: Imports Google Font **Outfit** to replace default browser sans-serifs, providing clean letter spacing and high legibility for large numerical tax balances.

---

## 🏗️ Folder Structure
```
koinx/
├── dist/                      # Production build static assets
├── public/                    # Static public assets
├── src/
│   ├── assets/                # App logos and vector graphics
│   ├── components/            # Reusable UI component modules
│   │   ├── GainsCard.tsx      # Pre and post harvesting summary cards
│   │   ├── HoldingsTable.tsx  # Dynamic sortable holdings table
│   │   └── SavingsBanner.tsx  # Glowing animated tax savings banner
│   ├── context/
│   │   └── HarvestContext.tsx # Centralized global context state provider
│   ├── services/
│   │   ├── api.ts             # Supabase database fetches (with simulated latency)
│   │   ├── mockData.ts        # Constants containing your dummy payloads
│   │   └── supabaseClient.ts  # Supabase client SDK initializer
│   ├── utils/
│   │   └── formatters.ts      # Shared currency formatting utility
│   ├── App.tsx                # Page structure, header, and guides
│   ├── index.css              # Custom Vanilla CSS design tokens & animations
│   └── main.tsx               # Main entry point
├── package.json
└── tsconfig.json
```

---

## 💡 Assumptions and Arithmetic Logic

To model Tax Loss Harvesting accurately, the following arithmetic assumptions were used:

1. **Static Baseline (Capital Gains API)**:
   - Initialized with **STCG** Profits of `70,200.88`, Losses of `1,548.53` (Net: `68,652.35`).
   - Initialized with **LTCG** Profits of `5,020.00`, Losses of `3,050.00` (Net: `1,970.00`).
   - Total Baseline Realized Gains: `70,622.35` (Net STCG + Net LTCG).

2. **Dynamic Harvesting (Checked Holdings)**:
   - When a holding is checked, its Short-Term Gain (`stcg.gain`) and Long-Term Gain (`ltcg.gain`) are added to the projected pool.
   - **Gains Logic**: If `gain > 0` (Asset has profit), it is added to the projected **profits**.
   - **Losses Logic**: If `gain < 0` (Asset is in loss), its absolute value is added to the projected **losses**.
   - Net Capital Gains are re-calculated as `Profits - Losses` for both short-term and long-term pools.

3. **Tax Savings Computations**:
   - Total projected Realised Capital Gains is the sum of Net STCG and Net LTCG.
   - **Taxable Gains Offset** = `Pre-Harvesting Realised Gains - Post-Harvesting Realised Gains`.
   - **Estimated Tax Saved** = `Taxable Gains Offset * Selected Tax Rate` (Simulated at 10%, 15%, or 30%).
   - The savings notification banner is visible **only if** the projected capital gain is lower than the baseline gain (denoting positive tax efficiency).

4. **Number Formatting**:
   - Floating-point representations: Tiny token holdings (e.g. `SOL`'s balance of `3.469e-17`) are automatically converted to scientific notation to prevent long text wraps.
   - Currency is formatted using `en-IN` locales to display values as Indian Rupees (`₹`).

---

## 🛠️ Testing Loader & Error States

We added a **Simulate API Error** switch in the navigation header of the dashboard:
1. **API Error State**: Toggle this switch to "on". It saves a flag in local storage, causing subsequent API promises to throw. Reload the page to test how the error screen handles failures gracefully and offers a interactive "Retry" experience.
2. **Skeleton Loading State**: The mock APIs are configured with an 800ms artificial network latency delay. Toggling the error switch off and refreshing allows you to preview the skeleton loaders during initial mounting.
