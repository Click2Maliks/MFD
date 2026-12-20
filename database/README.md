# Database

Schema migrations, seed data and reference data for the ABC FinServe platform.

## Layout

| Folder | Purpose |
| --- | --- |
| `migrations/` | Versioned schema migrations (Flyway: `V<order>__<description>.sql`) |
| `seed/` | Non-production seed data (users, demo schemes) |
| `reference-data/` | Slowly changing reference data: scheme master, bank master, PIN codes, NAV history load files |

## Conventions

- Migrations are additive and reversible where possible; destructive changes
  require a documented rollback step in `docs/database/`.
- Never edit an applied migration; add a new one.
- Seed data must never contain real customer data or credentials.

## Naming

```
V001__create_investor_tables.sql
V002__create_scheme_master.sql
```
