-- Passcode shared backend: Supabase Free
-- Run this in Supabase Dashboard > SQL Editor AFTER creating the project.
-- Then create your owner account in Authentication > Users and run the owner insert query in SETUP-SUPABASE.md.

create table if not exists public.passcode_config (
  id text primary key check (id = 'main'),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.passcode_owner (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.passcode_config enable row level security;
alter table public.passcode_owner enable row level security;

drop policy if exists "Anyone can read Passcode config" on public.passcode_config;
create policy "Anyone can read Passcode config"
on public.passcode_config for select to anon, authenticated using (true);

drop policy if exists "Only Passcode owner can insert config" on public.passcode_config;
create policy "Only Passcode owner can insert config"
on public.passcode_config for insert to authenticated
with check (exists (select 1 from public.passcode_owner o where o.user_id = auth.uid()));

drop policy if exists "Only Passcode owner can update config" on public.passcode_config;
create policy "Only Passcode owner can update config"
on public.passcode_config for update to authenticated
using (exists (select 1 from public.passcode_owner o where o.user_id = auth.uid()))
with check (exists (select 1 from public.passcode_owner o where o.user_id = auth.uid()));

drop policy if exists "Owner can read own owner row" on public.passcode_owner;
create policy "Owner can read own owner row"
on public.passcode_owner for select to authenticated using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('passcode-media', 'passcode-media', true, 52428800,
  array['video/mp4','video/webm','video/quicktime','video/ogg','audio/mpeg','audio/mp4','audio/ogg','audio/wav','image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 52428800;

drop policy if exists "Anyone can view Passcode media" on storage.objects;
create policy "Anyone can view Passcode media" on storage.objects for select
to anon, authenticated using (bucket_id = 'passcode-media');

drop policy if exists "Only Passcode owner can upload media" on storage.objects;
create policy "Only Passcode owner can upload media" on storage.objects for insert
to authenticated with check (bucket_id = 'passcode-media' and exists (
  select 1 from public.passcode_owner o where o.user_id = auth.uid()
));

drop policy if exists "Only Passcode owner can update media" on storage.objects;
create policy "Only Passcode owner can update media" on storage.objects for update
to authenticated using (bucket_id = 'passcode-media' and exists (
  select 1 from public.passcode_owner o where o.user_id = auth.uid()
)) with check (bucket_id = 'passcode-media' and exists (
  select 1 from public.passcode_owner o where o.user_id = auth.uid()
));

drop policy if exists "Only Passcode owner can delete media" on storage.objects;
create policy "Only Passcode owner can delete media" on storage.objects for delete
to authenticated using (bucket_id = 'passcode-media' and exists (
  select 1 from public.passcode_owner o where o.user_id = auth.uid()
));
