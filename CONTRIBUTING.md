# Contributing to ABC FinServe Platform

Thanks for contributing! This monorepo hosts the web, mobile and backend
services of the ABC FinServe mutual fund distribution platform.

## Getting Started

1. Clone the repository.
2. Web workspace: see `apps/web/README.md` (Node.js 20+, npm 10+).
3. Mobile app: see `apps/mobile/investor-app/README.md` (Flutter 3.x).
4. Backend services: see `backend/core-platform/README.md` (Java 21, Maven 3.9+).

## Branching

| Branch | Purpose |
| --- | --- |
| `main` | Always releasable; protected; CI must be green |
| `feature/<ticket>-<slug>` | New features |
| `fix/<ticket>-<slug>` | Bug fixes |
| `chore/<slug>` | Tooling, dependencies, docs |

## Commit Messages

Follow Conventional Commits:

```
feat(portfolio): add holdings valuation endpoint
fix(kyc): correct PAN validation regex
chore(deps): bump Angular to 20.x
```

## Pull Requests

- Use the pull request template.
- Ensure CI passes (web, mobile and backend jobs).
- Request review from the code owners listed in `.github/CODEOWNERS`.
- Keep PRs small and focused; split large changes across stacked PRs.

## Code Style

- **Angular / TypeScript**: follow the Angular style guide; strict TypeScript is enabled.
- **Dart / Flutter**: format with `dart format`; adhere to `flutter_lints`.
- **Java**: 4-space indentation; follow Spring conventions; Lombok is available.
- **SQL / Terraform / YAML**: 2-space indentation.

## Issue Templates

Use the provided bug report and feature request templates under
`.github/ISSUE_TEMPLATE/`.
