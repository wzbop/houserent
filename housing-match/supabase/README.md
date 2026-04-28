# Housing Match + Supabase Setup

This project now supports two modes:

- `Preview mode`: works immediately, stores data in the current browser
- `Live mode`: uses Supabase for real submissions, staff auth, admin reads, and photo storage

The app automatically switches to live mode after you fill in `scripts/config.js`.

## 1. Create a Supabase project

Create a project in Supabase, then copy:

- Project URL
- Public anon key

## 2. Run the database and storage setup

Open the SQL editor in Supabase and run:

- `supabase/schema.sql`

That file creates:

- `admin_users`
- `student_requests`
- `landlord_submissions`
- `property-photos` storage bucket
- row-level security policies for public submission + admin-only review

## 3. Create your first staff user

Create a user in Supabase Auth with email + password.

The frontend does not include public signup for staff. This is deliberate.

## 4. Grant that user admin access

After the user exists in Auth, run this in the SQL editor:

```sql
insert into public.admin_users (user_id)
select id
from auth.users
where email = 'you@example.com'
on conflict (user_id) do nothing;
```

Replace `you@example.com` with your real staff email.

## 5. Add your project keys to the frontend

Edit:

- `scripts/config.js`

Fill in:

```js
window.HousingMatchConfig = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabaseAnonKey: "YOUR-ANON-KEY",
  storageBucket: "property-photos",
  signedUrlTtlSeconds: 3600
};
```

Once those values are present, the app switches from preview mode to live mode automatically.

## 6. Test the live flow

1. Open `index.html`
2. Submit a student request
3. Submit a landlord property
4. Go to `#/login`
5. Sign in with your staff email + password
6. Confirm the admin dashboard shows the real submissions

## Notes

- Admin UI is still lazy-loaded only after an authorized sign-in.
- Admin permissions are enforced in Supabase by row-level security, not by hidden frontend code.
- Property photos are stored in a private bucket and shown in the admin UI through signed URLs.
- Public forms currently write directly to Supabase with RLS-protected insert policies. If you later need stronger anti-spam controls, the next upgrade is adding CAPTCHA or moving form submission behind Supabase Edge Functions.
