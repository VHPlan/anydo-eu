# Installation Guide

## Prerequisites

- **Node.js**: v20.x or newer (verified on Node.js v24.14.0)
- **npm**: v10.x or newer (verified on npm 11.9.0)

## Local Setup

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Create your local environment file**:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. **Configure environment variables** in `.env.local` (see [CONFIGURATION.md](./CONFIGURATION.md)).

4. **Start the development server**:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`. New visitors are automatically redirected to `/en`.

## Running Tests & Verification

```bash
# TypeScript strict check
npm run typecheck

# ESLint check
npm run lint

# Verify 100% EN / DE / RO translation parity
npm run test:translations

# Unit & API integration tests (Vitest)
npm run test

# Production build
npm run build

# End-to-end, responsive, screenshot & axe-core accessibility tests (Playwright)
# (Install Chromium once if not already present: npx playwright install chromium)
npm run test:e2e
```
