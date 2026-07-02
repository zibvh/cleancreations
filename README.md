# Clean Creations — Restaurant Website

A full-stack restaurant website: Node.js + Express backend, MongoDB database,
and a hand-built HTML/CSS/JS front end (no framework, no build step). The
owner can log in to `/admin` and edit almost everything — text, hours, menu,
photos — without touching code.

## Pages

- **Home** (`/`) — hero, highlights, hours/location teaser, gallery preview, reservation CTA
- **Menu** (`/menu`) — full menu grouped by category, with dietary-tag filters
- **About** (`/about`) — story, values, hours, location
- **Gallery** (`/gallery`) — full photo grid with lightbox
- **Reservations** (`/reservations`) — booking form, saved to the database
- **Contact** (`/contact`) — contact form, saved to the database
- **Admin** (`/admin`) — staff login + dashboard to edit content, menu, gallery, and view reservations/messages

## Tech stack

- Backend: Node.js, Express
- Database: MongoDB (via Mongoose)
- Auth: JWT stored in an httpOnly cookie, passwords hashed with bcrypt
- Frontend: plain HTML/CSS/JS (fast, no build tooling required)
- Hosting: built for [Render](https://render.com), works anywhere Node runs

## Run it locally

1. Install [Node.js 18+](https://nodejs.org) if you don't have it.
2. Get a free MongoDB database at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) — create a free cluster, a database user, and copy the connection string.
3. In this folder, copy `.env.example` to `.env` and fill in:
   - `MONGODB_URI` — your Atlas connection string
   - `JWT_SECRET` — any long random string
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` — the login you'll use at `/admin` (created automatically on first run)
4. Install dependencies and start the server:
   ```
   npm install
   npm start
   ```
5. Visit `http://localhost:3000`. Log in at `http://localhost:3000/admin` with the admin email/password from your `.env`.

The first time it runs, the server automatically creates your admin account
and fills the site with starter content and a sample menu so nothing is
ever blank — edit or delete any of it from the dashboard.

## Deploying to Render (with your domain)

1. Push this project to a GitHub repository.
2. In Render, choose **New > Web Service**, connect the repo. Render will detect `render.yaml` automatically (build: `npm install`, start: `npm start`).
3. Add the environment variables when prompted: `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (`JWT_SECRET` is generated for you).
4. Once deployed, go to your Render service's **Settings > Custom Domains** and add `cleancreations.online`. Render will give you a DNS record to add at your domain registrar (usually a CNAME or A record) — add that record wherever the domain was purchased, and Render issues a free SSL certificate automatically.

## Editing the site day-to-day

Everything editable lives behind `/admin`:

- **Site Content tab** — restaurant name, tagline, hero image, about text/image, address, phone, email, hours
- **Menu tab** — add, hide, or delete dishes; each has a name, description, price, category, and dietary tags
- **Gallery tab** — add or remove photos by pasting an image URL (upload photos to a free host like [Cloudinary](https://cloudinary.com) or [imgbb](https://imgbb.com) and paste the link here)
- **Reservations tab** — see every booking request, mark it confirmed/cancelled, or delete it
- **Messages tab** — see everything submitted through the Contact form

No code changes or redeployment are needed for any of this — changes save straight to the database and appear on the live site immediately.

## Replacing the starter photos

Starter placeholder images live in `public/images/`. Swap in real photos with
the same filenames (`hero.jpg`, `dish-1.jpg`, `dish-2.jpg`, `dish-3.jpg`,
`about.jpg`) before launch, or set new image URLs directly from the Admin
dashboard.

## Project structure

```
clean-creations/
├── server.js              # Express app entry point
├── config/
│   ├── db.js               # MongoDB connection
│   └── seed.js             # creates first admin + starter content/menu
├── models/                 # Mongoose schemas (Content, MenuItem, Reservation, Message, Admin)
├── routes/                 # Express API routes
├── middleware/auth.js       # JWT cookie auth guard for admin routes
├── public/                 # everything served to the browser
│   ├── *.html               # one file per page
│   ├── css/style.css
│   ├── js/                  # per-page JS + main.js (shared content loader)
│   └── images/
├── render.yaml              # Render deployment blueprint
└── .env.example
```
