# Security policy

## Scope

WizardCashier v0.2.1 is a localhost development preview, not a production-ready payment system. Do not expose its HTTP server publicly or use production payment credentials.

## Reporting a vulnerability

Contact the repository maintainer privately. If GitHub private vulnerability reporting is enabled, use the repository Security tab. Do not post secrets, personal data, or exploitable details in public issues. Include the affected version, reproduction steps and a sanitized error message. No response-time guarantee is currently established.

## Protecting local data

- Never commit `.env`, databases, backups, session tokens or API keys.
- Use fictional data in screenshots and redact account identifiers and payment information.
- Rotate any exposed credentials immediately; removing a file from the latest commit does not remove it from Git history.
- Keep backups in a protected location and reconcile payment records after restore.

## Known limitations

Local HTTP, in-memory sessions, client-side business logic, HTML interpolation and non-atomic updates across the two databases require further review before production deployment. QRIS is Sandbox-only; webhook and interrupted-payment recovery are not implemented.
