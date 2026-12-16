# ABC FinServe Platform

A multi-channel mutual fund distribution platform for ABC FinServe. The
monorepo hosts the investor, admin and partner web applications, the investor
mobile app, the Spring Boot core platform, exchange/RTA integrations and the
infrastructure to run them.

## Repository Layout

| Path | Description |
| --- | --- |
| `apps/web` | Angular workspace: `investor-app`, `admin-app`, `partner-app` + 7 shared libraries |
| `apps/mobile/investor-app` | Flutter investor mobile application |
| `backend/core-platform` | Spring Boot (Java 21) core domain services |
| `backend/background-workers` | Spring Boot workers for scheduled and asynchronous jobs |
| `integrations` | Adapters for BSE Star MF, NSE MF, MFU, RTA, KYC, payment, bank mandate and messaging |
| `packages` | Shared API contracts, event contracts and types |
| `database` | Schema migrations, seed data and reference data |
| `infrastructure` | Docker, Terraform (dev/qa/prod), AWS and monitoring configuration |
| `docs` | Architecture, requirements, API, security, compliance and runbook docs |
| `scripts` | Development, database and deployment scripts |
| `.github` | CI workflows, issue templates, code owners, dependabot |

## Applications

| App | Channel | Path |
| --- | --- | --- |
| Investor web app | Angular | `apps/web/projects/investor-app` |
| Admin console | Angular | `apps/web/projects/admin-app` |
| Partner console | Angular | `apps/web/projects/partner-app` |
| Investor app | Flutter | `apps/mobile/investor-app` |

## Backend Domain Modules

Bounded contexts under `com.abcfinserve` in `backend/core-platform`:

`auth` - `identity` - `organization` - `investor` - `kyc` - `compliance` -
`riskprofile` - `mutualfund` - `scheme` - `portfolio` - `transaction` -
`mandate` - `payment` - `commission` - `crm` - `notification` - `reporting` -
`audit` - `shared`

## Environments

- Spring profiles: `dev`, `qa`, `prod` — `backend/core-platform/src/main/resources/`
- Terraform workspaces: `infrastructure/terraform/environments/{dev,qa,prod}`

## Getting Started

Per-component instructions live in the README of each application and service.
See `docs/` for architecture and requirements documentation as it is added.

## License

Proprietary. See [LICENSE](LICENSE).
