-- RIFQ Supabase setup: run this entire file in the Supabase SQL Editor.
-- Browser clients use only the publishable key. Never put a secret/service-role key in the app.

create table if not exists public.places (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  data jsonb not null
);

create table if not exists public.reports (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  data jsonb not null
);

create table if not exists public.bookings (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null
);

create table if not exists public.reviews (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null
);

create table if not exists public.forum_posts (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  data jsonb not null
);

create table if not exists public.support_tickets (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null
);

create table if not exists public.messages (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  ticket_id text not null references public.support_tickets(id) on delete cascade,
  data jsonb not null
);

create index if not exists reports_owner_id_idx on public.reports(owner_id);
create index if not exists bookings_owner_id_idx on public.bookings(owner_id);
create index if not exists reviews_owner_id_idx on public.reviews(owner_id);
create index if not exists forum_posts_owner_id_idx on public.forum_posts(owner_id);
create index if not exists support_tickets_owner_id_idx on public.support_tickets(owner_id);
create index if not exists messages_owner_ticket_idx on public.messages(owner_id, ticket_id);

create or replace function public.is_rifq_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function public.is_rifq_admin() from public, anon;
grant execute on function public.is_rifq_admin() to authenticated;

create or replace function public.guard_place_updates()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if public.is_rifq_admin() then
    return new;
  end if;
  if new.owner_id is distinct from old.owner_id
    or (old.data - 'status') is distinct from (new.data - 'status')
    or new.data ->> 'status' is distinct from 'to_confirm' then
    raise exception 'Members may only mark a place as needing confirmation.';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_place_updates on public.places;
create trigger guard_place_updates
before update on public.places
for each row execute function public.guard_place_updates();

create or replace function public.guard_forum_post_updates()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  old_replies jsonb := coalesce(old.data -> 'replies', '[]'::jsonb);
  new_replies jsonb := coalesce(new.data -> 'replies', '[]'::jsonb);
begin
  if public.is_rifq_admin() then
    return new;
  end if;
  if new.owner_id is distinct from old.owner_id then
    raise exception 'Members cannot change a community post owner.';
  end if;
  if old.owner_id = auth.uid() then
    return new;
  end if;
  if (old.data - 'replies' - 'flagged') is distinct from (new.data - 'replies' - 'flagged') then
    raise exception 'Members may only reply to or flag a community post.';
  end if;
  if old_replies is distinct from new_replies then
    if jsonb_typeof(old_replies) <> 'array'
      or jsonb_typeof(new_replies) <> 'array'
      or jsonb_array_length(new_replies) <> jsonb_array_length(old_replies) + 1
      or not (new_replies @> old_replies) then
      raise exception 'A community reply must append one message.';
    end if;
  elsif (old.data -> 'flagged') is not distinct from (new.data -> 'flagged') then
    raise exception 'No permitted community post change was made.';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_forum_post_updates on public.forum_posts;
create trigger guard_forum_post_updates
before update on public.forum_posts
for each row execute function public.guard_forum_post_updates();

alter table public.places enable row level security;
alter table public.reports enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.forum_posts enable row level security;
alter table public.support_tickets enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Signed-in members read places" on public.places;
create policy "Signed-in members read places" on public.places
for select to authenticated using (true);
drop policy if exists "Admins add places" on public.places;
create policy "Admins add places" on public.places
for insert to authenticated with check (public.is_rifq_admin());
drop policy if exists "Members safely update places" on public.places;
create policy "Members safely update places" on public.places
for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null);
drop policy if exists "Admins delete places" on public.places;
create policy "Admins delete places" on public.places
for delete to authenticated using (public.is_rifq_admin());

drop policy if exists "Signed-in members read reports" on public.reports;
create policy "Signed-in members read reports" on public.reports
for select to authenticated using (true);
drop policy if exists "Members submit pending reports" on public.reports;
create policy "Members submit pending reports" on public.reports
for insert to authenticated with check (
  owner_id = auth.uid()
  and data ->> 'status' = 'pending'
  and coalesce(data ->> 'mine', 'false') = 'false'
);
drop policy if exists "Admins moderate reports" on public.reports;
create policy "Admins moderate reports" on public.reports
for update to authenticated using (public.is_rifq_admin()) with check (public.is_rifq_admin());
drop policy if exists "Admins delete reports" on public.reports;
create policy "Admins delete reports" on public.reports
for delete to authenticated using (public.is_rifq_admin());

drop policy if exists "Members read own bookings" on public.bookings;
create policy "Members read own bookings" on public.bookings
for select to authenticated using (owner_id = auth.uid() or public.is_rifq_admin());
drop policy if exists "Members create own bookings" on public.bookings;
create policy "Members create own bookings" on public.bookings
for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "Members update own bookings" on public.bookings;
create policy "Members update own bookings" on public.bookings
for update to authenticated using (owner_id = auth.uid() or public.is_rifq_admin())
with check (owner_id = auth.uid() or public.is_rifq_admin());
drop policy if exists "Members delete own bookings" on public.bookings;
create policy "Members delete own bookings" on public.bookings
for delete to authenticated using (owner_id = auth.uid() or public.is_rifq_admin());

drop policy if exists "Signed-in members read reviews" on public.reviews;
create policy "Signed-in members read reviews" on public.reviews
for select to authenticated using (true);
drop policy if exists "Members create own reviews" on public.reviews;
create policy "Members create own reviews" on public.reviews
for insert to authenticated with check (
  owner_id = auth.uid()
  and (data ->> 'stars')::integer between 1 and 5
);
drop policy if exists "Members update own reviews" on public.reviews;
create policy "Members update own reviews" on public.reviews
for update to authenticated using (owner_id = auth.uid() or public.is_rifq_admin())
with check (owner_id = auth.uid() or public.is_rifq_admin());
drop policy if exists "Members delete own reviews" on public.reviews;
create policy "Members delete own reviews" on public.reviews
for delete to authenticated using (owner_id = auth.uid() or public.is_rifq_admin());

drop policy if exists "Signed-in members read forum posts" on public.forum_posts;
create policy "Signed-in members read forum posts" on public.forum_posts
for select to authenticated using (true);
drop policy if exists "Members create own forum posts" on public.forum_posts;
create policy "Members create own forum posts" on public.forum_posts
for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "Members reply to or flag posts" on public.forum_posts;
create policy "Members reply to or flag posts" on public.forum_posts
for update to authenticated using (auth.uid() is not null)
with check (auth.uid() is not null);
drop policy if exists "Authors and admins delete forum posts" on public.forum_posts;
create policy "Authors and admins delete forum posts" on public.forum_posts
for delete to authenticated using (owner_id = auth.uid() or public.is_rifq_admin());

drop policy if exists "Members read own support tickets" on public.support_tickets;
create policy "Members read own support tickets" on public.support_tickets
for select to authenticated using (owner_id = auth.uid() or public.is_rifq_admin());
drop policy if exists "Members create own support tickets" on public.support_tickets;
create policy "Members create own support tickets" on public.support_tickets
for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "Members update own support tickets" on public.support_tickets;
create policy "Members update own support tickets" on public.support_tickets
for update to authenticated using (owner_id = auth.uid() or public.is_rifq_admin())
with check (owner_id = auth.uid() or public.is_rifq_admin());
drop policy if exists "Members delete own support tickets" on public.support_tickets;
create policy "Members delete own support tickets" on public.support_tickets
for delete to authenticated using (owner_id = auth.uid() or public.is_rifq_admin());

drop policy if exists "Members read ticket messages" on public.messages;
create policy "Members read ticket messages" on public.messages
for select to authenticated using (
  public.is_rifq_admin()
  or exists (
    select 1 from public.support_tickets ticket
    where ticket.id = messages.ticket_id and ticket.owner_id = auth.uid()
  )
);
drop policy if exists "Members create ticket messages" on public.messages;
create policy "Members create ticket messages" on public.messages
for insert to authenticated with check (
  owner_id = auth.uid()
  and coalesce(data ->> 'fromSupport', 'false') = 'false'
  and exists (
    select 1 from public.support_tickets ticket
    where ticket.id = messages.ticket_id and ticket.owner_id = auth.uid()
  )
);
drop policy if exists "Admins reply to support messages" on public.messages;
create policy "Admins reply to support messages" on public.messages
for insert to authenticated with check (public.is_rifq_admin() and data ->> 'fromSupport' = 'true');
drop policy if exists "Members delete own ticket messages" on public.messages;
create policy "Members delete own ticket messages" on public.messages
for delete to authenticated using (owner_id = auth.uid() or public.is_rifq_admin());

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.places, public.reports, public.bookings, public.reviews,
  public.forum_posts, public.support_tickets, public.messages to authenticated;
revoke all on public.places, public.reports, public.bookings, public.reviews,
  public.forum_posts, public.support_tickets, public.messages from anon;

with seed(id, name, cat, district, lat, lng, status, verified_at, criteria_code, door_width, note, address) as (
  values
    ('p1', 'Café Les Arcades', 'food', 'maarif', 33.5826, -7.6372, 'verified', '2026-02-14', 'yyuynyy', 90, 1, 'Rue Ibnou Nafiss, Maârif'),
    ('p2', 'Restaurant Dar Zitoun', 'food', 'gautier', 33.5885, -7.6301, 'declared', '2026-01-20', 'nyunnyy', 80, 2, 'Rue Jean Jaurès, Gautier'),
    ('p3', 'Pâtisserie Amande Douce', 'food', 'centre', 33.5942, -7.6178, 'verified', '2026-03-02', 'yuunnyy', 85, 1, 'Bd Mohammed V, Centre-ville'),
    ('p4', 'Snack Bab Lkbir', 'food', 'centre', 33.5921, -7.6149, 'to_confirm', '2026-01-08', 'nnunnuy', 0, 4, 'Rue Allal Ben Abdellah, Sidi Belyout'),
    ('p5', 'Galerie Les Tours', 'shop', 'maarif', 33.5868, -7.6325, 'verified', '2026-03-10', 'yyyyyyy', 120, 5, 'Bd Zerktouni, Maârif'),
    ('p6', 'Librairie Al Qalam', 'shop', 'gautier', 33.5893, -7.6268, 'declared', '2026-02-01', 'ynunnyy', 82, 3, 'Rue Taha Hussein, Gautier'),
    ('p7', 'Supermarché Maârif Frais', 'shop', 'maarif', 33.5801, -7.6398, 'to_confirm', '2026-01-15', 'uyunyun', 0, 6, 'Rue Abou Abbas El Sebti, Maârif'),
    ('p8', 'Clinique Al Amal', 'health', 'maarif', 33.5842, -7.6412, 'verified', '2026-03-18', 'yyyyyyy', 110, 5, 'Rue Normandie, Maârif'),
    ('p9', 'Pharmacie Gautier', 'health', 'gautier', 33.5871, -7.6312, 'verified', '2026-02-22', 'yyunnyy', 95, 1, 'Bd Moulay Youssef, Gautier'),
    ('p10', 'Cabinet Kiné Mouvement', 'health', 'centre', 33.5933, -7.6205, 'declared', '2026-01-27', 'nyynuyy', 78, 3, 'Rue Chaouia, Centre-ville'),
    ('p11', 'Arrondissement Maârif', 'admin', 'maarif', 33.5812, -7.6345, 'verified', '2026-03-05', 'yyuyyyy', 100, 1, 'Bd Bir Anzarane, Maârif'),
    ('p12', 'Bureau de poste Sidi Belyout', 'admin', 'centre', 33.5957, -7.6199, 'declared', '2026-02-09', 'nyunnyu', 88, 2, 'Place des Nations Unies, Sidi Belyout'),
    ('p13', 'Annexe administrative Gautier', 'admin', 'gautier', 33.5902, -7.6285, 'to_confirm', '2026-01-12', 'nnnnnuu', 0, 4, 'Rue d''Alger, Gautier'),
    ('p14', 'Espace d''art La Villa', 'culture', 'gautier', 33.5859, -7.6337, 'verified', '2026-03-12', 'yyyyuyy', 105, 5, 'Bd Brahim Roudani, Gautier'),
    ('p15', 'Cinéma Lumière', 'culture', 'centre', 33.5939, -7.6161, 'declared', '2026-02-16', 'ynunnyy', 90, 3, 'Rue Mohammed El Qorri, Centre-ville'),
    ('p16', 'Jardin public Gautier', 'culture', 'gautier', 33.5878, -7.6254, 'verified', '2026-03-20', 'yyuyyyu', 0, 1, 'Bd Moulay Youssef, Gautier'),
    ('p17', 'Station tram Centre', 'transport', 'centre', 33.5951, -7.6183, 'verified', '2026-03-15', 'yyuuuyy', 0, 1, 'Place des Nations Unies, Centre-ville'),
    ('p18', 'Gare routière du Port', 'transport', 'centre', 33.599, -7.612, 'to_confirm', '2026-01-05', 'uyynuyu', 0, 6, 'Bd Houphouët-Boigny, Sidi Belyout')
)
insert into public.places(id, owner_id, data)
select
  seed.id,
  null,
  jsonb_strip_nulls(jsonb_build_object(
    'id', seed.id,
    'name', seed.name || ' (démo)',
    'cat', seed.cat,
    'district', seed.district,
    'address', seed.address,
    'lat', seed.lat,
    'lng', seed.lng,
    'status', seed.status,
    'verifiedAt', seed.verified_at,
    'doorWidthCm', case when seed.door_width = 0 then null else seed.door_width end,
    'criteria', jsonb_build_object(
      'entrance', case substr(seed.criteria_code, 1, 1) when 'y' then 'yes' when 'n' then 'no' else 'unknown' end,
      'ramp', case substr(seed.criteria_code, 2, 1) when 'y' then 'yes' when 'n' then 'no' else 'unknown' end,
      'elevator', case substr(seed.criteria_code, 3, 1) when 'y' then 'yes' when 'n' then 'no' else 'unknown' end,
      'toilets', case substr(seed.criteria_code, 4, 1) when 'y' then 'yes' when 'n' then 'no' else 'unknown' end,
      'parking', case substr(seed.criteria_code, 5, 1) when 'y' then 'yes' when 'n' then 'no' else 'unknown' end,
      'circulation', case substr(seed.criteria_code, 6, 1) when 'y' then 'yes' when 'n' then 'no' else 'unknown' end,
      'welcome', case substr(seed.criteria_code, 7, 1) when 'y' then 'yes' when 'n' then 'no' else 'unknown' end
    ),
    'note', seed.note
  ))
from seed
on conflict (id) do nothing;

insert into public.reports(id, owner_id, data) values
  ('r1', null, '{"id":"r1","placeId":"p4","type":"entrance","description":"Marche de 15 cm à l''entrée, aucune rampe disponible.","status":"pending","prevStatus":"to_confirm","createdAt":"2026-03-21","mine":false}'::jsonb),
  ('r2', null, '{"id":"r2","placeId":"p7","type":"sidewalk","description":"Trottoir bloqué par des étals devant l''entrée principale.","status":"pending","prevStatus":"to_confirm","createdAt":"2026-03-22","mine":false}'::jsonb),
  ('r3', null, '{"id":"r3","placeId":"p18","type":"elevator","description":"Ascenseur du hall en panne depuis plusieurs jours.","status":"pending","prevStatus":"to_confirm","createdAt":"2026-03-23","mine":false}'::jsonb)
on conflict (id) do nothing;

insert into public.forum_posts(id, owner_id, data) values
  ('g1', null, '{"id":"g1","author":"Samira (démo)","text":"Quelqu''un connaît un café calme à Gautier, accessible avec une poussette adaptée ?","replies":[{"author":"Modération RIFQ","text":"Regardez les lieux « Vérifiée » du quartier dans RIFQ Place."}],"flagged":false}'::jsonb),
  ('g2', null, '{"id":"g2","author":"Rachid (démo)","text":"Premier week-end de répit depuis des mois. Merci aux familles du groupe pour vos conseils.","replies":[],"flagged":false}'::jsonb),
  ('g3', null, '{"id":"g3","author":"Leïla (démo)","text":"Comment préparez-vous les démarches administratives à l''arrondissement ?","replies":[],"flagged":false}'::jsonb)
on conflict (id) do nothing;

do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array['places', 'reports', 'bookings', 'reviews', 'forum_posts', 'support_tickets', 'messages']
    loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = table_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end;
$$;
