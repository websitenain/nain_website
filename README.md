# NAIN Gin website

The website of NAIN Spirits VOF: Home, The Making Of, NAIN Gin (ingredients and Best Serve), Bestellen (an order form with bank transfer and a QR code), Partners en events (partners, events and news) and Contact. Werner and Luc manage orders, events, news and partners at `/admin`.

**Stack:** Vite + React 18 (JavaScript), react-router v7, plain CSS, Supabase (database and logins), Netlify (hosting and functions), Cloudflare Turnstile (spam protection), and SMTP for e-mail.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the values, see below
npm run dev                  # site only, at http://localhost:5173
npm run dev:functions        # site + Netlify functions (needed to place an order), via netlify dev
```

Without Supabase values the public pages still render. Products, Partners en events and logins then show a "not available" state.

## Setup checklist (once)

1. **Supabase**: create a project (region EU). Run the SQL files in `Documentation/databases/` in order (see the README there). Then:
   - Invite Werner and Luc under Authentication → Users and give them the `admin` role.
   - Set Authentication → URL Configuration: Site URL `https://<site>`, Redirect URL `https://<site>/admin/wachtwoord`.
2. **Netlify**: create a site from this repo (build `npm run build`, publish `dist`; `netlify.toml` already has this). Set the environment variables from `.env.example`.
3. **Turnstile** (Cloudflare dashboard → Turnstile): add a widget for the site's domain. The site key goes in `VITE_TURNSTILE_SITE_KEY` and the secret key in `TURNSTILE_SECRET_KEY`.
4. **E-mail**: fill in the `SMTP_*`, `MAIL_FROM` and `ORDER_NOTIFY_TO` values.
   - From then on the owners get a mail for every order.
   - Set `VITE_ORDER_EMAIL_ENABLED=true` once you've tested it; customers then also get a confirmation with the payment details. Until then, the confirmation screen shows the payment details.
5. **Before going live**:
   - Product price, then `is_active = true` (`02_products.sql`).
   - Shipping tiers (`03_shipping_rates.sql`).
   - Contact e-mail address and website URL (`src/lib/company.js`, marked `TODO`).
   - History text (`src/lib/content.js`).
   - Photos (search for `FOTO:`).

## Where things are

| What | Where |
|---|---|
| Company details (address, VAT, IBAN, phone numbers) | `src/lib/company.js` |
| Page texts, ingredients, Best Serve | `src/lib/content.js` |
| Menu | `src/lib/navigation.js` |
| Colours, fonts, spacing, shadows | `src/styles/tokens.css` (the only place) |
| Order rules shared by the page and the function | `src/lib/orderRules.js`, `src/lib/shipping.js` |
| Order intake | `netlify/functions/submit-order.js` |
| Payment reference, QR, e-mail | `netlify/functions/_shared/` |
| Database | `Documentation/databases/` |

## Design

The current look is a neutral placeholder. Every colour, font, spacing step, radius, shadow and animation timing is a CSS variable in `src/styles/tokens.css`, and the page CSS only uses those variables. To apply a chosen design, swap the token values and the Google Fonts link in `index.html`, then fine-tune the page CSS.
