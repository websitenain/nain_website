# Database

The site's Supabase (Postgres) tables. Each file creates one table from scratch, with its functions, triggers, grants, row level security policies and, where useful, seed data.

## Setting up a new database

Run the files in the Supabase SQL editor, in this order:

1. [01_user_roles.sql](01_user_roles.sql): logins with the `admin` role, plus the `is_admin()` and `set_updated_at()` helpers that the other files use. Run it first.
2. [02_products.sql](02_products.sql): what can be ordered. Seeds "NAIN Gin" **switched off with no price** (set the price, then `is_active = true`) and the gift box at € 54, switched on.
3. [03_shipping_rates.sql](03_shipping_rates.sql): shipping cost per bottle count for orders under € 100. From € 100 shipping is free (`FREE_SHIPPING_FROM_CENTS` in `src/lib/shipping.js`). **No tiers are seeded**, so until you add them orders under € 100 can only be picked up. Example inserts are at the bottom of the file.
4. [04_orders.sql](04_orders.sql): `orders`, `order_lines` and `place_order()`.
5. [05_events.sql](05_events.sql): events on Partners en events.
6. [06_news.sql](06_news.sql): news on Partners en events.
7. [07_partners.sql](07_partners.sql): partners (restaurants, shops) with logo and website on Partners en events.

Then add the admins. For each person:
1. Invite them in Supabase → Authentication → Users.
2. Run:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = '<their email>';
```

## Who can do what

| Table | Visitors (anon) | Admins | Netlify functions (service role) |
|---|---|---|---|
| `user_roles` | nothing | read own row | everything |
| `products` | read active rows | everything | everything |
| `shipping_rates` | read | everything | everything |
| `orders` | nothing | read; change `status` only | everything; inserts only via `place_order()` |
| `order_lines` | nothing | read | everything |
| `events` | read published rows | everything | everything |
| `news` | read published rows dated now or earlier | everything | everything |
| `partners` | read published rows | everything | everything |

Orders never come straight from the browser. The `submit-order` function checks Turnstile, the honeypot and the rate limits, takes the prices and shipping from the database, and saves the order through `place_order()`. Only the service role may run `place_order()`.

## Grants

Since 30 October 2026, Supabase no longer exposes new `public` tables to the API automatically. Every file therefore has a `-- ── Grants ──` section that grants `anon`, `authenticated` and `service_role` what they need. Row level security then decides which rows each of them gets. Keep this in mind when you add a table: without grants, every request returns a permission error.

## Changing a table

Change the file so it still creates the table in its final state. Then run the `alter table` / `create policy` statements for the change on the live database.
