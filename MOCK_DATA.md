# Mock Data, API Assumptions & Owner Decisions

## 1. Mock Content Locations

- `src/mocks/assets.ts` — Generated local placeholder images bundled via Vite
- `src/mocks/data.ts` — Clearly `[Placeholder]`-prefixed profile, projects, services, products, pages, menus, settings, enquiries, orders, users, and audit logs
- `src/mocks/store.ts` — In-memory stateful adapter enforcing publication visibility, slug uniqueness, RBAC permissions, media reference checks, server cart math, and idempotent payment webhooks

## 2. Placeholder Assets Requiring Replacement

1. `studio-portrait-placeholder.jpg` — Replace with owner-approved portrait of Dr. Jerry R. Etiang
2. `placeholder-systems-model.jpg`, `placeholder-civic-atrium.jpg`, `placeholder-archival-folios.jpg` — Replace with verified project photography
3. `placeholder-monograph-edition.jpg`, `placeholder-field-notes.jpg` — Replace with final product photography
4. `dr-jerry-r-etiang-profile-placeholder.pdf` — Upload approved CV/profile PDF via Media Library

## 3. Owner Decisions Still Required (per SRS §9 & SDD §17)

- Approved biography copy, title/designation usage, education, credentials, awards, and affiliations
- Final brand typography/colour palette approval and official logo/portrait
- Initial project categories and approved project case studies
- Services pricing visibility (`show_price`) and enquiry notification routing email
- Product currencies, tax/shipping rules, merchant account & payment provider selection (e.g., Stripe)
- Final Privacy, Cookie, Terms, Shipping, and Refund policy copy under `/legal/*`
- Domain/DNS ownership, hosting region, and multi-language requirement confirmation

## 4. Backend API Contracts Depended On (`/api/v1`)

### Public
- `GET /api/v1/site`
- `GET /api/v1/pages/:slug`
- `GET /api/v1/navigation/:location`
- `GET /api/v1/profile`
- `GET /api/v1/projects`, `GET /api/v1/projects/:slug`
- `GET /api/v1/services`, `GET /api/v1/services/:slug`
- `GET /api/v1/products`, `GET /api/v1/products/:slug`
- `GET /api/v1/search?q=...`
- `POST /api/v1/enquiries`
- `POST /api/v1/cart`, `GET /api/v1/cart/:token`
- `POST /api/v1/checkout`
- `POST /api/v1/webhooks/payments/:provider`

### Admin (`/api/v1/admin/*`)
- Cookie-based HttpOnly SameSite authentication + CSRF protection + MFA challenge
- `GET /api/v1/admin/dashboard`
- `GET/POST /api/v1/admin/pages`, `GET/PATCH/DELETE /api/v1/admin/pages/:id`, `POST .../publish`, `POST .../preview`, `POST .../revisions/:revId/restore`
- `GET/PATCH /api/v1/admin/profile`
- `GET/POST/PATCH/DELETE /api/v1/admin/projects`
- `GET/POST/PATCH/DELETE /api/v1/admin/services`
- `GET/POST/PATCH/DELETE /api/v1/admin/media`
- `GET/POST/PATCH /api/v1/admin/products`, `GET/POST /api/v1/admin/categories`
- `GET/PATCH /api/v1/admin/orders/:id`
- `GET/PATCH /api/v1/admin/enquiries/:id`
- `GET/PATCH /api/v1/admin/navigation`
- `GET/POST/PATCH /api/v1/admin/users`
- `GET/PATCH /api/v1/admin/settings`
- `GET /api/v1/admin/audit-events`
