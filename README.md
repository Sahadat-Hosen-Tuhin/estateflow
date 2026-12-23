# EstateFlow

EstateFlow is a real-estate property discovery and management platform in development. The current application is a responsive frontend landing page; the backend and business-management features described below are planned product scope, not implemented services.

## Current frontend

The frontend is built with React, TypeScript, Vite, and Tailwind CSS. The current page includes:

- Responsive header with desktop navigation and a mobile menu.
- Hero section with Buy / Rent / Sell / New Launch tabs and location, property type, price, and room selectors.
- Featured property card and a property-listing section with sample property cards, category filters, carousel controls, and save buttons.
- Property-finding guidance and lifestyle categories for houses, apartments, and offices.
- Testimonial, blog/article carousel, FAQ accordion, contact form, and footer with contact details, navigation, and social links.
- Responsive layouts and supplied visual assets throughout the page.

### Current limitations

This is currently a frontend prototype. Property listings and page content are sample data, and there is no backend, database, authentication, or API integration in the repository. Some controls only update local page state: property search displays a “coming soon” message, saved properties are not persisted, and newsletter signup displays a placeholder response. The contact form opens a prefilled email using the visitor's email application; it does not submit to a server.

## Planned backend and product scope

The backend is intended to support the requirements in [`feature-requirement.txt`](./feature-requirement.txt). The following capabilities are planned and are **not yet implemented**:

1. **Property management** — Listings for residential and commercial properties; sale, rent, and lease; categories, specifications, images, videos, floor plans, virtual tours, maps, units, ownership and documents; verification, status, pricing and valuation, price history, availability, expiry, and archiving.
2. **CRM and customer management** — Buyer, seller, tenant, landlord, and investor records; profiles, requirements, budgets, preferred locations, property preferences, segmentation, notes, documents, and interaction/communication history.
3. **Lead management** — Website, social, and manual lead capture; source tracking, assignment and distribution, qualification, scoring, status and pipeline, duplicate detection, conversion, follow-up reminders, reassignment, lost reasons, and analytics.
4. **Agent and employee management** — Profiles, assignments, availability, performance, targets, commissions, activity, attendance, leave, tasks, roles and permissions, teams, departments, payroll, and reports.
5. **Sales and deal management** — Sales pipelines, deals, buyer-seller matching, offers and negotiation, bookings and reservations, deal stages and closing, agreements and contracts, transaction history, cancellation, refunds, commissions, and forecasting.
6. **Rental and lease management** — Rental applications and screening, leases and renewals, rent collection and recurring schedules, late payments, deposits, reminders and payment history, availability, move-in/move-out, termination records, and rental income reports.
7. **Finance and accounting** — Income, expenses, invoices, payments and partial payments, payment methods, receivables and payables, commission calculations and payouts, refunds, taxes, budgets, cash flow, financial statements, reconciliation, and audit logs.
8. **Property maintenance** — Requests, scheduling, repairs, task assignment, vendors and contractors, costs, inspections, condition reports, preventive and emergency maintenance, history, and notifications.
9. **Marketing** — Property campaigns, website publishing and landing pages, SEO, social publishing and integrations, email/SMS/WhatsApp marketing, promotions, ads, campaign performance, and ROI reports.
10. **Communication and collaboration** — Internal and group messaging, email/SMS/WhatsApp, calling and video meetings, meeting and appointment scheduling, calendar integration, shared notes, announcements, and communication history.
11. **Documents and contracts** — Uploading and categorizing property/customer/identity documents, digital contracts and templates, e-signatures, expiry alerts, versioning, access permissions, sharing, and audit trails.
12. **Dashboard and analytics** — Executive, property, sales, rental, lead, customer, agent, revenue, expense, and profitability analytics; conversion, lead source, demand, forecasting, rental yield, custom reports, and PDF/Excel/CSV exports.
13. **Workflow and automation** — Automated lead assignment and follow-ups, email/SMS/WhatsApp notifications, payment/contract/lease reminders, availability alerts, tasks, approvals, custom workflows, scheduled reports, recurring tasks, and trigger-based actions.
14. **Vendor and partner management** — Vendor, contractor, developer, brokerage, and partner records; referrals and commissions, vendor payments and performance, and partner agreements.
15. **Branch and multi-office management** — Multiple branches, branch-level properties, agents, revenue, expenses, reports, centralized management, inter-branch lead sharing, and permissions.
16. **Inventory and project management** — Real-estate projects and portfolios, land, buildings, floors and units, apartment inventory, availability, booking and allocation, construction progress, budgets, expenses, milestones, and handover.
17. **Customer portal** — Customer registration/login, saved and compared properties, search and inquiries, booking and appointment requests, payment history, invoice/contract downloads, support, notifications, and profile management.
18. **Agent portal** — Agent dashboard, assigned leads and properties, follow-ups, customer and deal tracking, commission overview, calendar, appointments, tasks, and performance reports.
19. **AI-assisted features** — Lead scoring and qualification, property recommendations and matching, chatbot and voice receptionist, customer support, follow-up and listing content generation, listing optimization, market analysis, price estimation, sales forecasting, document extraction, and report generation.
20. **Security and administration** — Role-based and custom permissions, two-factor authentication, sessions and login history, activity/audit logs, encryption, backup and recovery, data export, API access, integrations, system and notification settings, multiple currencies, and languages.
21. **Integrations** — Google Maps, Calendar, Business Profile and Gmail; Outlook; WhatsApp Business and SMS gateways; payment and accounting services; property portals; Facebook Lead Ads and Instagram; e-signature and cloud storage; third-party CRMs; REST APIs and webhooks.

Backend technology, database design, and API contracts have not yet been selected or implemented. External integrations and AI capabilities will require suitable services, credentials, and configuration. Feature requirements are documented in [`feature-requirement.txt`](./feature-requirement.txt).

## Run the frontend

Requirements: Node.js and npm.

```bash
cd frontend
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

## Validation

Run these commands from the `frontend` directory:

```bash
npm run build
npm run lint
```

## Project files

- [`frontend/src/App.tsx`](./frontend/src/App.tsx) — Composes the landing-page sections.
- [`frontend/src/components/`](./frontend/src/components/) — Individual page sections and UI components.
- [`feature-requirement.txt`](./feature-requirement.txt) — Full product feature requirements.
- [`devLogs.txt`](./devLogs.txt) — Development history and verification notes.
- [`developmentrules.txt`](./developmentrules.txt) — Project development conventions.
