# Editorial platform setup
This repository now contains a Next.js portal scaffold and a Supabase schema for a private manuscript workflow. The existing public journal pages remain in the repository; Vercel must be switched to the Next.js framework preset to run the portal routes.

## 1. Create Supabase
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/migrations/0001_initial_schema.sql`.
3. In Project Settings → API, copy the Project URL and anon/publishable key.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel Project → Settings → Environment Variables (Production, Preview and Development).
5. Redeploy after saving the variables.
6. In Authentication → URL Configuration, set the Site URL to the Vercel domain and add the production and preview callback URLs.

## 2. Vercel
Set Framework Preset to **Next.js**, Root Directory to `./`, Build Command to default, Output Directory to default. Keep secrets out of GitHub. The Supabase service-role key must never be placed in a NEXT_PUBLIC variable or browser code.

## 3. First administrator
Create the first user through Supabase Auth. Copy that user's UUID from Authentication → Users, then run:
`insert into public.user_roles(user_id,role) values ('USER-UUID','admin');`
Assign editor/reviewer roles only to approved people.

## Current implementation boundary
The initial portal includes authentication entry, a manuscript submission form, private storage upload, and the initial relational schema/RLS for editorial assignments, reviewer reports, decisions and audit records. It is a scaffold, not yet a production-complete editorial system: author co-author management UI, editor assignment UI, reviewer invitation/acceptance, decision workflow, email notifications, malware scanning, backup policy, privacy/legal review and end-to-end security testing remain to be implemented before public submissions are opened.

## Data protection
Use real institutional policies and verified editorial appointments. Never put confidential manuscripts, reviewer identities, author personal data or credentials in the public Git repository. Enable MFA for administrators, restrict admin accounts, configure backups and test row-level security before launch.