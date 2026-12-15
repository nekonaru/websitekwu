# KWU - Campus Store

A campus store website with two transaction paths: **B2C** (catalog, cart, checkout) and **B2B** (wholesale quote requests / RFQ), plus an admin dashboard and the Asisten KWU chatbot.

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router, Turbopack) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) v4 (design tokens)
- [Supabase](https://supabase.com/) PostgreSQL + Supabase Auth
- [Zod](https://zod.dev/) for schema validation on the backend
- [lucide-react](https://lucide.dev/) for icons

## Folder structure (summary)

```
src/
  app/                    # Next.js App Router routes
    page.tsx              # Home
    katalog/              # Product catalog (category filter, search, pagination)
    produk/[slug]/        # Product detail
    keranjang/            # Cart (context + localStorage)
    checkout/             # B2C checkout
    pesanan-saya/         # User order history
    login/ register/      # Supabase authentication
    profil/               # User profile
    business/rfq/new/     # RFQ form (B2B)
    business/rfq/confirmation/[rfqNumber]/  # RFQ confirmation
    admin/                # Admin dashboard
    admin/products/       # Manage products and stock
    admin/rfqs/           # Manage RFQs and quotations
    admin/orders/         # Manage orders
    api/products/         # Public catalog
    api/produk/[slug]/    # Product detail
    api/orders/           # Create B2C orders
    api/my/orders/        # The signed-in user's orders
    api/rfqs/             # Create and manage RFQs
    api/quotations/       # Quotations and conversion to orders
    api/admin/            # Admin endpoints (products, orders, RFQ)
    api/chat/             # Asisten KWU chatbot endpoint
  components/
    layout/               # Header, Footer
    business/             # RfqForm
    chat/                 # KwuChatbot (Asisten KWU)
  contexts/
    cart-context.tsx      # Global cart state
  lib/
    format.ts             # formatRupiah, formatDate, slugify, getErrorMessage
    data.ts               # Sample (mock) data as fallback
    supabase.ts           # Supabase clients (browser, server, service-role)
  services/
    product.service.ts    # Product service layer
    order.service.ts      # Order service layer
    rfq.service.ts        # RFQ service layer
    quotation.service.ts  # Quotation service layer
  types/
    rfq.ts                # RFQ data types
supabase/
  migrations/             # Table schema for RFQs, orders, and products
```

## Running locally (development)

1. Copy `.env.example` to `.env.local` and fill in the relevant values.
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000`.

## Supabase configuration (backend)

Create a Supabase database, then run every migration in `supabase/migrations/` in order.

The practical way is the bundled script (needs a personal access token from the Supabase dashboard):

```bash
export SUPABASE_ACCESS_TOKEN="sbp_xxx"
export SUPABASE_PROJECT_REF="your-project-ref"
npm run migrate
```

Alternatively, run each `.sql` file in `supabase/migrations/` in the Supabase SQL Editor, in order:

- `001_create_rfq_tables.sql` (RFQ, RFQ items, status history, quotations)
- `002_create_orders_tables.sql` (orders and order items)
- `003_create_products_tables.sql` (products and categories)

Values that must be set in `.env.local` (never commit them to the repository):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)

For AI (chatbot), fill these on the backend only (never in the browser):

- `AI_PROVIDER`
- `AI_API_KEY`
- `AI_MODEL`

Official store contact (optional, used on the Contact page):

- `NEXT_PUBLIC_KWU_EMAIL`
- `NEXT_PUBLIC_KWU_TELEPON`
- `NEXT_PUBLIC_KWU_ALAMAT`

## Available commands

| Command | Description |
|----------|------------|
| `npm run dev` | Run the development server |
| `npm run build` | Production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check TypeScript |
| `npm test` | Run unit tests |
| `npm run migrate` | Run database migrations to Supabase |

GitHub CI runs lint, typecheck, unit tests, build, and the production dependency audit on every push to `master`, every `v*` tag push, and every pull request (`.github/workflows/ci.yml`).

## Implementation notes

- Interface language: Indonesian.
- Operating timezone: Asia/Jakarta.
- Pages that need dynamic data load it on the client through API routes so the build does not depend on a database connection.
- Sample data in `src/lib/data.ts` is only a fallback when Supabase is not configured.
- KWU provides no delivery or pickup service, so no shipping cost or schedule is shown.
- The Supabase service-role key is never included in the browser bundle.

## Open items

- The RLS migration needs `raw_auth_meta_data.role` filled in for admins through Supabase Auth.
- The admin role has no separate user management page yet.
- The chatbot API uses a rule-based fallback when `AI_PROVIDER`, `AI_API_KEY`, or `AI_MODEL` is not set.
- Responsiveness, accessibility, and security testing still need to be done on real devices.
- A data retention policy must be set together with the campus operator.

## Security

- Secrets and service-role keys live only on the server or in environment variables.
- Every data-changing endpoint is validated on the backend with Zod.
- Real secrets are never stored in the repository.
