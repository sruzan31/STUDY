# Supabase setup

The app's authentication, private workspaces and sourced directories require a Supabase project. No project credentials or production records are included in this repository.

## Configure the app

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project's URL and public anon/publishable key.
4. Never put a `service_role` key in a `VITE_` variable or browser code.
5. In Supabase Authentication settings, set the site URL and allowed redirect URLs for local development and the production origin.

## Apply the initial schema

Apply `supabase/migrations/202612090001_initial_platform.sql` once to a new project using the Supabase SQL Editor or the Supabase CLI. It creates the profile and company records, RLS policies, introduction-request functions, and private storage bucket.

This is an initial migration, not an idempotent reset script. Do not run it a second time on an existing schema. Review and test the policies in a non-production project before inviting users.

## Run locally

```sh
npm install
npm run dev
```

The public directories intentionally remain empty until sourced records are curated. Founder- and investor-submitted records are labeled as self-reported; only an authorized data steward should publish records as externally verified. Financial data must include its metric type, currency, source and observation date. Do not treat private valuations as market capitalization.

## Publishing photographs and logos

The public UI only displays database-supplied photographs and logos after a trusted data steward has reviewed the exact asset, source, attribution and usage rights. The `logo_reviewed_at`, `portrait_reviewed_at` and `image_reviewed_at` fields are deliberately not writable by ordinary authenticated clients. Set the relevant timestamp only through a trusted server-side/admin workflow after review; never expose a Supabase `service_role` key in the browser. Editing an asset URL, source, credit, license or permission automatically clears its review timestamp. An unreviewed image remains hidden and the UI shows a neutral placeholder.

Permission strings such as `cc-by-4.0` and `public-domain` describe the submitted rights claim; they do not prove that the claim is valid. Confirm the original source and applicable license before approving. Also verify the depicted person or company, check that the image has not been reused for a different person or startup card, and do not use a founder portrait as a company's cover photo. For static global-company assets, use the reviewed registry in `src/media-registry.js`; keep each portrait associated with its verified person and each logo with its company.

## Current limitations

The migration has not been applied to a live Supabase project, and this repository has no production Supabase credentials. Authentication, RLS, storage and two-account permission behavior therefore still need integration testing in a configured project. No company, investor, opportunity or editorial records are seeded by default.
