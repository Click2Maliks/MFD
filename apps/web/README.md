# ABC FinServe Web Workspace

Angular multi-project workspace hosting the three public-facing web
applications and the shared libraries of the ABC FinServe platform.

## Applications

| Project | Purpose |
| --- | --- |
| `projects/investor-app` | Investor portal: onboarding, portfolio, transactions, SIPs, goals |
| `projects/admin-app` | Internal operations, compliance and reporting console |
| `projects/partner-app` | Partner / distributor console with commission insights |

## Shared Libraries

| Library | Import alias | Responsibility |
| --- | --- | --- |
| `shared-ui` | `@abcfinserve/shared-ui` | Design system components, theming |
| `shared-auth` | `@abcfinserve/shared-auth` | Authentication guards, interceptors, session |
| `shared-api` | `@abcfinserve/shared-api` | Typed API clients for the core platform |
| `shared-models` | `@abcfinserve/shared-models` | Domain models and DTOs |
| `shared-layout` | `@abcfinserve/shared-layout` | Shells, navigation, page layouts |
| `shared-validation` | `@abcfinserve/shared-validation` | PAN, KYC, amount and form validators |
| `shared-utils` | `@abcfinserve/shared-utils` | Formatting, dates, currency helpers |

## Prerequisites

- Node.js 20 LTS
- npm 10+

## Commands

```bash
npm install

npm run start:investor    # http://localhost:4200
npm run start:admin       # http://localhost:4201
npm run start:partner     # http://localhost:4202

npm run build:investor    # production build
npm run test
```

## Scaffolding Projects

The project folders currently hold only placeholders. Generate the
application/library skeletons inside `apps/web` with:

```bash
npx ng generate application investor-app --style=scss --routing
npx ng generate library shared-ui --prefix=shared-ui
```
