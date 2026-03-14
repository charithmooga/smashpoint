# SmashPoint

Tennis racket stringing service app. Customers submit orders online, track status in real-time, and get email notifications. Admins manage everything from a dashboard.

**Stack:** Next.js 15 &middot; Supabase &middot; Resend &middot; Tailwind CSS 4 &middot; TypeScript

---

## Go-Live Checklist

Complete these steps in order to get the app running in production.

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Pick a region close to your users
3. Save the database password somewhere safe

### 2. Run the Database Migration

1. In your Supabase dashboard, go to **SQL Editor**
2. Paste the contents of `supabase/migrations/001_initial_schema.sql`
3. Click **Run**

This creates:
- `orders` table with all fields (customer info, racket details, string preferences, pricing, timestamps)
- `status_history` table for audit trail
- Trigger to auto-generate tracking codes (e.g. `STR-A7K2`)
- Trigger to log every status change
- Row-Level Security policies
- Indexes for performance
- Realtime enabled on the `orders` table

### 3. Enable Realtime

1. In Supabase dashboard, go to **Database > Replication**
2. Confirm the `orders` table is listed under **supabase_realtime** publication
3. If not, toggle it on (the migration should have done this already)

### 4. Create an Admin User

1. In Supabase dashboard, go to **Authentication > Users**
2. Click **Add user > Create new user**
3. Enter the admin email and a strong password
4. Check **Auto Confirm User**
5. Click **Create user**

This is the account you'll use to log in at `/admin/login`.

### 5. Set Up Resend (Email)

1. Sign up at [resend.com](https://resend.com)
2. Go to **API Keys** and create a new key
3. To send from your own domain (recommended for production):
   - Go to **Domains** and add your domain
   - Add the DNS records Resend provides (SPF, DKIM, DMARC)
   - Wait for verification (usually a few minutes)
   - Update the `from` address in `src/lib/email/send.ts` to use your domain
4. For testing, the default `onboarding@resend.dev` sender works (delivers only to the account owner's email)

### 6. Set Environment Variables

Copy the example file:

```bash
cp .env.local.example .env.local
```

Fill in the values:

```env
# Supabase — find these in Project Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...          # anon/public key
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...               # service_role key (keep secret)

# Resend — from your Resend dashboard
RESEND_API_KEY=re_xxxxxxxxxxxx

# App — your production URL (no trailing slash)
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

> **Where to find Supabase keys:** Dashboard > Project Settings > API. The `anon` key is the public one. The `service_role` key is the secret one (never expose client-side).

### 7. Deploy to Vercel

1. Push your code to GitHub (already done)
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import the `charithmooga/smashpoint` repository
4. Add all 5 environment variables from step 6 under **Environment Variables**
5. Click **Deploy**

Vercel auto-detects Next.js and configures everything. Your app will be live at `your-project.vercel.app`.

**Custom domain (optional):**
- In Vercel project settings > Domains, add your domain
- Point your DNS to Vercel (CNAME or A record as instructed)
- Update `NEXT_PUBLIC_APP_URL` to your custom domain

### 8. Verify Everything Works

Run through this end-to-end test:

1. **Submit an order** at `/submit` — fill the form, submit, get a tracking code
2. **Check email** — confirmation email should arrive with the tracking code
3. **Track the order** at `/track` — enter the tracking code, see the status stepper
4. **Log in as admin** at `/admin/login` — use the credentials from step 4
5. **Update order status** — click the order, change status to "In Progress"
6. **Check email again** — status update email should arrive
7. **Check realtime** — open the tracking page in another tab, change status from admin, tracking page should update live without refresh
8. **Set to "Ready for Pickup"** — another email should arrive

---

## Local Development

```bash
# Install dependencies
npm install

# Set up environment (fill in your keys)
cp .env.local.example .env.local

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── submit/page.tsx             # Order intake form
│   ├── track/page.tsx              # Order tracking (realtime)
│   ├── admin/
│   │   ├── page.tsx                # Admin dashboard
│   │   └── login/page.tsx          # Admin login
│   └── api/
│       ├── orders/
│       │   ├── route.ts            # POST — create order
│       │   └── [trackingCode]/     # GET — lookup by tracking code
│       └── admin/orders/
│           ├── route.ts            # GET — list orders (admin)
│           └── [id]/route.ts       # PATCH — update order (admin)
├── components/
│   ├── ui/                         # Reusable primitives (button, input, etc.)
│   ├── order-form.tsx              # Submit form
│   ├── status-stepper.tsx          # Visual progress bar
│   ├── order-table.tsx             # Admin data table
│   └── order-detail-panel.tsx      # Admin order slide-out
├── lib/
│   ├── supabase/                   # Supabase client helpers
│   ├── email/                      # Resend templates and send helpers
│   ├── validations.ts              # Zod schemas
│   ├── constants.ts                # Statuses, brands, gauges
│   └── utils.ts                    # Formatting helpers
└── middleware.ts                   # Admin route protection
```

---

## Order Status Workflow

```
Received → In Progress → Strung → Ready for Pickup → Picked Up
```

- **Received** — order submitted, confirmation email sent
- **In Progress** — admin started stringing, email sent to customer
- **Strung** — stringing complete, quality check
- **Ready for Pickup** — email sent to customer with shop details
- **Picked Up** — order complete, archived

Emails are sent automatically on status changes to In Progress, Strung, and Ready for Pickup.

---

## Updating the Email Sender Address

The default sender is `onboarding@resend.dev` (Resend's test sender). For production:

1. Verify your domain in Resend
2. Edit `src/lib/email/send.ts`
3. Change the `from` field in both functions:

```typescript
from: "SmashPoint <orders@yourdomain.com>",
```
