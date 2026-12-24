# EstateFlow

A client demonstration of real estate discovery and agency workflows. **Only the public landing page is implemented.** The backend directory contains npm manifests and a placeholder test script. There is no server, database connection, authentication or dashboard yet.

## Run locally

Use Node.js and npm. From the repository root run the following commands.

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. No environment file is needed. Use `npm run build` for TypeScript checks and production assets, `npm run lint` for ESLint and `npm run preview` to serve an existing build. There is no frontend test script.

## Try the landing page

- Choose Rent and Miami, then search for Casa Verde. Choose House with the same filters to see the empty state. Clear filters to restore all four listings.
- Browse by category or lifestyle, rotate listings, save a favorite, open property guidance, read the testimonial, expand article tips and explore the FAQ.
- Try the mobile menu and Escape, keyboard skip link and visible focus controls. The responsive hero, readable labels, lazy-loaded section photos, metadata and branded icon retain the original visual identity.

Search and favorites use local page state. Category and lifestyle buttons start a new browse filter. Reloading clears selections. Listings, ratings, contact details and client counts are illustrative. Sell and property inquiries lead to a mail draft with a reserved demo address. Nothing is sent by EstateFlow. Newsletter preview checks email format only. Unconfigured account, legal and social destinations are hidden.

[App.tsx](frontend/src/App.tsx) composes [the sections](frontend/src/components/). [search.ts](frontend/src/search.ts) shares category and price rules. The existing supplied assets remain in frontend/src/assets.

## Proposed next phases

Read [PRD.md](PRD.md) for scope, role matrix, seed scenarios, data model, endpoints and acceptance tests. [REQ.md](REQ.md) lists setup and business defaults. [.env.example](.env.example) is a proposed server template only.

After owner approval, use one Express application with Mongoose and MongoDB, bcrypt password hashes, JWT sessions and scoped permissions. Build five dashboards with reusable Tailwind components and Recharts. Connect inventory, inquiries, sales, rentals and payments, then attendance, leave and tasks. Verify the linked demo accounts and rehearse the seeded workflows. Cloudinary uploads are optional. External delivery, payment processing and AI are deferred.
