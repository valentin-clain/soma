-- ═══════════════════════════════════════════════════════════════
--  SŌMA · schéma Supabase (à coller dans SQL Editor › New query › Run)
--  Idempotent : peut être relancé sans casser l'existant.
-- ═══════════════════════════════════════════════════════════════

-- 1 · Données de l'app (même structure que le stockage actuel)
--     path = data/users/<espace>/<coach|soma>/<collection>/<id>
create table if not exists public.kv (
  path  text primary key,
  coll  text not null,
  id    text not null,
  ws    uuid not null,
  data  jsonb,
  upd   timestamptz not null default now()
);
create index if not exists kv_coll_idx on public.kv (coll);
create index if not exists kv_ws_idx on public.kv (ws);
alter table public.kv replica identity full;

-- 2 · Qui a accès à quoi
create table if not exists public.members (
  user_id   uuid not null references auth.users(id) on delete cascade,
  coach_id  uuid not null,
  cid       text not null,                      -- fiche athlète (ex. valentin-clain)
  role      text not null check (role in ('coach','athlete')),
  created_at timestamptz not null default now(),
  primary key (user_id, coach_id, cid)
);

-- 3 · Clés d'accès données par le coach (une par athlète, usage unique)
create table if not exists public.invites (
  key        text primary key,
  coach_id   uuid,
  cid        text,
  role       text not null default 'athlete' check (role in ('coach','athlete')),
  note       text,
  created_at timestamptz not null default now(),
  used_by    uuid,
  used_at    timestamptz,
  revoked    boolean not null default false
);

alter table public.kv      enable row level security;
alter table public.members enable row level security;
alter table public.invites enable row level security;

-- ── fonctions d'accès (security definer = lisent members sans boucle RLS)
create or replace function public.soma_is_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from members where user_id = auth.uid() and coach_id = auth.uid() and role = 'coach');
$$;

create or replace function public.soma_can(p text, w uuid, writing boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select
    w = auth.uid()
    or exists (
      select 1 from members m
      where m.user_id = auth.uid() and m.role = 'athlete' and m.coach_id = w
        and (
             starts_with(p, 'data/users/' || w || '/coach/ov/' || m.cid || '~')
          or p = 'data/users/' || w || '/coach/msgs/' || m.cid
          or (not writing and (
                 starts_with(p, 'data/users/' || w || '/coach/ov/_lib~')
              or p = 'data/users/' || w || '/coach/seed/' || m.cid
              or p = 'data/users/' || w || '/coach/seed/_lib'))
        )
    );
$$;

drop policy if exists kv_sel on public.kv;
drop policy if exists kv_ins on public.kv;
drop policy if exists kv_upd on public.kv;
drop policy if exists kv_del on public.kv;
create policy kv_sel on public.kv for select to authenticated using (soma_can(path, ws, false));
create policy kv_ins on public.kv for insert to authenticated with check (soma_can(path, ws, true) and ws = split_part(path,'/',3)::uuid);
create policy kv_upd on public.kv for update to authenticated using (soma_can(path, ws, true)) with check (soma_can(path, ws, true));
create policy kv_del on public.kv for delete to authenticated using (ws = auth.uid());

drop policy if exists mem_sel on public.members;
drop policy if exists mem_del on public.members;
create policy mem_sel on public.members for select to authenticated using (user_id = auth.uid() or coach_id = auth.uid());
create policy mem_del on public.members for delete to authenticated using (coach_id = auth.uid() and user_id <> auth.uid());

drop policy if exists inv_sel on public.invites;
drop policy if exists inv_upd on public.invites;
create policy inv_sel on public.invites for select to authenticated using (coach_id = auth.uid());
create policy inv_upd on public.invites for update to authenticated using (coach_id = auth.uid()) with check (coach_id = auth.uid());

-- ── mes accès (après connexion)
create or replace function public.soma_access()
returns table(coach_id uuid, cid text, role text)
language sql stable security definer set search_path = public as $$
  select coach_id, cid, role from members where user_id = auth.uid() order by role, created_at;
$$;

-- ── utiliser une clé (à la 1re connexion)
create or replace function public.soma_redeem(k text)
returns table(coach_id uuid, cid text, role text)
language plpgsql security definer set search_path = public as $$
declare inv invites;
begin
  if auth.uid() is null then raise exception 'Connecte-toi d''abord'; end if;
  select * into inv from invites where upper(key) = upper(trim(k)) for update;
  if not found or inv.revoked then raise exception 'Clé inconnue ou désactivée'; end if;
  if inv.used_by is not null and inv.used_by <> auth.uid() then raise exception 'Cette clé a déjà été utilisée'; end if;
  if inv.role = 'coach' then
    insert into members(user_id, coach_id, cid, role) values (auth.uid(), auth.uid(), coalesce(inv.cid,'moi'), 'coach') on conflict do nothing;
  else
    insert into members(user_id, coach_id, cid, role) values (auth.uid(), inv.coach_id, inv.cid, 'athlete') on conflict do nothing;
  end if;
  update invites set used_by = auth.uid(), used_at = now() where key = inv.key;
  return query select m.coach_id, m.cid, m.role from members m where m.user_id = auth.uid();
end $$;

-- ── le coach crée une clé pour un athlète
create or replace function public.soma_invite(p_cid text, p_note text default null)
returns text language plpgsql security definer set search_path = public as $$
declare k text;
begin
  if not soma_is_coach() then raise exception 'Réservé au coach'; end if;
  k := 'SOMA-' || upper(substr(md5(random()::text || clock_timestamp()::text),1,4)) || '-' || upper(substr(md5(random()::text),1,4));
  update invites set revoked = true where coach_id = auth.uid() and cid = p_cid and used_by is null and not revoked;
  insert into invites(key, coach_id, cid, role, note) values (k, auth.uid(), p_cid, 'athlete', p_note);
  return k;
end $$;

-- ── le coach coupe l'accès d'un athlète
create or replace function public.soma_revoke(p_cid text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not soma_is_coach() then raise exception 'Réservé au coach'; end if;
  delete from members where coach_id = auth.uid() and cid = p_cid and role = 'athlete';
  update invites set revoked = true where coach_id = auth.uid() and cid = p_cid and used_by is null;
end $$;

-- ── état des accès de mes athlètes (pour l'écran Réglages)
create or replace function public.soma_access_list()
returns table(cid text, email text, since timestamptz, pending_key text)
language sql stable security definer set search_path = public as $$
  with c as (select distinct cid from members where coach_id = auth.uid() and role = 'athlete'
             union select distinct cid from invites where coach_id = auth.uid() and not revoked)
  select c.cid,
         (select u.email from members m join auth.users u on u.id = m.user_id where m.coach_id = auth.uid() and m.cid = c.cid and m.role='athlete' limit 1),
         (select min(m.created_at) from members m where m.coach_id = auth.uid() and m.cid = c.cid and m.role='athlete'),
         (select i.key from invites i where i.coach_id = auth.uid() and i.cid = c.cid and i.used_by is null and not i.revoked order by created_at desc limit 1)
  from c where soma_is_coach();
$$;

grant execute on function public.soma_access, public.soma_redeem, public.soma_invite, public.soma_revoke, public.soma_access_list, public.soma_is_coach to authenticated;

-- droits d'accès aux tables (les nouveaux projets ne les donnent plus d'office)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.kv to authenticated;
grant select, delete on public.members to authenticated;
grant select, update on public.invites to authenticated;

-- 4 · Temps réel (coach ↔ athlète sans recharger)
do $$ begin
  alter publication supabase_realtime add table public.kv;
exception when duplicate_object then null; end $$;

-- 5 · Fichiers (photos, vidéos, PDF) : bucket privé « soma »
--     chemins : blobs/<espace>/<…>  et  files/<espace>/<…>
insert into storage.buckets (id, name, public, file_size_limit)
values ('soma','soma', false, 524288000)
on conflict (id) do nothing;

create or replace function public.soma_ws_ok(n text) returns boolean
language sql stable security definer set search_path = public as $$
  select (storage.foldername(n))[2] = auth.uid()::text
      or exists(select 1 from members m where m.user_id = auth.uid() and m.coach_id::text = (storage.foldername(n))[2]);
$$;

drop policy if exists soma_obj_sel on storage.objects;
drop policy if exists soma_obj_ins on storage.objects;
drop policy if exists soma_obj_del on storage.objects;
create policy soma_obj_sel on storage.objects for select to authenticated using (bucket_id = 'soma' and soma_ws_ok(name));
create policy soma_obj_ins on storage.objects for insert to authenticated with check (bucket_id = 'soma' and soma_ws_ok(name));
create policy soma_obj_del on storage.objects for delete to authenticated using (bucket_id = 'soma' and (storage.foldername(name))[2] = auth.uid()::text);

-- 6 · TA clé coach (une seule fois) : elle s'affiche en bas après « Run »
insert into public.invites(key, role, cid, note)
select 'SOMA-COACH-' || upper(substr(md5(random()::text),1,6)), 'coach', 'valentin-clain', 'clé coach de départ'
where not exists (select 1 from public.invites where role = 'coach');
select key as "TA CLÉ COACH (à garder)" from public.invites where role = 'coach' and used_by is null;
