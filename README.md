# Clean Creations — Order & Subscription Platform

A full-stack "we cook, you eat" website: user accounts, an online + in-store
menu with allergen counts and per-size macros, meal detail pages, cart and
checkout (checkout requires being logged in), weekly meal subscriptions,
a blog, and an admin dashboard to manage all of it.

Stack: Node.js + Express, MongoDB (Mongoose), JWT auth in an httpOnly cookie,
plain HTML/CSS/JS front end (no build step, no framework).

## Pages

- **Home** (`/`) — hero, featured meals, blog teaser
- **Menu** (`/menu`) — toggle between Online and In-Store menus, grouped by category, allergen count shown on every meal
- **Meal detail** (`/meal?slug=...`) — image gallery, size selector, live calories/macros per size, ingredients, allergens, add to cart
- **Cart** (`/cart`) — stored in the browser, edit quantities, remove items
- **Checkout** (`/checkout`) — **requires login**; guests are prompted to log in or sign up before they can place an order
- **Login / Signup** (`/login`, `/signup`) — account creation and auth
- **My Account** (`/account`) — order history, manage/pause/cancel subscriptions, edit profile — **requires login**
- **Subscriptions** (`/subscriptions`) — weekly plans, pick your meals for the week, subscribe — **requires login to confirm**
- **Blog** (`/blog`, `/post?slug=...`) — list and detail pages
- **Admin** (`/admin`) — staff login; manage meals (incl. sizes/macros/allergens/images), blog posts, view & update orders, view subscriptions, manage subscription plans

## How the "requires login" checkout works

Anyone can browse the menu and build a cart (stored in the browser). The
`/api/orders` and `/api/subscriptions` endpoints are protected by a
`requireAuth` middleware that checks for a valid session cookie — if someone
tries to check out without logging in, the API returns a 401 and the
checkout/subscription pages redirect them to log in or create an account
first, then bring them back.

## Run it locally

1. Install [Node.js 18+](https://nodejs.org).
2. Create a free MongoDB database at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) — free cluster, a database user, and copy the connection string.
3. Copy `.env.example` to `.env` and fill in:
   - `MONGODB_URI` — your Atlas connection string
   - `JWT_SECRET` — any long random string
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` — the staff login for `/admin` (created automatically on first run)
4. Install dependencies and start:
   ```
   npm install
   npm start
   ```
5. Visit `http://localhost:3000`. Staff dashboard: `http://localhost:3000/admin`, log in with your admin email/password.

On first run the server automatically creates your admin account and fills
the site with starter meals, subscription plans, and blog posts so nothing
is ever blank.

## Deploying to Render

1. Push this project to a GitHub repository.
2. In Render: **New > Web Service**, connect the repo — Render detects `render.yaml` automatically.
3. Add environment variables when prompted (`MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`; `JWT_SECRET` is generated for you).
4. Once deployed, add your custom domain under **Settings > Custom Domains** and point your registrar's DNS at Render as instructed. Render issues free SSL automatically.

## Managing the site day-to-day (via `/admin`)

- **Meals tab** — add a meal with name, category, description, images, allergens, ingredients, tags, and one or more sizes (each size has its own price, calories, and protein/carbs/fat) — this is what powers the allergen badges and macro display on the meal page. Hide or delete meals anytime.
- **Blog tab** — write and publish/unpublish posts.
- **Orders tab** — see every order with customer info and update its status (received → preparing → ready → completed).
- **Subscriptions tab** — see every active/paused/cancelled subscription.
- **Plans tab** — add or remove weekly subscription plans (meals/week + price).

No code changes or redeploys needed for any of this.

## Project structure

```
cleancreations-eats/
├── server.js
├── config/
│   ├── db.js
│   └── seed.js           # creates admin + starter meals/plans/blog posts
├── models/                # User, Meal, Order, Plan, Subscription, BlogPost
├── routes/                # Express API routes
├── middleware/auth.js      # requireAuth + requireAdmin (JWT cookie)
├── public/
│   ├── *.html              # one file per page
│   ├── partials/           # header.html / footer.html, injected via JS
│   ├── css/                # style.css (design system) + app.css (page components)
│   ├── js/                 # main.js (shared: cart, auth state, partials) + per-page JS
│   └── images/
├── render.yaml
└── .env.example
```
