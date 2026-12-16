# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| main branch | Security fixes land here first |
| Release tags | Latest minor release of each app/service |

## Reporting a Vulnerability

Do **not** open a public GitHub issue for security vulnerabilities.

Email **security@abcfinserve.com** with:

- A description of the vulnerability and its impact.
- Step-by-step reproduction instructions or a proof of concept.
- Affected repository paths, apps or services.
- Any suggested remediation.

You will receive an acknowledgement within **2 business days** and a triage
update within **5 business days**. We will keep you informed of progress
towards a fix and coordinate a disclosure date with you.

## Scope

In scope: all application code, infrastructure definitions and CI workflows
in this repository, plus the deployed investor, admin and partner
applications and backend APIs.

Out of scope: social engineering, denial-of-service via traffic flooding,
and attacks against third-party providers (exchanges, RTAs, payment gateways)
outside our control.

## Security Practices

- Secrets are injected at deploy time only; never commit credentials.
- Dependencies are scanned by Dependabot (`.github/dependabot.yml`).
- All changes reach `main` through reviewed pull requests with CI checks.
