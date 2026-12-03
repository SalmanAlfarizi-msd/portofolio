-- ============================================================
--  Jalankan sekali di Supabase → SQL Editor → New query → Run
-- ============================================================

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 50),
  content text not null check (char_length(content) between 1 and 500),
  avatar_url text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists comments_created_at_idx on public.comments (created_at desc);

-- Row Level Security: publik hanya boleh MEMBACA komentar yang tidak disembunyikan.
-- Menulis hanya lewat server (service role / koneksi database), tidak dari browser.
alter table public.comments enable row level security;
drop policy if exists "public read visible comments" on public.comments;
create policy "public read visible comments" on public.comments
  for select to anon, authenticated using (is_hidden = false);

-- Bucket foto profil (publik untuk dibaca, upload hanya via service role)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 1048576, array['image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 1048576, allowed_mime_types = array['image/webp'];

-- Moderasi: sembunyikan komentar →  update public.comments set is_hidden = true where id = '...';
