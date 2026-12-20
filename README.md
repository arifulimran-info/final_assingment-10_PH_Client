# CaterPro – Catering Service Management Platform (Client)

CaterPro connects customers with verified catering businesses. Customers browse fixed-price catering packages, request their event date, track progress, and pay the full amount only after the catering service has been completed.

Live Client Link: https://clientfinalassingment10.vercel.app
Live Server Link: https://serverfristfinalassingment10.vercel.app
Repo Client Link: https://github.com/arifulimran-info/final_assingment-10_PH_Client
Repo Server Link: https://github.com/arifulimran-info/frist-final-assingment-10-PH-server

Admin Email: admin@email.com
Admin Password: Aa123456789
Manager Email: manager@email.com
Manager Password: Aa123456789

## Purpose
Replace scattered phone calls and chats with one organised platform for discovering caterers, comparing packages and menus, booking events, managing event progress and paying securely after service.

## Key features
- Three roles with separate dashboards: **Admin**, **Catering Manager**, **Customer** (role-based access control)
- BetterAuth (MongoDB adapter): email/password and Google login, JWT for the Express API, self-assigned roles blocked
- Package browsing with backend search, category and price filters, sorting and pagination
- Package details with the full menu (menu items live inside each package)
- Booking request flow: Pending → Confirmed → Preparation → In Progress → Completed
- Pay-after-service model: total is calculated by the server; payment unlocks only after Completed
- Stripe Checkout payment with backend verification and payment history
- CaterPro Assistant: Gemini-powered chatbot grounded in real package data
- Dashboards with charts (monthly revenue, status distribution, popular packages) from MongoDB aggregations
- In-app notifications, toasts, loading skeletons, 404 and unauthorized pages, responsive layout
- Reviews and testimonials, Framer Motion (Motion) animations

## Tech stack
Next.js 15 (App Router) · TypeScript · Tailwind CSS · BetterAuth · MongoDB · Motion · Recharts

## npm packages used
`next`, `react`, `react-dom`, `better-auth`, `mongodb`, `motion`, `recharts`, `react-hot-toast`, `lucide-react`, `clsx`, `tailwindcss`, `postcss`, `autoprefixer`, `typescript`

## Getting started
```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev
```

### Environment variables
| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express server URL |
| `NEXT_PUBLIC_APP_URL` | This client's public URL |
| `BETTER_AUTH_SECRET` | Long random secret for BetterAuth |
| `BETTER_AUTH_URL` | Same as the client's public URL |
| `MONGODB_URI`, `MONGODB_DB` | MongoDB connection (same database as the server) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |

Google OAuth redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google`

## Deployment (Vercel)
1. Import the repo, add all environment variables above.
2. Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the Vercel URL.
3. Add the Vercel URL to the Google OAuth authorized origins and redirect URIs.
4. In MongoDB Atlas allow network access from anywhere (`0.0.0.0/0`).
