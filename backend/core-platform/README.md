# ABC FinServe Core Platform

Spring Boot service implementing the core domain of the ABC FinServe
mutual fund distribution platform.

## Tech Stack

- Java 21, Spring Boot 3.x
- Maven build, Docker packaging
- Profiles: `dev`, `qa`, `prod` (`src/main/resources/application-*.yml`)

## Domain Modules

| Package | Responsibility |
| --- | --- |
| `auth` | Authentication, sessions, tokens |
| `identity` | Users, roles, permissions |
| `organization` | Internal organisation structure and RM hierarchy |
| `investor` | Investor profiles and onboarding |
| `kyc` | KYC status, PAN/Aadhaar verification workflows |
| `compliance` | Regulatory checks and policy enforcement |
| `riskprofile` | Investor risk profiling and scoring |
| `mutualfund` | Asset management companies and fund master data |
| `scheme` | Scheme master, categories, NAV data |
| `portfolio` | Holdings, valuation and returns |
| `transaction` | Purchase, redemption and switch order lifecycle |
| `mandate` | NACH / OTM mandate registration and management |
| `payment` | Payment orchestration and reconciliation |
| `commission` | Brokerage and commission computation |
| `crm` | Leads, interactions and RM activities |
| `notification` | Email, SMS and push dispatch |
| `reporting` | MIS and regulatory reporting |
| `audit` | Immutable audit trails |
| `shared` | Cross-cutting utilities, base entities, exceptions |

## Build and Run

```bash
mvn spring-boot:run                     # default (dev) profile
mvn spring-boot:run -Dspring-boot.run.profiles=qa

mvn clean verify                        # build with tests
docker build -t abc-finserve/core-platform .
```

## Configuration

Sensitive values (database credentials, provider keys) are injected through
environment variables — never committed. See `application-prod.yml` for the
expected variable names.
