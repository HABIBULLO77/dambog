# Dambog — shoe store backend

Backend for **Dambog**, an online shoe store. It serves a REST API for the customer website ([dambog-react](https://github.com/HABIBULLO77/dambog-react)) and a server-rendered admin panel for the shop owner.

Built by myself, solo, from planning to implementation (Aug–Nov 2024).

## Features

**Customer API (used by the React frontend)**
- Sign up, log in and log out with JWT stored in an `httpOnly` cookie
- Member profile with image upload (Multer)
- Product list with search, sorting and pagination; product detail with unique view counting per member
- Orders: create, list my orders, update status (pause → process → finish)
- Member points and a "top users" list

**Admin panel (EJS, server-side rendered)**
- Shop-owner signup with an email verification code (Mailtrap), login with sessions stored in MongoDB
- Create products with up to 5 images, edit and change status
- View and manage users (block / activate)

## Tech stack

| Area | Tools |
|---|---|
| Language | TypeScript |
| Server | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth | JWT (`httpOnly` cookie) for customers, `express-session` + `connect-mongodb-session` for admin |
| Other | Multer (uploads), bcryptjs (password hashing), Nodemailer + Mailtrap (email), Morgan (logging), EJS |

## Architecture

```
src/
├── server.ts          # connects to MongoDB, starts the server
├── app.ts             # middleware, sessions, routers
├── router.ts          # REST API for the React app
├── router-admin.ts    # admin panel routes (EJS)
├── controllers/       # request/response handling
├── models/            # business logic (services)
├── schema/            # Mongoose schemas
├── libs/              # config, errors, enums, types, uploader
└── views/             # EJS templates for the admin panel
```

Request flow: `router → controller → service → Mongoose model`. Errors are thrown as a typed `Errors` class with an HTTP code and returned as JSON.

## Getting started

Requirements: Node.js 18+, MongoDB (local or Atlas).

```bash
git clone https://github.com/HABIBULLO77/dambog.git
cd dambog
npm install
cp .env.example .env   # then fill in your own values
npm run start:dev
```

- API: `http://localhost:3005`
- Admin panel: `http://localhost:3005/admin`

## API overview

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/member/signup` | – | Create an account |
| POST | `/member/login` | – | Log in, sets `accessToken` cookie |
| POST | `/member/logout` | ✓ | Log out |
| GET | `/member/detail` | ✓ | Current member |
| POST | `/member/update` | ✓ | Update profile (multipart, `memberImage`) |
| GET | `/member/shop` | – | Shop owner profile (shown on the home page) |
| GET | `/member/top-users` | – | Top members |
| GET | `/product/all` | – | Products (`page`, `limit`, `order`, `search`) |
| GET | `/product/:id` | optional | Product detail (counts a view when logged in) |
| POST | `/order/create` | ✓ | Create an order |
| GET | `/order/all` | ✓ | My orders |
| POST | `/order/update` | ✓ | Update an order status |

## Security notes

- Passwords are hashed with bcrypt and never returned by the API.
- The access token lives in an `httpOnly` cookie, so browser JavaScript cannot read it. In production the cookie is `secure` and `sameSite=none`.
- CORS only accepts the frontend URL(s) set in `CLIENT_URL`.
- All secrets are read from `.env` (see `.env.example`).

## What I learned

- Planning and finishing a full project alone within a fixed schedule
- Designing a layered Express app (controller / service / schema) in TypeScript
- Two auth strategies side by side: JWT cookies for the SPA and sessions for the SSR admin panel

## Roadmap

- [x] Rename leftover "restaurant" naming to "shop" (member type, unused product enums)
- [ ] Unit and API tests (Jest + Supertest)
- [ ] Deploy (Render / Railway) with MongoDB Atlas and cloud image storage
- [ ] Docker setup
