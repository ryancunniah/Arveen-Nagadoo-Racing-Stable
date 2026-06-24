# 🏇 Arveen Nagadoo Racing — Stable Manager

Black · Yellow · White brand theme throughout.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run `supabase-schema.sql` in your Supabase SQL Editor (creates all 5 tables).

3. Add your Supabase credentials to `.env.local`:
   ```
   REACT_APP_SUPABASE_URL=https://xxxx.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=eyJ...
   ```
   Get these from: Supabase Dashboard → Settings → API

4. Start the app:
   ```bash
   npm start
   ```

5. Open http://localhost:3000 and login with:
   - Username: `admin`
   - Password: `admin123`

## Public Check-in Form
Share this URL with race day guests:
```
http://localhost:3000?page=checkin
```

## Project Structure
```
src/
├── App.js              # Sidebar, routing, logo
├── constants.js         # Brand colours, dropdown options
├── supabase.js          # Supabase client
├── components/UI.js     # Shared components (Badge, Input, Modal, Table...)
└── pages/
    ├── Dashboard.js
    ├── HorsesPage.js     # Horse list/profile cards
    ├── OwnersPage.js
    ├── ExpensesPage.js
    ├── StocksPage.js
    ├── CheckinsPage.js   # Admin view + public link
    ├── PublicCheckin.js  # Guest-facing form (?page=checkin)
    └── LoginPage.js

public/
└── logo.jpg              # Arveen Nagadoo Racing logo
```

## Customisation
- Brand colours → `src/constants.js` → `COLORS`
- Logo → replace `public/logo.jpg`
- Admin password → `src/pages/LoginPage.js`
