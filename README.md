# Milk Tea POS

A re-write of a college group project, this time developed alone.

## Features
### Current
   - Add, edit, see, and read menu
### Future
   - A transaction page for ordering
   - Page to view all orders
   - A page to view earnings
   - A log in page to access every feature
   - Dashboard for general information

## Navigation

```
milk-tea-pos/
├── backend/                      # REST API (Hono + Drizzle ORM + PostgreSQL)
│   ├── public/
│   │   └── images/               # Uploaded flavor/add-on images (served at /images/*)
│   ├── src/
│   │   ├── db/                   # Database connection and schema
│   │   ├── routes/               # Where API interacts
│   │   ├── services/             # Backend logic
│   │   ├── utils/                # General utility unrelated to specific tables
│
├── frontend/                     # POS client (React 19 + Vite + Tailwind v4 + shadcn/ui)
│   ├── public/
│   │   └── images/               # images available for public
│   ├── src/
│   │   ├── assets/
│   │   │   ├── icons/            # Sidebar icons (Account, Dashboard, Menu, Order, Receipt, Sales)
│   │   ├── components/           # Reusable UI components
│   │   ├── hooks/                # Custom React hooks for data fetching and UI state
│   │   ├── layouts/              # Page shells (sidebar + header)
│   │   ├── lib/                  # Shared helpers
│   │   ├── pages/                # Route-level pages
│   │   ├── utils/                # Other general helpers
```
