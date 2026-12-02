# The Daily Table Bali (Static Site)

Lightweight client-side meal prep subscription site for **shared hosting** (e.g. Mijndomein `public_html`). No Node.js, no build step, no Next.js.

## Upload to hosting

Upload **only** these files/folders:

```
the-daily-table/
├── index.html
├── configure.html
├── images/
│   └── bali-food.png      # Hero image
├── css/
│   └── styles.css
└── js/
    ├── config.js
    ├── menu-data.js
    ├── supabase-client.js
    ├── configure.js
    └── tailwind-theme.js
```

**Do not upload:** `local-admin.html`, `.next/`, `node_modules/`, or any Next.js/TypeScript source files.

Total size is well under 100 KB (excluding CDN assets loaded from the internet).

## Local kitchen dashboard

Open `local-admin.html` on your computer (keep the `js/` folder beside it):

- Fetches all orders from Supabase
- Day selector, prep list with goal multipliers, packing list with allergy flags
- Click **Refresh Orders** after new customer submissions

## Configuration

Edit `js/config.js`:

| Setting | Purpose |
|---------|---------|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Public anon key (browser-safe with RLS) |
| `BUSINESS_WHATSAPP` | Digits only, e.g. `6281234567890` |
| `PAYMENT` | Wise, Revolut, GoPay, Cash details on confirmation screen |

## Supabase setup

Table: `orders`

| Column | Type |
|--------|------|
| `id` | text (primary key) |
| `customer_name` | text |
| `whatsapp_number` | text |
| `email` | text |
| `goal` | text (`lean`, `balance`, `bulk`) |
| `days` | text[] or jsonb |
| `diet_preferences` | text[] or jsonb |
| `custom_diet_notes` | text (nullable) |
| `delivery_method` | text (`pickup`, `gosend`) |
| `status` | text (default `pending`) |
| `created_at` | timestamptz (default `now()`) |

**Row Level Security (recommended):**

- `INSERT` for `anon` on `orders` (public sign-up form)
- `SELECT` for `anon` only if you accept that anyone with the anon key can read orders — for stricter security, restrict `SELECT` to `authenticated` and use Supabase Auth in `local-admin.html` later

## Pages

| File | Description |
|------|-------------|
| `index.html` | Landing: hero, how it works, weekly menu |
| `configure.html` | 5-step plan builder → Supabase insert → payment & WhatsApp confirmation |
| `local-admin.html` | Kitchen dashboard (local use only) |

## Tech

- HTML + vanilla JavaScript
- [Tailwind CSS](https://cdn.tailwindcss.com) via CDN
- [@supabase/supabase-js](https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2) via CDN

## Customize menu

Edit `js/menu-data.js` — weekly dishes, base portions, and macro multipliers per goal.
