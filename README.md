# ANYDO — Independent Digital Solutions Studio

> **Anything you need. Everything digital.**  
> *Don't ask me what I can do. Tell me what you need.*

Premium, multilingual (**EN / DE / RO**) Next.js website built for **ANYDO**, an independent digital solutions studio serving international clients.

## Key Features

- **Brand & Design System**: Dark architectural palette (`#08090A`, `#111214`, `#18191B`, `#26282A`) with electric green accent (`#BEFF46`), Space Grotesk / Inter / JetBrains Mono typography, Bento Grid capabilities, and a lightweight abstract metallic hero visual.
- **Full Trilingual Localization (`next-intl`)**:
  - English (`en`) is always the default for new visitors (never auto-switched by browser `Accept-Language` or GeoIP).
  - Instant switching between `/en`, `/de`, and `/ro` with persistent cookie (`ANYDO_LOCALE`) and `localStorage` preference.
  - Localized SEO metadata, `hreflang` alternates, XML sitemap (`/sitemap.xml`), `robots.txt`, and dynamic per-locale Open Graph images.
- **Complete 12-Section One-Page Architecture + Legal Pages**:
  - Sticky Navbar with mobile drawer, Hero, Editorial Brand Statement, 10-Category Capabilities Bento Grid + Highlighted Custom Request Card, About, Selected Work (with neutral empty state when no real projects are published), 5-Step Process, Why ANYDO, Accessible FAQ Accordion, Real Project Inquiry Form, Dynamic Contact Channels, and Footer with Cookie Settings modal.
  - Localized `/privacy`, `/legal` (Impressum), and `/terms` pages.
- **Real Inquiry Backend (`/api/inquiry`)**:
  - Client & server-side Zod validation, input sanitization, file type/size/magic-byte verification, IP rate limiting, duplicate submission protection, honeypot field, optional Cloudflare Turnstile verification, and real email delivery via **Resend** or **SMTP (Nodemailer)**.
  - Never fakes success when email delivery is unconfigured.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, React 19)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS v4
- **Internationalization**: `next-intl` v4
- **Motion & Icons**: `motion`, `lucide-react`
- **Forms & Validation**: `react-hook-form`, `zod`, `@hookform/resolvers`
- **Email & Security**: `resend`, `nodemailer`, Cloudflare Turnstile, strict CSP & security headers
- **Testing**: Vitest, Playwright, `@axe-core/playwright`

## Documentation

- [Installation Guide](./INSTALL.md)
- [Configuration Guide](./CONFIGURATION.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Security Audit](./docs/SECURITY_AUDIT.md)
- [Environment Template](./.env.example)

## Quick Commands

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run test:translations
npm run test
npm run build
npm run test:e2e
```
