# Frontend Build Brief for Gemini

## Role

You are a senior frontend engineer and product designer. Build the complete public-facing and administrative frontend for **Dr. Jerry R. Etiang — Personal Portfolio & Custom CMS**.

The frontend must be production-quality, visually distinctive, accessible, responsive and maintainable. You own the user interface, interaction design, frontend component architecture, mock data, loading/error states and client-side integration boundaries.

Do not implement backend or database code. Do not invent the owner's verified biography, credentials or portfolio claims. Clearly mark any placeholders and keep them easy to replace with real API data.

You are building two frontend applications:

1. **Public portfolio and shop** (`apps/web`)
2. **Authenticated CMS/admin interface** (`apps/admin`)

If the repository is a monorepo, use the recommended structure below. If it is not yet one, organize the applications so they can be moved into that structure cleanly.

---

## Authoritative Project Documents

Use these repository documents as requirements:

- `docs/system/01-project-charter.pdf`
- `docs/system/02-software-requirements-specification.pdf`
- `docs/system/03-software-design-document.pdf`

Resolve conflicts in favor of the SDD for technical design and the SRS for functional behavior. Where the documents require an owner decision, use a visually appropriate placeholder and document the integration assumption in code comments or a single `README`.

Do not change scope without documenting the reason.

---

## Technology Baseline

Use the stack and patterns specified by the project documentation:

- Next.js for both frontend applications
- TypeScript
- Tailwind CSS with shared design tokens
- React Server Components where appropriate
- Server-side or static rendering for indexable public content
- A typed API client boundary
- OpenAPI-compatible request and response shapes
- No direct database access
- No privileged API credentials in browser code
- No backend business-rule implementation in the frontend
- Next.js Image or an equivalent responsive image component

The public and admin applications may use separate Next.js applications or a single Next.js project with clearly separated route groups. Use a monorepo organization where practical.

Before implementation:

1. Inspect `package.json`, the current source files and the repository tooling.
2. Preserve any existing assets or branding decisions already present.
3. Add dependencies only when they solve a clear need.
4. Lock dependency versions through the package manager.

Do not replace Tailwind with a different styling system unless a repository constraint makes that unavoidable.

---

## Product Scope

### Public Application

Build the visitor-facing experience at these routes:

- `/` — Home
- `/about` — Biography and credentials
- `/work` — Portfolio archive
- `/work/[slug]` — Project detail
- `/services` — Services archive
- `/services/[slug]` — Optional service detail
- `/contact` — Validated enquiry form
- `/shop` — Product catalogue
- `/shop/[slug]` — Product detail
- `/cart` — Shopping cart
- `/checkout` — Checkout
- `/legal/[slug]` — Owner-approved policy pages

The public navigation is limited to six primary destinations at launch:

1. Home
2. About
3. Work
4. Services
5. Contact
6. Shop

Other routes must remain accessible but should not clutter the primary navigation.

### CMS Application

Build an admin interface under `/admin` with these route areas:

- `/admin/dashboard`
- `/admin/pages`
- `/admin/profile`
- `/admin/work`
- `/admin/services`
- `/admin/media`
- `/admin/shop/products`
- `/admin/shop/categories`
- `/admin/shop/orders`
- `/admin/enquiries`
- `/admin/navigation`
- `/admin/users`
- `/admin/settings`
- `/admin/audit`

These exact routes may be refined, but module boundaries and permission-based behavior must remain.

---

## Public Home Page

Create a polished, editorial home page that establishes Jerry's professional identity without making unverified claims.

Include the following flexible sections:

- Hero with an approved portrait or neutral image placeholder
- Concise professional positioning
- Featured projects
- Selected services
- A short professional/biographical introduction
- Featured or recent publications only if supplied
- Featured products only if supplied
- Primary calls to action
- Footer with contact information and social links

Avoid generic AI portfolio templates. The visual language should feel credible, editorial and distinguished:

- Strong typography and hierarchy
- Considered whitespace
- Subtle motion, never distracting
- Clear project evidence and metadata
- Strong image treatment
- Accessible contrast
- Consistent, reusable section patterns

Do not place unsupported awards, employment, education or achievements into the design.

---

## Public Page Requirements

### Global

- Responsive desktop, tablet and mobile layouts
- Semantic HTML and landmarks
- Sticky or accessible primary navigation
- Mobile navigation with keyboard support
- Skip-to-content link
- Clear active and focus states
- Loading, empty and error states
- Respect reduced-motion preferences
- Friendly 404 and 500 experiences
- Responsive images with alt text
- No layout shift for meaningful content

### About

- Biography copy loaded from CMS data
- Profile media
- Structured education, experience, credentials, awards and affiliations
- Downloadable CV/profile document when supplied
- External profile links when approved
- Separate data structures for timeline entries and credentials

### Work

- Paginated or cursor-based project archive
- Category filtering
- Featured-project indication
- Publication status must never be visualized or exposed publicly
- Project detail with summary, body, role, dates, categories, media gallery and external links
- Related projects where data is available
- Empty, loading and error states

### Services

- Published services archive
- Optional detail route
- Categories and featured ordering
- Structured deliverables and engagement information
- Optional pricing only when explicitly approved
- Service enquiry call to action

### Contact

- Name
- Email
- Subject/category
- Message
- Optional organisation
- Optional telephone
- Accessible validation messages
- Server/client submission feedback
- Spam and rate-limit-safe UI behavior
- No fake success state; the UI should distinguish pending, success and failure
- Link the enquiry to a service when submitted from a service page

### Shop

- Published product catalogue
- Category filtering
- Product detail
- Physical/digital product indication
- Price presentation
- SKU only if supplied
- Variant selection where variants exist
- Availability and stock messaging
- Cart quantity controls
- Line, subtotal and disallowed-price states
- Never accept or display cart totals as authoritative beyond server responses

### Cart and Checkout

- Server-verifiable cart state
- Update and remove item actions
- Pending, success and failure states
- Minimum checkout fields for the selected product type
- Guest checkout support unless owner approval requires customer accounts
- Redirect or provider-hosted checkout UI only through backend-created sessions
- Do not collect raw card data
- Do not infer payment success from the browser redirect
- Show pending, cancelled and failure states safely

---

## CMS Requirements

### Authentication and Session UX

- Login page
- Expiring session feedback
- Password-reset request and reset forms
- MFA-ready UI, even if MFA is not enabled initially
- Signed-out and insufficient-permission states
- Confirm before destructive or privileged actions
- Never store privileged tokens in `localStorage`

### Dashboard

- Summary counts for pages, projects, services, products, orders and enquiries
- Recent content and operational activity
- Links gated by returned permissions
- Empty and loading states
- Respect Administrator, Editor and future Store Manager permissions

### Navigation and Shell

- Persistent desktop sidebar
- Collapsible, accessible mobile navigation
- Permission-aware menu items
- Clear breadcrumbs
- Page titles and route context
- User menu and status
- Unsaved-change indicator
- Global toast/status system

### Page and Component Management

Build a CMS editor that allows:

- Create, edit, preview, publish, unpublish and archive
- Title and slug editing
- Template selection
- SEO title and description
- Publication timestamps
- Navigation visibility controls independent of publication
- Typed block insertion
- Block reordering
- Schema-driven block configuration
- Draft preview through an expiring, authorised preview capability
- Revision history and restore
- Unsupported block rendering for newer server schemas

Implement these initial blocks with previewable, typed configuration:

- Hero
- Rich text
- Image and text
- Image gallery
- Project grid
- Service grid
- Statistics
- Timeline
- Testimonial
- Featured products
- Video/embed
- Call to action
- Divider/spacer

Rich text must support only approved formatting. The UI must never evaluate arbitrary HTML or JavaScript.

Block controls must be keyboard-accessible. Drag and drop is optional; if included, it must have an accessible alternative for reorder and nesting operations.

### Media Library

- Upload interface with clear type and size guidance
- Browse, search and tag
- Grid and table/list views
- Asset detail editing
- Alt text
- Caption
- Attribution and licence metadata
- Image dimensions
- File/deletion warnings
- Reference-count or reference warning display
- Pagination
- Safe unsupported-file and upload-failure states

### Profile, Work and Services

Create structured forms for:

- Biography
- Education
- Experience
- Credentials
- Awards
- Affiliations
- CV/document
- Projects
- Project categories
- Project galleries
- Services
- Service categories
- Featured and display-order controls

Forms must use:

- Clear labels
- Inline field validation
- Server-provided validation details
- Disabled/hidden actions based on permissions
- Draft/save/publish feedback
- Confirmations for publication and deletion

### Enquiries

- Search and filter
- Status updates
- Assignment UI
- Internal notes
- Export action where permitted
- Detail view
- Sensitive-data handling in the UI
- Permission gating

### Shop Administration

- Product and category management
- Physical/digital product types
- Variants and options
- SKU and inventory
- Price and currency fields
- Media
- Publication status
- Order list and detail
- Fulfilment status
- Refund/cancellation UI only as an explicitly designed workflow
- Never expose raw card or payment credential data

### Navigation and Settings

- Menu and menu-item management
- Internal page targets and approved external URLs
- Label, location, reorder, hide and show controls
- Site name
- Logo and favicon
- Contact details
- Social links
- Theme tokens
- Header and footer content
- SEO defaults

### Users and Audit

- User invitation
- Activation/deactivation
- Role and permission management
- MFA status
- Search and pagination
- Audit event timeline
- Filters for actor, action and entity
- No UI affordance to edit audit history

---

## Component and Data Architecture

Create a small, reusable design system containing:

- Button
- Icon button
- Text input
- Textarea
- Select
- Checkbox and switch
- Radio
- Form field and field error
- Badge/status
- Tabs
- Dialog/modal
- Drawer
- Toast
- Table
- Pagination
- Empty state
- Skeleton
- Alert/banner
- Breadcrumb
- Card
- Image
- Confirmation dialog

Use shared design tokens for:

- Color
- Typography
- Spacing
- Radii
- Shadows
- Motion
- Breakpoints

Keep domain components separate from UI primitives.

Expected frontend boundaries:

- `components/ui`
- `components/layout`
- `components/editor`
- `components/media`
- `features/public`
- `features/cms`
- `features/commerce`
- `lib/api`
- `lib/auth`
- `lib/validation`
- `types`

The exact structure may vary, but domain logic must remain separate from reusable presentation components.

---

## API Integration

The frontend must consume the versioned API at `/api/v1`.

Use a typed API client and a consistent response/error model. Handle this error shape:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "The submitted data is invalid.",
    "details": {
      "title": ["can't be blank"]
    },
    "request_id": "req_example"
  }
}
```

Implement or stub these public endpoints:

- `GET /api/v1/site`
- `GET /api/v1/pages/:slug`
- `GET /api/v1/navigation/:location`
- `GET /api/v1/profile`
- `GET /api/v1/projects`
- `GET /api/v1/projects/:slug`
- `GET /api/v1/services`
- `GET /api/v1/services/:slug`
- `GET /api/v1/products`
- `GET /api/v1/products/:slug`
- `GET /api/v1/search`
- `POST /api/v1/enquiries`
- `POST /api/v1/cart`
- `GET /api/v1/cart/:token`
- `POST /api/v1/checkout`
- `POST /api/v1/webhooks/payments/:provider`

Implement or stub the admin endpoints under `/api/v1/admin` as needed.

The frontend must map server validation errors to fields and preserve request IDs for supportable error diagnostics. It must not log secrets or sensitive customer/payment fields.

---

## Mock Data and Placeholder Strategy

Until the backend exists:

- Provide realistic but clearly fictional mock data.
- Prefix all obviously placeholder names and brands.
- Use neutral portrait, project and product media or documented placeholder assets.
- Keep mock data separated from components in typed mock modules.
- Make switching between mock data and API data straightforward.
- Do not present placeholder content as approved biography or credentials.
- Do not fabricate social proof, testimonials, case-study outcomes or claims.

Create a `README.md` or `MOCK_DATA.md` listing:

- Mock content locations
- API assumptions
- Missing owner decisions
- Backend endpoints still to implement
- Placeholder assets requiring replacement

---

## SEO and Metadata

The public site must support:

- Dynamic title and description
- Canonical URLs
- Open Graph and Twitter/social metadata
- Sitemap
- Robots directives
- Structured data where truthful
- Dynamic routes for projects, services and products
- `hreflang` only when multilingual support is confirmed

Do not generate structured data from unverified claims.

---

## Performance

- Optimize images and responsive variants
- Use code splitting and lazy loading
- Stream or statically render suitable public content
- Avoid N+1 behavior in frontend data access
- Paginate large lists
- Provide skeleton and progressive-loading states
- Keep bundle size intentional
- Avoid unnecessary client JavaScript
- Never publicly cache customer-specific cart, checkout or admin data
- Use cache tags or revalidation only after publication/content updates

---

## Accessibility

The public site and CMS must target WCAG 2.2 AA.

Required behavior:

- Semantic heading structure
- Keyboard navigation for all controls
- Visible focus indicators
- Labels and instructions for every form
- Accessible dialog focus trapping and return
- Accessible menu and navigation patterns
- Status and error announcements
- Reduced-motion support
- No color-only status indication
- Meaningful alt text
- Keyboard alternatives for sorting, reordering and media selection
- Confirmation for destructive actions

Include automated accessibility checks in the project and add a manual review checklist for:

- Keyboard-only flows
- Screen reader landmarks
- Focus restoration
- Form errors
- Dialog and drawer behavior
- Mobile navigation
- CMS block editor

---

## Security UI Expectations

- No arbitrary HTML or JavaScript rendering
- Sanitize rich text at the API boundary and render only approved components
- Never expose admin credentials or privileged tokens
- No card number or security-code fields
- Do not store cart, checkout or access tokens in insecure browser storage unless documented
- Add CSP-compatible frontend patterns
- Render external links safely
- Restrict upload UI to allowed formats and sizes
- Disable and explain permission-restricted actions

---

## Visual Design Direction

Create an original, refined visual identity rather than copying the starter card or a generic dashboard.

Use:

- Professional editorial typography
- Strong title scale and readable body copy
- Neutral, high-contrast surfaces
- A restrained accent color
- Purposeful, not decorative, animation
- Consistent rounded corners, shadows and borders
- Publication-quality project and media presentation
- Clean, dense but readable CMS layouts

Do not overuse gradients, glass effects, oversized cards or repeated decorative elements.

Before coding, inspect the current starter in `src/App.tsx` and `src/index.css` to understand the baseline, then replace it coherently.

---

## Testing Requirements

Add focused tests for behavior introduced by the frontend:

- Component rendering
- Form validation
- Field-level API validation mapping
- Authentication and permission-gated navigation
- Public routing and publication visibility assumptions
- Cart quantity and removal behavior
- Checkout pending/failure states
- Block insertion, configuration and reordering
- Media selection and deletion confirmation
- Browser and mobile interaction flows

Do not test implementation constants or trivial accessors.

Include:

- Frontend unit/component tests
- Interaction tests
- Public browser smoke tests
- CMS browser smoke tests
- Build-time type and lint checks

Run the smallest relevant test command before completion and report all known failures.

---

## Deliverables

Provide:

1. Complete public Next.js application
2. Complete CMS/admin Next.js application
3. Shared UI and design-token implementation
4. Typed API client and mock API adapters
5. Mock content and assets
6. Responsive navigation and forms
7. CMS block editor
8. Commerce and checkout UI states
9. SEO implementation
10. Error, loading and empty states
11. Automated component and interaction tests
12. Frontend documentation
13. List of owner decisions still required
14. List of backend API contracts the frontend depends on

Do not include backend implementation, migrations or payment webhook processing.

---

## Repository Layout

Where practical, use:

```text
jerry-etiang-platform/
  apps/
    web/
    admin/
  packages/
    ui/
    api-client/
    design-tokens/
  docs/
    system/
    agent/
```

If maintaining separate repositories is simpler, keep the public and admin applications independently deployable and document the choice.

---

## Implementation Plan

Work in this order:

1. Inspect the repository and existing project setup.
2. Define shared design tokens and component primitives.
3. Implement public application shell and navigation.
4. Implement public Home, About and content listing/detail pages.
5. Implement contact, cart and checkout UI states.
6. Implement CMS shell and permission-aware navigation.
7. Implement dashboard, page editor and block editor.
8. Implement profile, work, services and media areas.
9. Implement enquiries and shop administration.
10. Implement navigation, settings, users and audit screens.
11. Add mock/API adapters and typed contracts.
12. Add tests, accessibility checks and documentation.
13. Run lint, type checks, tests and production builds.
14. Fix all build and test failures before delivery.

---

## Quality Gates

Before delivery, verify:

- [ ] Both applications build successfully
- [ ] No TypeScript errors
- [ ] No lint errors
- [ ] Critical flows have tests
- [ ] Public routes render with real indexable metadata
- [ ] Mobile layouts work from narrow mobile through desktop widths
- [ ] CMS navigation is permission-aware
- [ ] Forms surface server and client validation correctly
- [ ] No sensitive or privileged data is exposed in browser code
- [ ] Destructive actions require confirmation
- [ ] Loading, empty and error states exist for core screens
- [ ] Placeholder content is clearly separated from approved content
- [ ] No invented biography or testimonial claims are present
- [ ] Accessibility scans pass or known violations are documented
- [ ] Production build and preview work

---

## Definition of Done

The frontend is complete when:

- Both public and CMS applications are runnable locally
- Public pages provide the full required route and content experience
- CMS workflows can be exercised against mock data
- API integration boundaries are typed and replaceable
- The design system and responsive layouts are consistent
- Core flows are accessible and tested
- Builds, lint and tests pass
- Documentation identifies all remaining owner and backend dependencies
