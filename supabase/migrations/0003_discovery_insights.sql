-- Travel Wrapped — destination discovery, onboarding preferences and consent-based Tourism Insights.
-- Safe to run more than once. Run after 0001_init.sql and 0002_api_grants.sql.

-- ─────────────────────────────────────────────────────────────
-- travel_preferences (1:1 with auth.users)
-- ─────────────────────────────────────────────────────────────
create table if not exists public.travel_preferences (
  user_id          uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  experiences      text[] not null default '{}'
                     check (experiences <@ array['nature','heritage','beach','spiritual','adventure','rural','wildlife']::text[]),
  categories       text[] not null default '{}'
                     check (categories <@ array['Adventure','Leisure','Backpacking','Spiritual','Business','Road Trip']::text[]),
  budget           text check (budget in ('budget','mid','premium')),
  -- Curated destination slugs the user marked as visited (user-supplied; never inferred)
  visited_places   text[] not null default '{}' check (cardinality(visited_places) <= 500),
  wishlist         text[] not null default '{}' check (cardinality(wishlist) <= 500),
  -- Explicit opt-in to anonymised, aggregated Tourism Insights. Defaults to false.
  insights_consent boolean not null default false,
  onboarded_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

drop trigger if exists travel_preferences_updated_at on public.travel_preferences;
create trigger travel_preferences_updated_at before update on public.travel_preferences
  for each row execute function public.set_updated_at();

alter table public.travel_preferences enable row level security;
drop policy if exists "prefs_owner_all" on public.travel_preferences;
create policy "prefs_owner_all" on public.travel_preferences for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.travel_preferences to authenticated;
grant all on public.travel_preferences to service_role;

-- ─────────────────────────────────────────────────────────────
-- events: allow the new discovery / engagement event names
-- ─────────────────────────────────────────────────────────────
alter table public.events drop constraint if exists events_name_check;
alter table public.events add constraint events_name_check check (name in (
  'landing_view','signup','login','trip_created','wrapped_generated','story_download',
  'share_click','public_view','invite_sent','referral_signup','demo_view',
  'onboarding_completed','recap_completed','recommendation_impression','recommendation_click',
  'destination_view','explore_interaction','campaign_view','campaign_share','return_visit',
  'place_marked_visited','wishlist_add','insights_view'));

-- ─────────────────────────────────────────────────────────────
-- Tourism Insights: aggregate-only view over CONSENTING users.
-- Returns counts only; any group with fewer than `min_k` distinct users is suppressed.
-- Executable by the service role only (used by /api/insights for admins) — never by browsers.
-- ─────────────────────────────────────────────────────────────
drop function if exists public.tourism_insights(int, date, date);
create or replace function public.tourism_insights(
  min_k int default 5, from_date date default null, to_date date default null,
  p_state text default null, p_category text default null, p_destination text default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with consenting as (
    select user_id from public.travel_preferences where insights_consent
  ),
  t as (
    select tr.* from public.trips tr
    where tr.user_id in (select user_id from consenting)
      and (from_date is null or tr.start_date >= from_date)
      and (to_date is null or tr.start_date <= to_date)
      and (p_category is null or tr.travel_category = p_category)
      and (p_state is null or exists (select 1 from public.destinations x where x.trip_id = tr.id and lower(x.state) = lower(p_state)))
      and (p_destination is null or exists (select 1 from public.destinations x where x.trip_id = tr.id and lower(x.city) = lower(p_destination)))
  ),
  d as (
    select de.user_id, de.state, de.city
    from public.destinations de join t on t.id = de.trip_id
    where coalesce(lower(de.country), 'india') = 'india'
  ),
  e as (
    select * from public.events ev
    where (from_date is null or ev.created_at >= from_date)
      and (to_date is null or ev.created_at < to_date + 1)
  )
  select jsonb_build_object(
    'min_k', min_k,
    'participants', (select count(*) from consenting),
    'trips', (select count(*) from t),
    'recaps', (select count(*) from public.travel_wrapped w where w.user_id in (select user_id from consenting)),
    'states', coalesce((select jsonb_agg(x order by x.users desc) from (
        select state as name, count(distinct user_id) as users, count(*) as visits
        from d where state is not null group by state having count(distinct user_id) >= min_k) x), '[]'::jsonb),
    'destinations', coalesce((select jsonb_agg(x order by x.users desc) from (
        select city as name, max(state) as state, count(distinct user_id) as users, count(*) as visits
        from d group by lower(city), city having count(distinct user_id) >= min_k
        order by count(distinct user_id) desc limit 40) x), '[]'::jsonb),
    'categories', coalesce((select jsonb_agg(x order by x.trips desc) from (
        select travel_category as name, count(*) as trips, count(distinct user_id) as users
        from t group by travel_category having count(distinct user_id) >= min_k) x), '[]'::jsonb),
    'months', coalesce((select jsonb_agg(x order by x.month) from (
        select extract(month from start_date)::int as month, count(*) as trips, count(distinct user_id) as users
        from t group by 1 having count(distinct user_id) >= min_k) x), '[]'::jsonb),
    'interests', coalesce((select jsonb_agg(x order by x.users desc) from (
        select exp as name, count(*) as users
        from public.travel_preferences p, unnest(p.experiences) exp
        where p.insights_consent group by exp having count(*) >= min_k) x), '[]'::jsonb),
    'wishlist', coalesce((select jsonb_agg(x order by x.users desc) from (
        select slug as name, count(*) as users
        from public.travel_preferences p, unnest(p.wishlist) slug
        where p.insights_consent group by slug having count(*) >= min_k
        order by count(*) desc limit 20) x), '[]'::jsonb),
    -- Engagement events carry no personal data (destination slug / campaign slug only)
    'rec_clicks', coalesce((select jsonb_agg(x order by x.clicks desc) from (
        select props ->> 'slug' as name, count(*) as clicks
        from e where name = 'recommendation_click' and props ? 'slug'
        group by 1 having count(*) >= min_k order by count(*) desc limit 20) x), '[]'::jsonb),
    -- Discovery funnel: distinct people (signed-in id or anonymous device id) reaching each stage
    'funnel', jsonb_build_array(
      jsonb_build_object('stage', 'Generated a recap', 'users', (select count(distinct coalesce(user_id::text, anon_id)) from e where name = 'wrapped_generated')),
      jsonb_build_object('stage', 'Completed the story', 'users', (select count(distinct coalesce(user_id::text, anon_id)) from e where name = 'recap_completed')),
      jsonb_build_object('stage', 'Saw recommendations', 'users', (select count(distinct coalesce(user_id::text, anon_id)) from e where name = 'recommendation_impression')),
      jsonb_build_object('stage', 'Clicked a recommendation', 'users', (select count(distinct coalesce(user_id::text, anon_id)) from e where name = 'recommendation_click')),
      jsonb_build_object('stage', 'Explored a destination page', 'users', (select count(distinct coalesce(user_id::text, anon_id)) from e where name = 'destination_view'))
    ),
    'rec_impressions', (select count(*) from e where name = 'recommendation_impression'),
    'rec_click_total', (select count(*) from e where name = 'recommendation_click'),
    'campaign_views', coalesce((select jsonb_agg(x order by x.views desc) from (
        select props ->> 'campaign' as name, count(*) as views
        from e where name = 'campaign_view' and props ? 'campaign'
        group by 1 having count(*) >= min_k) x), '[]'::jsonb)
  );
$$;

revoke all on function public.tourism_insights(int, date, date, text, text, text) from public, anon, authenticated;
grant execute on function public.tourism_insights(int, date, date, text, text, text) to service_role;
