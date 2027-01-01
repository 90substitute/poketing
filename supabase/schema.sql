begin;
-- =============================================================================
-- 포켓팅 (Poketing) Supabase PostgreSQL Schema, RLS Policies & Matching RPCs
-- Supabase SQL Editor에 전체 복사 후 그대로 실행할 수 있습니다.
-- =============================================================================

-- 1. Tables -------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(trim(nickname)) between 1 and 24),
  gender text not null check (gender in ('male', 'female', 'other')),
  seeking_gender text not null check (seeking_gender in ('male', 'female', 'all')),
  age int not null check (age between 18 and 99),
  region text not null,
  bio text default '',
  height_cm int not null check (height_cm between 130 and 230),
  height_tier int not null check (height_tier between 0 and 2),
  silhouette_type int not null check (silhouette_type between 0 and 4),
  physique_bucket text not null,
  pokemon_id int not null,
  pokemon_name text not null,
  pokemon_sync_rate int not null check (pokemon_sync_rate between 64 and 98),
  sub_cluster text not null check (sub_cluster in ('cute', 'chic', 'sharp', 'warm')),
  feature_vector float8[] not null check (array_length(feature_vector, 1) = 10),
  preferred_height_tiers int[] not null default '{0,1,2}',
  preferred_silhouettes int[] not null default '{0,1,2,3,4}',
  preferred_subclusters text[] not null default '{cute,chic,sharp,warm}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.private_contacts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  contact_type text not null check (contact_type = 'instagram'),
  contact_value text not null check (char_length(trim(contact_value)) between 1 and 160),
  updated_at timestamptz not null default now()
);

create table if not exists public.likes (
  from_user_id uuid not null references public.profiles(id) on delete cascade,
  to_user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (from_user_id, to_user_id),
  constraint likes_no_self_like check (from_user_id <> to_user_id)
);

-- Indexes for fast matching & mutual checks
create index if not exists idx_profiles_gender_seeking
  on public.profiles (gender, seeking_gender);
create index if not exists idx_profiles_bucket
  on public.profiles (physique_bucket);
create index if not exists idx_likes_from_user
  on public.likes (from_user_id);
create index if not exists idx_likes_to_user
  on public.likes (to_user_id);

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_private_contacts_updated_at on public.private_contacts;
create trigger trg_private_contacts_updated_at
  before update on public.private_contacts
  for each row execute function public.set_updated_at();

-- 2. Row Level Security (RLS) -------------------------------------------------

alter table public.profiles enable row level security;
alter table public.private_contacts enable row level security;
alter table public.likes enable row level security;

-- Reject invalid writes without silently changing previously registered heights.
alter table public.profiles drop constraint if exists profiles_height_cm_check;
alter table public.profiles add constraint profiles_height_cm_check
  check (height_cm between 130 and 230) not valid;
do $$
begin
  if not exists (select from public.profiles where height_cm not between 130 and 230) then
    alter table public.profiles validate constraint profiles_height_cm_check;
  end if;
end $$;

alter table public.profiles alter column feature_vector drop not null;
alter table public.profiles add column if not exists is_active boolean not null default true;
-- Quarantine legacy contacts in place until their owner updates them.
alter table public.private_contacts drop constraint if exists instagram_only;
alter table public.private_contacts add constraint instagram_only check
  (contact_type='instagram' and contact_value ~ '^@[a-z0-9._]{1,30}$') not valid;

create table if not exists public.blocks (
  actor uuid references public.profiles on delete cascade,
  target uuid references public.profiles on delete cascade,
  primary key(actor,target), check(actor<>target)
);
create table if not exists public.reports (
  actor uuid not null references public.profiles on delete cascade,
  target uuid not null references public.profiles on delete cascade,
  reason text not null check(length(trim(reason)) between 1 and 300),
  created_at timestamptz not null default now(), check(actor<>target)
);
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
revoke all on public.blocks,public.reports from public,anon,authenticated;
grant insert on public.blocks,public.reports to authenticated;
drop policy if exists own_block on public.blocks;
create policy own_block on public.blocks for insert to authenticated with check(actor=auth.uid());
drop policy if exists own_report on public.reports;
create policy own_report on public.reports for insert to authenticated with check(actor=auth.uid());

create or replace function public.can_pair(other_id uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select from public.profiles a, public.profiles b
    where a.id=auth.uid() and b.id=other_id and a.id<>b.id and a.is_active and b.is_active
    and not exists(select from public.blocks x where (x.actor,x.target) in ((a.id,b.id),(b.id,a.id))))
$$;

create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  delete from auth.users where id=auth.uid();
end $$;

drop function if exists public.get_recommended_matches(int);
drop function if exists public.get_mutual_matches();
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- private_contacts: ZERO LEAKAGE POLICY
-- Readable ONLY by owner OR when mutual likes (auth.uid() -> user_id AND user_id -> auth.uid()) BOTH exist.
drop policy if exists "private_contacts_select_self_or_mutual" on public.private_contacts;
create policy "private_contacts_select_self_or_mutual"
  on public.private_contacts
  for select
  to authenticated
  using (user_id=auth.uid() or (
    public.can_pair(user_id) and contact_type='instagram' and contact_value ~ '^@[a-z0-9._]{1,30}$'
    and exists(select from public.likes where from_user_id=auth.uid() and to_user_id=private_contacts.user_id)
    and exists(select from public.likes where to_user_id=auth.uid() and from_user_id=private_contacts.user_id)
  ));

drop policy if exists "private_contacts_insert_own" on public.private_contacts;
create policy "private_contacts_insert_own"
  on public.private_contacts
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "private_contacts_update_own" on public.private_contacts;
create policy "private_contacts_update_own"
  on public.private_contacts
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- likes: selectable only by sender or receiver; insertable/deletable only by sender
drop policy if exists "likes_select_participant" on public.likes;
create policy "likes_select_participant"
  on public.likes
  for select
  to authenticated
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);

drop policy if exists "likes_insert_own" on public.likes;
create policy "likes_insert_own"
  on public.likes
  for insert
  to authenticated
  with check (auth.uid() = from_user_id and public.can_pair(to_user_id));

drop policy if exists "likes_delete_own" on public.likes;
create policy "likes_delete_own"
  on public.likes
  for delete
  to authenticated
  using (auth.uid() = from_user_id);

-- 3. Matching Helper & Asymmetric Geometric Mean RPCs -------------------------

create or replace function public.compute_directional_score(
  p_pref_heights int[],
  p_pref_silhouettes int[],
  p_pref_subclusters text[],
  p_my_region text,
  p_target_height int,
  p_target_silhouette int,
  p_target_subcluster text,
  p_target_region text
)
returns float8
language sql
immutable
as $$
  select least(
    1.0::float8,
    greatest(
      0.2::float8,
      0.2::float8
      + (
          (case when p_target_height = any(coalesce(p_pref_heights, '{0,1,2}'::int[])) then 1.0 else 0.0 end)
        + (case when p_target_silhouette = any(coalesce(p_pref_silhouettes, '{0,1,2,3,4}'::int[])) then 1.0 else 0.0 end)
        + (case when p_target_subcluster = any(coalesce(p_pref_subclusters, '{cute,chic,sharp,warm}'::text[])) then 1.0 else 0.0 end)
      ) / 3.0 * 0.72
      + (case when p_my_region = p_target_region then 0.12 else 0.0 end)
    )
  );
$$;

-- RPC 1: Recommended matches (asymmetric geometric mean, NEVER exposes private_contacts)
create or replace function public.get_recommended_matches(p_limit int default 30)
returns table (
  id uuid,
  nickname text,
  age int,
  region text,
  bio text,
  physique_bucket text,
  pokemon_id int,
  pokemon_name text,
  match_score int
)
language sql
security definer
set search_path = ''
as $$
  with me as (
    select * from public.profiles where id = auth.uid()
  ),
  scored as (
    select
      b.id,
      b.nickname,
      b.gender,
      b.seeking_gender,
      b.age,
      b.region,
      b.bio,
      b.height_cm,
      b.height_tier,
      b.silhouette_type,
      b.physique_bucket,
      b.pokemon_id,
      b.pokemon_name,
      b.pokemon_sync_rate,
      b.sub_cluster,
      b.feature_vector,
      b.preferred_height_tiers,
      b.preferred_silhouettes,
      b.preferred_subclusters,
      b.created_at,
      public.compute_directional_score(
        a.preferred_height_tiers,
        a.preferred_silhouettes,
        a.preferred_subclusters,
        a.region,
        b.height_tier,
        b.silhouette_type,
        b.sub_cluster,
        b.region
      ) as s_a_to_b,
      public.compute_directional_score(
        b.preferred_height_tiers,
        b.preferred_silhouettes,
        b.preferred_subclusters,
        b.region,
        a.height_tier,
        a.silhouette_type,
        a.sub_cluster,
        a.region
      ) as s_b_to_a
    from me a
    join public.profiles b on b.id <> a.id
    where public.can_pair(b.id) and (a.seeking_gender = 'all' or a.seeking_gender = b.gender)
      and (b.seeking_gender = 'all' or b.seeking_gender = a.gender)
      and not exists (
        select 1 from public.likes l
        where l.from_user_id = a.id
          and l.to_user_id = b.id
      )
  )
  select
    s.id,
    s.nickname,
    s.age,
    s.region,
    s.bio,
    s.physique_bucket,
    s.pokemon_id,
    s.pokemon_name,
    round(sqrt(s.s_a_to_b * s.s_b_to_a) * 100)::int as match_score
  from scored s
  order by match_score desc, s.created_at desc
  limit greatest(1, least(coalesce(p_limit, 30), 100));
$$;
-- RPC 2: Mutual matches with unlocked private_contacts
create or replace function public.get_mutual_matches()
returns table (
  id uuid,
  nickname text,
  age int,
  region text,
  bio text,
  physique_bucket text,
  pokemon_id int,
  pokemon_name text,
  contact_type text,
  contact_value text,
  match_score int,
  matched_at timestamptz
)
language sql
security definer
set search_path = ''
as $$
  with me as (
    select * from public.profiles where id = auth.uid()
  )
  select
    b.id,
    b.nickname,
    b.age,
    b.region,
    b.bio,
    b.physique_bucket,
    b.pokemon_id,
    b.pokemon_name,
    pc.contact_type,
    pc.contact_value,
    round(
      sqrt(
        public.compute_directional_score(
          a.preferred_height_tiers,
          a.preferred_silhouettes,
          a.preferred_subclusters,
          a.region,
          b.height_tier,
          b.silhouette_type,
          b.sub_cluster,
          b.region
        )
        *
        public.compute_directional_score(
          b.preferred_height_tiers,
          b.preferred_silhouettes,
          b.preferred_subclusters,
          b.region,
          a.height_tier,
          a.silhouette_type,
          a.sub_cluster,
          a.region
        )
      ) * 100
    )::int as match_score,
    greatest(l1.created_at, l2.created_at) as matched_at
  from me a
  join public.likes l1 on l1.from_user_id = a.id
  join public.likes l2 on l2.from_user_id = l1.to_user_id and l2.to_user_id = a.id
  join public.profiles b on b.id = l1.to_user_id
  join public.private_contacts pc on pc.user_id = b.id
  where public.can_pair(b.id) and pc.contact_type='instagram' and pc.contact_value ~ '^@[a-z0-9._]{1,30}$'
  order by matched_at desc;
$$;
grant execute on function public.get_recommended_matches(int) to authenticated;
grant execute on function public.get_mutual_matches() to authenticated;

revoke execute on function public.can_pair(uuid), public.delete_my_account(), public.get_recommended_matches(int), public.get_mutual_matches() from public, anon;
grant execute on function public.can_pair(uuid), public.delete_my_account() to authenticated;
commit;
