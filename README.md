# HomeKonnect Brochure Management

A Next.js application for managing property brochures with Supabase authentication, Supabase Storage, and Prismic hierarchy data.

## Features

- Supabase email/password authentication
- Two roles only: `admin` and `viewer`
- New users default to the `viewer` role
- Admin-only user access page for role changes
- Brochure upload, download, and soft delete
- Brochure metadata stored in Supabase Postgres
- Brochure files stored in Supabase Storage
- Integration with Prismic for city, builder, and property mapping

## Setup

1. Install dependencies with `npm install`
2. Copy `.env.example` to `.env.local`
3. Add your Supabase and Prismic values
4. Run the SQL in [supabase/schema.sql](/e:/HK_Eco/Deployment_folder/HomeKonnectInternalProject/supabase/schema.sql)
5. In Supabase, promote the first admin manually:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@company.com';
```

6. Start the app with `npm run dev`

## Environment Variables

Use the values in `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SUPABASE_BROCHURES_BUCKET=brochures
NEXT_APP_CONTENT_DELIVERY_SPACE_ID=
NEXT_APP_CONTENT_DELIVERY_TOKEN=
NEXT_APP_GTAG=
NEXT_APP_RECAPTCHA_KEY=
```

## Notes

- Store brochure PDFs in Supabase Storage, not inside the database. The database should keep metadata, hierarchy references, file path, uploader, and soft-delete flags.
- Viewer users can browse and download brochures.
- Admin users can browse, download, upload, archive, and manage user roles.
- Deletes are soft only. Files remain in storage unless you explicitly clean them up later.
