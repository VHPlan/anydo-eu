# Deployment Guide

Do not publish to production until the brand owner has verified all environment variables, email delivery credentials, Cloudflare Turnstile keys, and legal Impressum/GDPR disclosures.

## Pre-Launch Checklist

- [ ] Set `NEXT_PUBLIC_SITE_URL` to your real HTTPS domain (`https://anydo.eu`).
- [ ] Configure `EMAIL_PROVIDER` (`resend` or `smtp`) with verified sender domain (`INQUIRY_FROM_EMAIL`) and recipient (`INQUIRY_TO_EMAIL`).
- [ ] Configure Cloudflare Turnstile keys (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`) for your production domain.
- [ ] Populate desired public contact channels (`NEXT_PUBLIC_CONTACT_*`).
- [ ] Populate and legally review all `NEXT_PUBLIC_LEGAL_*` Impressum & DSGVO details.
- [ ] Run `npm run typecheck && npm run lint && npm run test:translations && npm run test && npm run build`.
- [ ] Run a live test submission on the staging/production URL and verify real email receipt (with and without an attachment).

## Deploying to Vercel (Recommended)

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel (framework preset: **Next.js**).
3. Add all required environment variables from `.env.example`.
4. Deploy to a Preview URL first, test EN/DE/RO routing, form submission, and headers.
5. Attach your custom domain and promote to Production once approved.

## Deploying to a Node.js VPS / Docker

```bash
npm ci
npm run build
NODE_ENV=production npm run start -- -H 0.0.0.0 -p 3000
```

Place behind a reverse proxy (Caddy or Nginx) with automatic TLS/HTTPS and `X-Forwarded-For` header forwarding so IP rate limiting works accurately.

## Running Lighthouse Against Production

```bash
npx lighthouse https://anydo.eu/en --view
npx lighthouse https://anydo.eu/de --view
npx lighthouse https://anydo.eu/ro --view
```
