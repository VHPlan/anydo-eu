# Security & Privacy Audit — ANYDO

## Controls Implemented

1. **HTTP Security Headers (`next.config.ts`)**:
   - `Content-Security-Policy` (restricts scripts, frames, form-action, object-src, frame-ancestors `'none'`, `upgrade-insecure-requests`, permitting only `'self'` and `https://challenges.cloudflare.com`).
   - `Strict-Transport-Security` (`max-age=63072000; includeSubDomains; preload`).
   - `X-Frame-Options: DENY`.
   - `X-Content-Type-Options: nosniff`.
   - `Referrer-Policy: strict-origin-when-cross-origin`.
   - `Permissions-Policy` disabling camera, microphone, geolocation, and FLoC.
   - `poweredByHeader: false`.

2. **Inquiry Endpoint Hardening (`src/app/api/inquiry/route.ts`)**:
   - Origin/Host CSRF validation.
   - Sliding-window per-IP rate limiting (`429` + `Retry-After`).
   - SHA-256 duplicate submission suppression (`409`).
   - Honeypot spam trap.
   - Server-side Cloudflare Turnstile verification when `TURNSTILE_SECRET_KEY` is configured.
   - Strict Zod schema validation and control-character sanitization.
   - Attachment count, file size, extension, MIME type, AND magic-byte signature validation (`%PDF`, PNG, JPEG, WEBP, ZIP, non-binary TXT) + filename sanitization against path traversal.
   - HTML entity escaping in outgoing email templates (`src/lib/mailer.ts`).
   - `Cache-Control: no-store` on API responses.

3. **Dependency Audit**:
   - `npm audit --omit=dev`: **0 vulnerabilities** (verified at build time).

4. **Privacy by Design (GDPR / DSGVO)**:
   - Zero third-party analytics or advertising trackers.
   - Strictly necessary storage only (`ANYDO_LOCALE` language preference cookie + Turnstile security when enabled).
   - Dedicated localized Privacy Policy, Legal Notice / Impressum, Terms, and Cookie Settings modal.

## Operational Notes / Limitations

- **In-memory rate limiting**: `src/lib/rate-limit.ts` uses an in-memory store suitable for single-instance Node/VPS deployments and moderate traffic. On multi-region serverless deployments, consider backing rate limiting with Upstash Redis or Cloudflare WAF rate-limiting rules for strict global enforcement.
- **Legal review**: Operator Impressum and GDPR controller details must be populated via environment variables and reviewed by qualified legal counsel before public launch in Germany/EU.
