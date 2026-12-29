This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Environment variables

Set these in the deployment environment (or a local `.env.local` file):

- `GEMINI_API_KEY` — server-only Gemini API key required for diagnosis.
- `GEMINI_MODEL` — optional Gemini model override; defaults to `gemini-3.5-flash-lite`. If the configured model is unavailable, diagnosis retries with the default.
- `NEXT_PUBLIC_ADSENSE_CLIENT_ID` — AdSense publisher ID (`ca-pub-...`).
- `NEXT_PUBLIC_ADSENSE_SLOT_ID` — responsive ad unit slot ID from AdSense.

The AdSense slot is not rendered until both valid AdSense IDs are configured. The site owner must create the ad unit and complete Google's publisher approval before ads can serve.

To sync the code shop catalog to Supabase, run `npm run seed:shops` with `SUPABASE_SERVICE_ROLE_KEY` set in your local `.env.local`. Keep that key server-side only; never prefix it with `NEXT_PUBLIC_` or commit it.

Admin shop-request review requires the base and auth schemas, then `app/supabase_admin_shops_migration.sql` followed by `supabase_launch_migration.sql`, applied in the Supabase SQL Editor.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
