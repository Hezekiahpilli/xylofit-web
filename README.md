# 🏋️ Xylofit Web — Next.js E-Commerce Storefront

The customer-facing web storefront for the Xylofit fitness apparel platform. Built with Next.js 14, Tailwind CSS, and Zustand.

## Tech Stack

- **Framework**: Next.js 14 (App Router, Server Components)
- **Styling**: Tailwind CSS with custom design system
- **State**: Zustand (auth + cart with optimistic updates)
- **API**: Axios with JWT interceptor
- **Animations**: Framer Motion + CSS keyframes
- **Payments**: Stripe.js
- **Icons**: Lucide React

## Pages

| Page | Route | Features |
|------|-------|----------|
| Home | `/` | Hero banner, category grid, trending carousel, new arrivals, sale banner |
| Products | `/products` | Search, sidebar filters (category/size/sale), sort dropdown, pagination |
| Product Detail | `/product/[id]` | Image gallery, color/size picker, qty selector, similar products, perks |
| Cart | `/cart` | Full page cart with qty stepper, order summary, free shipping progress |
| Checkout | `/checkout` | Address picker, payment card, order summary, confirmation screen |
| Orders | `/orders` | Order history with status badges, item previews, tracking |
| Login | `/auth/login` | Email/password, social auth buttons, error handling |
| Signup | `/auth/signup` | Name/email/password, strength indicator |
| Profile | `/profile` | Account info, menu navigation, sign out |

## Quick Start

```bash
# 1. Clone
git clone https://github.com/Hezekiahpilli/xylofit-web.git
cd xylofit-web

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# Edit .env — set NEXT_PUBLIC_API_BASE_URL to your backend

# 4. Make sure the backend is running (see xylofit repo)

# 5. Start the dev server
npm run dev

# 6. Open http://localhost:3000
```

## Project Structure

```
xylofit-web/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Homepage (server component)
│   ├── products/page.tsx   # Product listing + search
│   ├── product/[id]/       # Product detail
│   ├── cart/page.tsx       # Shopping cart
│   ├── checkout/page.tsx   # Checkout flow
│   ├── orders/page.tsx     # Order history
│   ├── auth/login/         # Login
│   ├── auth/signup/        # Registration
│   └── profile/page.tsx    # User profile
├── components/
│   ├── layout/             # Header, Footer, Providers
│   ├── product/            # ProductCard
│   └── cart/               # CartDrawer
├── lib/
│   ├── api.ts              # Axios client + all API modules
│   └── stores.ts           # Zustand stores (auth, cart)
└── types/index.ts          # TypeScript interfaces
```

## Related Repos

- **Backend API**: [github.com/Hezekiahpilli/xylofit](https://github.com/Hezekiahpilli/xylofit)
- **Mobile App**: [github.com/Hezekiahpilli/xylofit-mobile](https://github.com/Hezekiahpilli/xylofit-mobile)
