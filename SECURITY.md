# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `main` (production) | Yes |

## Security Controls

- **Static-only architecture**: The application executes strictly in the browser using static assets, ES modules, and WebGL 2 with no backend credentials or secret tokens.
- **HTTP security headers**: Production deployments via Vercel enforce `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **External links**: Outbound links use `rel="noopener noreferrer"` to prevent reverse tabnabbing.
- **Repository hygiene**: Secrets, `.env` files, and local `.vercel` metadata are excluded via `.gitignore`.

## Reporting a Vulnerability

If you discover a security vulnerability, please do not open a public issue with exploit details. Instead, contact the repository owner privately via GitHub Security Advisories (`Security` -> `Advisories` -> `Report a vulnerability`).
