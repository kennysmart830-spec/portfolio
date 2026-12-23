-- Analytics for the portfolio. Run once on the Neon database (safe to run again).
-- Privacy: no IP address and no user-agent string is ever stored. Visitors are anonymous
-- random ids made in the browser; location is only country / region / city from Vercel.

create table if not exists events (
  id          bigserial primary key,
  ts          timestamptz not null default now(),
  visitor     text not null,          -- random anonymous id from the browser (localStorage)
  session     text not null,          -- random id, a new one after 30 minutes idle
  type        text not null,          -- pv | reach | dwell | scroll | time | click | inquiry
  path        text,                   -- page path, e.g. / or /work/kinora
  name        text,                   -- section id, click target, etc.
  value       integer,                -- seconds (dwell, time) or percent (scroll)
  -- the rest is only filled on pageviews (type = 'pv')
  is_new      boolean,                -- first visit from this browser
  ref_host    text,                   -- where they came from (host only), null = direct
  utm_source  text,
  utm_medium  text,
  utm_campaign text,
  country     text,                   -- ISO code from Vercel, e.g. NG
  region      text,
  city        text,
  device      text,                   -- mobile | tablet | desktop
  os          text,
  browser     text,
  screen      text,                   -- s | m | l (width class)
  lang        text,
  env         text                    -- production | preview | development (from VERCEL_ENV), so test visits stay apart
);
alter table events add column if not exists env text;
create index if not exists events_ts_idx on events (ts);
create index if not exists events_type_ts_idx on events (type, ts);
create index if not exists events_visitor_ts_idx on events (visitor, ts);
create index if not exists events_session_idx on events (session);
-- the dashboard filters by type + page + time range (sections, projects, funnel)
create index if not exists events_type_path_ts_idx on events (type, path, ts);
-- every dashboard query is limited to one environment
create index if not exists events_env_type_ts_idx on events (env, type, ts);
create index if not exists events_env_type_path_ts_idx on events (env, type, path, ts);
create index if not exists events_env_ts_idx on events (env, ts);

-- one-time sign-in codes for the owner (only a hash is kept)
create table if not exists auth_codes (
  id          bigserial primary key,
  code_hash   text not null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  attempts    integer not null default 0,
  used        boolean not null default false,
  ok          boolean not null default false   -- true once it signed someone in
);
alter table auth_codes add column if not exists ok boolean not null default false;
create index if not exists auth_codes_created_idx on auth_codes (created_at);
create index if not exists auth_codes_open_idx on auth_codes (used, expires_at);

-- signed-in owner sessions (only a hash of the cookie token is kept)
create table if not exists auth_sessions (
  token_hash  text primary key,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);
create index if not exists auth_sessions_expires_idx on auth_sessions (expires_at);
