# Configuration Guide

All brand settings, contact channels, portfolio projects, legal details, and integrations are centralized so you never need to edit UI components to update business data.

## 1. Environment Variables (`.env.local` / Hosting Dashboard)

Copy `.env.example` and configure the following variables:

### Site URL

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL without trailing slash (e.g. `https://anydo.studio`). Used for canonical tags, `hreflang`, sitemap, `robots.txt`, and Open Graph metadata. |

### Contact Channels (Optional)

Only configured channels are displayed in the Contact section and Footer. Empty variables remain hidden.

| Variable | Example |
|---|---|
| `NEXT_PUBLIC_CONTACT_EMAIL` | `hello@yourdomain.com` |
| `NEXT_PUBLIC_CONTACT_WHATSAPP` | `+491234567890` or `https://wa.me/491234567890` |
| `NEXT_PUBLIC_CONTACT_DISCORD` | Discord user ID or invite URL |
| `NEXT_PUBLIC_CONTACT_LINKEDIN` | `https://linkedin.com/in/yourprofile` |

### Email Delivery (Required for Live Inquiry Form)

Choose `EMAIL_PROVIDER=resend` or `EMAIL_PROVIDER=smtp`:

- **Shared required fields**: `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL`
- **Resend**: `RESEND_API_KEY`
- **SMTP**: `SMTP_HOST`, `SMTP_PORT` (default `587`), `SMTP_SECURE` (`true`/`false`), `SMTP_USER`, `SMTP_PASS`

If email credentials are not configured, `/api/inquiry` returns HTTP `503` (`EMAIL_NOT_CONFIGURED`) and displays a clear localized error — it never fakes a successful submission.

### Spam Protection (Cloudflare Turnstile)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public Turnstile site key (renders the widget in the inquiry form) |
| `TURNSTILE_SECRET_KEY` | Server-side secret key used to verify tokens against Cloudflare |

### Rate Limiting & Uploads

| Variable | Default |
|---|---|
| `INQUIRY_RATE_LIMIT_MAX` | `5` requests per IP per window |
| `INQUIRY_RATE_LIMIT_WINDOW_MS` | `900000` (15 minutes) |
| `INQUIRY_MAX_FILE_SIZE_MB` | `5` MB per file |
| `INQUIRY_MAX_FILES` | `3` files per inquiry |

### Legal Notice / Impressum & GDPR Details (EU / Germany)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_LEGAL_ENTITY_NAME` | Legal name / sole proprietor / company name |
| `NEXT_PUBLIC_LEGAL_REPRESENTATIVE` | Responsible person name |
| `NEXT_PUBLIC_LEGAL_ADDRESS` | Street and house number |
| `NEXT_PUBLIC_LEGAL_CITY_COUNTRY` | Postal code, city, country |
| `NEXT_PUBLIC_LEGAL_EMAIL` | Legal contact email |
| `NEXT_PUBLIC_LEGAL_PHONE` | Optional phone number |
| `NEXT_PUBLIC_LEGAL_VAT_ID` | Optional VAT ID (USt-IdNr.) |
| `NEXT_PUBLIC_LEGAL_REGISTER_INFO` | Optional commercial register details |

Until these are populated, `/legal` and `/privacy` display an explicit pre-launch notice rather than fabricated legal details.

## 2. Central Code Configuration

- `src/config/site.ts`: Brand identity, supported locales, capability IDs, budget options, upload rules, and feature flags.
- `src/config/projects.ts`: Portfolio projects array (`PROJECTS`). Add verified projects here with localized `en`/`de`/`ro` descriptions, cover images in `public/images/`, tech stack, status, URL, and optional case studies.
- `messages/en.json`, `messages/de.json`, `messages/ro.json`: Complete translation dictionaries. Run `npm run test:translations` after any edits to guarantee 100% key parity.
