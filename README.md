# Dr. Jerry R. Etiang — Personal Portfolio & Custom CMS (Frontend)

Complete public-facing portfolio, commerce storefront, and authenticated CMS administration interface built from `docs/agent/gemini.md`, `docs/system/01-project-charter.pdf`, `docs/system/02-software-requirements-specification.pdf`, and `docs/system/03-software-design-document.pdf`.

## Architecture & Workspace Note

To run both the public site and the CMS administration interface seamlessly on port `3000` in this workspace without backend dependencies, the codebase is structured as a modular React + TypeScript + Tailwind CSS v4 application with clean domain boundaries designed for straightforward extraction into separate Next.js applications (`apps/web`, `apps/admin`, `packages/ui`, `packages/api-client`, `packages/design-tokens`):

- `src/styles/tokens.ts` — Shared design tokens (color, typography, spacing, radii, shadows, motion, breakpoints)
- `src/types/index.ts` — OpenAPI-compatible domain & `/api/v1` error envelope contracts
- `src/components/ui/` — Reusable design system primitives (`Button`, `IconButton`, `TextInput`, `Textarea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`, `FormField`, `FieldError`, `StatusBadge`, `Tabs`, `Dialog`, `ConfirmationDialog`, `Drawer`, `Toast`, `Table`, `Pagination`, `EmptyState`, `Skeleton`, `Alert`, `Breadcrumb`, `Card`, `ResponsiveImage`)
- `src/components/editor/` — Typed `BlockRenderer` (13 allow-listed blocks + graceful unsupported schema fallback) and keyboard-accessible `BlockEditor`
- `src/components/media/` — `MediaPickerModal`
- `src/features/public/` — Public routes (`/`, `/about`, `/work`, `/work/:slug`, `/services`, `/services/:slug`, `/contact`, `/search`, `/legal/:slug`, `/preview/*`, 404/500)
- `src/features/commerce/` — Shop routes (`/shop`, `/shop/:slug`, `/cart`, `/checkout`, `CartContext`)
- `src/features/cms/` — Authenticated `/admin/*` CMS shell, RBAC gating, and all 14 operational modules
- `src/lib/api/client.ts` — Typed `/api/v1` API client (routes to `VITE_API_BASE_URL` when configured, or `src/mocks/store.ts` in-memory mock adapter)
- `src/lib/auth/AuthContext.tsx` — Memory-only session state (no privileged tokens in `localStorage`), MFA step, session expiry warning, and permission checks
- `src/lib/validation/` — Form validation, upload allow-lists, safe URL checks, and integer minor-unit currency formatting

## Scripts

- `npm run dev` — Start development server on `0.0.0.0:3000`
- `npm run build` — Production bundle build
- `npm run lint` — TypeScript type check (`tsc --noEmit`)
- `npm run test` — Run Vitest unit and interaction tests

## Accessibility Manual Review Checklist

- [ ] Keyboard-only navigation across top nav, mobile drawer, tabs, and modal dialogs
- [ ] Skip-to-content link jumps directly to `#main-content`
- [ ] Screen reader landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`, `<aside>`)
- [ ] Focus restoration on `Dialog` and `Drawer` close
- [ ] Inline field validation announcements (`role="alert"`)
- [ ] CMS block insertion, keyboard Up/Down reordering, and removal without drag-and-drop
- [ ] `prefers-reduced-motion` honoured globally
