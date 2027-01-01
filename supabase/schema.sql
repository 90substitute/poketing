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
  height_cm int not null check (height_cm between 120 and 220),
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
  contact_type text not null check (contact_type in ('openkakao', 'instagram')),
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

-- profiles: authenticated users can read profiles; users can insert/update only their own row
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles
  for select
  to authenticated
  using (true);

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
  using (
    auth.uid() = user_id
    or (
      exists (
        select 1 from public.likes l1
        where l1.from_user_id = auth.uid()
          and l1.to_user_id = private_contacts.user_id
      )
      and exists (
        select 1 from public.likes l2
        where l2.from_user_id = private_contacts.user_id
          and l2.to_user_id = auth.uid()
      )
    )
  );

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
  with check (auth.uid() = from_user_id and from_user_id <> to_user_id);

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
  gender text,
  seeking_gender text,
  age int,
  region text,
  bio text,
  height_cm int,
  height_tier int,
  silhouette_type int,
  physique_bucket text,
  pokemon_id int,
  pokemon_name text,
  pokemon_sync_rate int,
  sub_cluster text,
  feature_vector float8[],
  preferred_height_tiers int[],
  preferred_silhouettes int[],
  preferred_subclusters text[],
  created_at timestamptz,
  s_a_to_b float8,
  s_b_to_a float8,
  match_score int
)
language sql
security invoker
set search_path = public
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
    where (a.seeking_gender = 'all' or a.seeking_gender = b.gender)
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
    s.gender,
    s.seeking_gender,
    s.age,
    s.region,
    s.bio,
    s.height_cm,
    s.height_tier,
    s.silhouette_type,
    s.physique_bucket,
    s.pokemon_id,
    s.pokemon_name,
    s.pokemon_sync_rate,
    s.sub_cluster,
    s.feature_vector,
    s.preferred_height_tiers,
    s.preferred_silhouettes,
    s.preferred_subclusters,
    s.created_at,
    s.s_a_to_b,
    s.s_b_to_a,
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
  gender text,
  seeking_gender text,
  age int,
  region text,
  bio text,
  height_cm int,
  height_tier int,
  silhouette_type int,
  physique_bucket text,
  pokemon_id int,
  pokemon_name text,
  pokemon_sync_rate int,
  sub_cluster text,
  feature_vector float8[],
  preferred_height_tiers int[],
  preferred_silhouettes int[],
  preferred_subclusters text[],
  contact_type text,
  contact_value text,
  match_score int,
  matched_at timestamptz
)
language sql
security invoker
set search_path = public
as $$
  with me as (
    select * from public.profiles where id = auth.uid()
  )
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
  order by matched_at desc;
$$;

grant execute on function public.get_recommended_matches(int) to authenticated;
grant execute on function public.get_mutual_matches() to authenticated;
