# CLAUDE.md: NAIN Gin website

## Stack
- Vite 5 + React 18 in plain JavaScript (JSX, no TypeScript). react-router-dom v7 with `BrowserRouter`. The public pages share a layout route (`App.jsx`); the admin pages sit outside it.
- Styling is plain CSS: one `.css` file next to each page or component, plus `src/styles/base.css` for the shared building blocks (`.btn`, `.field`, `.input`, `.card`, `.notice`, …). **No Tailwind.**
- Every design value (colour, font, spacing, radius, shadow, easing) is a CSS variable in `src/styles/tokens.css`. Page CSS uses `var(--…)` only; don't hard-code hex values or pixel spacing.
- Pages are single responsive components, built mobile-first (no separate `PageMobile.jsx`).
- Supabase: the browser client is in `src/lib/supabase.js`. It is `null` when the env vars are missing, so code must handle that. RLS does the access control: admin = `user_roles.role = 'admin'`, checked in policies through `public.is_admin()`.
- Netlify Functions in `netlify/functions/` are ESM and use the service role. They may import shared, browser-safe code from `src/lib/`.
- All site text is in Dutch (nl-BE).

## Rules
- **New Supabase tables need explicit GRANTs** for anon, authenticated and service_role (since 30 Oct 2026). Copy the `-- ── Grants ──` section of an existing file in `Documentation/databases/`.
- Prices, shipping and totals are always computed on the server (`submit-order.js`) from the database. The page only shows a preview, using the same `src/lib/shipping.js` and `src/lib/orderRules.js`.
- Never commit `.env.local`, and never print its contents.
- Anything shown as a link or image from the database must be an `http(s)` URL: check it in the form and with a DB check constraint.
- Company details live only in `src/lib/company.js`; page copy lives in `src/lib/content.js`.

## Design guardrails (from the original project)
- Animate only `transform` and `opacity`; never `transition: all`. Use the `--ease-spring` / `--ease-out` tokens.
- Every clickable element needs hover, focus-visible and active states.
- Use a display font for headings and a sans for body text. Headings get `--tracking-tight`, body text `--leading-body`.
- Shadows are the layered, tinted `--shadow-elevated` / `--shadow-floating` tokens. Surfaces follow base → elevated → floating.
- Photo placeholders use `https://placehold.co/` and are marked with `{/* FOTO: … */}`. Replace them with real photos in `public/` once they arrive.

## Running
- `npm run dev`: Vite only (port 5173).
- `npm run dev:functions`: `netlify dev`, needed to test ordering.
- `npm run build`: production build into `dist/`.
