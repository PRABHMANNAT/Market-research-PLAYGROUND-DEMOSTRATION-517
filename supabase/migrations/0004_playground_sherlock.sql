begin;

create table public.pg_sherlock_context (
  owner uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  completed boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.pg_sherlock_imports (
  id uuid primary key default gen_random_uuid(),
  fingerprint text not null,
  approved boolean not null default false,
  filename text not null,
  counts jsonb,
  errors jsonb,
  created_at timestamptz not null default now(),
  unique(fingerprint, approved)
);
create table public.pg_sherlock_profiles (
  id uuid primary key default gen_random_uuid(),
  identity_key text not null unique,
  name text not null,
  role text not null default '',
  organization text not null default '',
  location text not null default '',
  industry text not null default '',
  expertise text not null default '',
  summary text not null default '',
  website text,
  linkedin text,
  photo text,
  network boolean not null default false,
  permission text not null default 'pending' check (permission in ('pending','approved','blocked')),
  availability text not null default 'pending' check (availability in ('pending','available','unavailable')),
  verified_at timestamptz,
  updated_at timestamptz not null default now(),
  search_document tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(role,'') || ' ' || coalesce(expertise,'')), 'A') ||
    setweight(to_tsvector('simple', coalesce(organization,'') || ' ' || coalesce(industry,'')), 'B') ||
    to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(location,'') || ' ' || coalesce(summary,''))
  ) stored
);
create index pg_sherlock_profiles_search on public.pg_sherlock_profiles using gin(search_document) where permission = 'approved';
create table public.pg_sherlock_sources (
  profile uuid not null references public.pg_sherlock_profiles on delete cascade,
  source_key text not null,
  label text not null,
  url text,
  evidence text not null default '',
  import_id uuid references public.pg_sherlock_imports,
  checked_at timestamptz not null default now(),
  primary key(profile, source_key)
);
create table public.pg_sherlock_conversations (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(id, owner)
);
create index pg_sherlock_conversations_owner on public.pg_sherlock_conversations(owner,updated_at desc);
create table public.pg_sherlock_messages (
  seq bigint generated always as identity primary key,
  conversation uuid not null references public.pg_sherlock_conversations on delete cascade,
  role text not null check(role in ('founder','sherlock')),
  body text not null,
  created_at timestamptz not null default now()
);
create index pg_sherlock_messages_conversation on public.pg_sherlock_messages(conversation,seq);
create table public.pg_sherlock_jobs (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  conversation uuid not null,
  request_key uuid not null,
  prompt text not null,
  criteria jsonb not null,
  state text not null check(state in ('queued','running','complete','cancelled','partial')),
  stage text not null,
  attempts integer not null default 0,
  lease_token uuid,
  lease_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner,request_key),
  foreign key(conversation,owner) references public.pg_sherlock_conversations(id,owner) on delete cascade
);
create unique index pg_sherlock_jobs_active on public.pg_sherlock_jobs(owner) where state in ('queued','running');
create index pg_sherlock_jobs_queue on public.pg_sherlock_jobs(state,created_at);
create index pg_sherlock_jobs_history on public.pg_sherlock_jobs(conversation,created_at desc);
create index pg_sherlock_jobs_usage on public.pg_sherlock_jobs(owner,created_at desc);
create table public.pg_sherlock_results (
  job uuid not null references public.pg_sherlock_jobs on delete cascade,
  profile uuid not null references public.pg_sherlock_profiles on delete cascade,
  score real not null,
  reason text not null,
  primary key(job,profile)
);
create index pg_sherlock_results_rank on public.pg_sherlock_results(job,score desc,profile);
create table public.pg_sherlock_saved (
  owner uuid not null references auth.users on delete cascade,
  profile uuid not null references public.pg_sherlock_profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key(owner,profile)
);
create table public.pg_sherlock_usage (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  job uuid references public.pg_sherlock_jobs on delete set null,
  amount_usd numeric(10,6) not null check(amount_usd >= 0),
  input_tokens integer,
  output_tokens integer,
  created_at timestamptz not null default now()
);
create index pg_sherlock_usage_time on public.pg_sherlock_usage(created_at);
create table public.pg_sherlock_cache (
  cache_key text primary key,
  scope text not null,
  word_keys text[] not null default '{}',
  results jsonb not null,
  updated_at timestamptz not null default now()
);
create index pg_sherlock_cache_scope on public.pg_sherlock_cache(scope,updated_at desc);
create index pg_sherlock_cache_words on public.pg_sherlock_cache using gin(word_keys);
create table public.pg_sherlock_calls (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  job uuid references public.pg_sherlock_jobs on delete set null,
  request_key uuid not null,
  purpose text not null,
  topics text not null,
  preferences text not null,
  timezone text not null,
  duration integer not null check(duration between 15 and 90),
  instructions text not null default '',
  alternatives boolean not null,
  mode text not null check(mode in ('specific','flexible')),
  status text not null default 'requested' check(status in ('requested','under_review','outreach','awaiting_response','availability_confirmed','scheduled','completed','declined','cancelled','rescheduled','alternative_proposed')),
  assignee uuid references auth.users on delete set null,
  confirmed_profile uuid references public.pg_sherlock_profiles on delete set null,
  proposed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner,request_key)
);
create index pg_sherlock_calls_owner on public.pg_sherlock_calls(owner,created_at desc);
create index pg_sherlock_calls_queue on public.pg_sherlock_calls(status,created_at);
create table public.pg_sherlock_call_candidates (
  request uuid not null references public.pg_sherlock_calls on delete cascade,
  profile uuid not null references public.pg_sherlock_profiles on delete restrict,
  alternative boolean not null default false,
  primary key(request,profile)
);
create table public.pg_sherlock_audit (
  id uuid primary key default gen_random_uuid(),
  request uuid not null references public.pg_sherlock_calls on delete cascade,
  actor uuid references auth.users on delete set null,
  from_status text,
  to_status text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index pg_sherlock_audit_request on public.pg_sherlock_audit(request,created_at);
create table public.pg_sherlock_meetings (
  request uuid primary key references public.pg_sherlock_calls on delete cascade,
  owner uuid not null references auth.users on delete cascade,
  profile uuid not null references public.pg_sherlock_profiles on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null check(ends_at > starts_at),
  status text not null check(status in ('scheduled','rescheduled','completed','cancelled')),
  meet_session_id text,
  meet_join_url text,
  meet_permissions jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
create index pg_sherlock_meetings_calendar on public.pg_sherlock_meetings(owner,starts_at);
create index pg_sherlock_meetings_profile on public.pg_sherlock_meetings(profile,starts_at);
create table public.pg_sherlock_notifications (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,
  request uuid not null references public.pg_sherlock_calls on delete cascade,
  kind text not null,
  label text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index pg_sherlock_notifications_owner on public.pg_sherlock_notifications(owner,created_at desc);

-- Service-only tables. App queries check the authenticated owner, while the
-- transaction functions below check cross-record ownership and race conditions.
do $$
declare table_name text;
begin
  for table_name in select tablename from pg_tables where schemaname='public' and tablename like 'pg_sherlock_%'
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from public, anon, authenticated', table_name);
    execute format('grant all on public.%I to service_role', table_name);
  end loop;
end $$;
grant usage, select on sequence public.pg_sherlock_messages_seq_seq to service_role;

create function public.pg_sherlock_cached(p_key text,p_scope text,p_words text[],p_cutoff timestamptz)
returns jsonb language sql stable set search_path=public,pg_temp as $$
  select c.results from public.pg_sherlock_cache c
  cross join lateral (select count(*) matched from unnest(c.word_keys) word where word=any(p_words)) overlap
  where c.scope=p_scope and c.updated_at>=p_cutoff and
    (c.cache_key=p_key or (cardinality(p_words)>=3 and c.word_keys && p_words and
      overlap.matched::numeric/nullif(cardinality(p_words)+cardinality(c.word_keys)-overlap.matched,0)>=0.8))
  order by (c.cache_key=p_key) desc,overlap.matched desc,c.updated_at desc limit 1
$$;

create function public.pg_sherlock_internal(p_words text[], p_location text, p_cap integer)
returns table(profile uuid, score real, reason text)
language sql stable set search_path = public, pg_temp as $$
  with query as (
    select to_tsquery('simple', coalesce(nullif(string_agg(word, ' | '),''), 'zzzzzzq')) as value
    from (select distinct lower(word) as word from unnest(p_words) as word where word ~ '^[A-Za-z0-9]{2,40}$' limit 18) clean
  )
  select p.id,
    ts_rank_cd(p.search_document, q.value) +
      case when p_location <> '' and strpos(lower(p.location), lower(p_location)) > 0 then 0.2
           when p_location <> '' then 0
           when lower(p.location) like '%sydney%' then 0.12
           when lower(p.location) like '%melbourne%' then 0.10
           when lower(p.location) like '%brisbane%' then 0.08
           when lower(p.location) ~ 'australia|perth|adelaide|hobart|canberra|darwin|gold coast' then 0.05 else 0 end,
    'Relevant directory terms: ' || array_to_string(
      array(select distinct lower(w) from unnest(p_words) w where p.search_document @@ plainto_tsquery('simple',w) limit 5), ', ')
  from public.pg_sherlock_profiles p cross join query q
  where p.network and p.permission = 'approved' and p.search_document @@ q.value
    and (p_location = '' or strpos(lower(p.location), lower(p_location)) > 0)
  order by 2 desc, p.id
  limit least(greatest(p_cap,0),7)
$$;

create function public.pg_sherlock_enqueue(p_owner uuid, p_conversation uuid, p_key uuid, p_prompt text, p_criteria jsonb,
  p_external boolean, p_daily integer, p_chat integer, p_cap integer)
returns public.pg_sherlock_jobs language plpgsql set search_path = public, pg_temp as $$
declare job public.pg_sherlock_jobs; cid uuid := p_conversation; queued boolean; reused uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text,10));
  select * into job from public.pg_sherlock_jobs where owner=p_owner and request_key=p_key;
  if found then return job; end if;
  if exists(select 1 from public.pg_sherlock_jobs where owner=p_owner and state in ('queued','running')) then
    raise exception using message='active_search', errcode='P0001'; end if;
  if cid is not null and not exists(select 1 from public.pg_sherlock_conversations where id=cid and owner=p_owner) then
    raise exception using message='not_found', errcode='P0001'; end if;
  if (select count(*) from public.pg_sherlock_jobs where owner=p_owner and created_at >= date_trunc('day',now(),'UTC')) >= p_chat then
    raise exception using message='chat_limit', errcode='P0001'; end if;
  if cid is null then
    insert into public.pg_sherlock_conversations(owner,title) values(p_owner,left(p_prompt,100)) returning id into cid;
  end if;
  if p_external then
    select j.id into reused from public.pg_sherlock_jobs j where j.owner=p_owner and j.state='complete'
      and j.criteria->>'comprehensive'='true' and j.criteria-'comprehensive'=p_criteria
      and j.created_at>=now()-interval '24 hours'
      and exists(select 1 from public.pg_sherlock_results r join public.pg_sherlock_profiles p on p.id=r.profile
        where r.job=j.id and p.permission='approved')
      order by j.created_at desc limit 1;
  end if;
  queued := p_external and reused is null and (
    select count(*) from public.pg_sherlock_jobs where owner=p_owner and criteria->>'comprehensive'='true'
      and created_at >= date_trunc('day',now(),'UTC')) < p_daily;
  insert into public.pg_sherlock_jobs(owner,conversation,request_key,prompt,criteria,state,stage)
  values(p_owner,cid,p_key,p_prompt,p_criteria || jsonb_build_object('comprehensive',queued),
    case when queued then 'queued' else 'complete' end,
    case when reused is not null then 'Recent search reused' when queued then 'Checking additional sources'
      when p_external then 'Daily research limit reached. Directory results only.' else 'Directory search complete' end)
  returning * into job;
  insert into public.pg_sherlock_messages(conversation,role,body) values(cid,'founder',p_prompt);
  if reused is not null then
    insert into public.pg_sherlock_results(job,profile,score,reason)
      select job.id,r.profile,r.score,r.reason from public.pg_sherlock_results r
      join public.pg_sherlock_profiles p on p.id=r.profile where r.job=reused and p.permission='approved'
      order by r.score desc,r.profile limit least(p_cap,100);
  else
    insert into public.pg_sherlock_results(job,profile,score,reason)
      select job.id,r.profile,r.score,r.reason from public.pg_sherlock_internal(
        array(select jsonb_array_elements_text(p_criteria->'words')), coalesce(p_criteria->>'location',''), p_cap) r;
  end if;
  if not queued then
    insert into public.pg_sherlock_messages(conversation,role,body)
      values(cid,'sherlock',case when reused is not null then 'I reused your recent search. Open a profile to review the match.'
      when exists(select 1 from public.pg_sherlock_results r where r.job=job.id)
      then 'I found these profiles in the directory. Open a profile to see why it matched.'
      else 'I found no eligible matches. Try a different role, specialty, or location.' end);
  end if;
  update public.pg_sherlock_conversations set updated_at=now() where id=cid;
  return job;
end $$;

create function public.pg_sherlock_claim(p_limit integer, p_lease_seconds integer)
returns public.pg_sherlock_jobs language plpgsql set search_path = public, pg_temp as $$
declare job public.pg_sherlock_jobs;
begin
  perform pg_advisory_xact_lock(928317);
  with expired as (
    update public.pg_sherlock_jobs set state='partial',stage='Research timed out. Available results are below.',updated_at=now()
    where (state='running' and lease_until < now() and attempts >= 2)
      or (state='queued' and created_at < now()-interval '15 minutes') returning conversation
  ) insert into public.pg_sherlock_messages(conversation,role,body)
    select conversation,'sherlock','Research timed out. Any previously found profiles are still available.' from expired;
  if (select count(*) from public.pg_sherlock_jobs where state in ('running','cancelled') and lease_until>=now()) >= p_limit then return null; end if;
  select * into job from public.pg_sherlock_jobs
    where state='queued' or (state='running' and lease_until < now() and attempts < 2)
    order by created_at for update skip locked limit 1;
  if not found then return null; end if;
  update public.pg_sherlock_jobs set state='running', stage='Researching professionals', attempts=attempts+1,
    lease_token=gen_random_uuid(),lease_until=now()+make_interval(secs=>p_lease_seconds),updated_at=now()
  where id=job.id returning * into job;
  return job;
end $$;

create function public.pg_sherlock_finish(p_job uuid, p_lease uuid, p_state text, p_stage text, p_message text)
returns boolean language plpgsql set search_path = public, pg_temp as $$
declare cid uuid;
begin
  update public.pg_sherlock_jobs set state=p_state,stage=p_stage,updated_at=now(),lease_token=null,lease_until=null
  where id=p_job and lease_token=p_lease and state='running' returning conversation into cid;
  if not found then return false; end if;
  insert into public.pg_sherlock_messages(conversation,role,body) values(cid,'sherlock',p_message);
  return true;
end $$;

create function public.pg_sherlock_reserve(p_job uuid,p_lease uuid,p_provider text,p_cost numeric,p_daily numeric,p_monthly numeric,p_per_minute integer)
returns uuid language plpgsql set search_path = public, pg_temp as $$
declare reservation uuid; daily numeric; monthly numeric;
begin
  perform pg_advisory_xact_lock(928318);
  if not exists(select 1 from public.pg_sherlock_jobs where id=p_job and lease_token=p_lease and state='running' and lease_until > now()) then return null; end if;
  select coalesce(sum(amount_usd) filter(where created_at >= date_trunc('day',now(),'UTC')),0),coalesce(sum(amount_usd),0)
    into daily,monthly from public.pg_sherlock_usage where created_at >= date_trunc('month',now(),'UTC');
  if daily+p_cost > p_daily or monthly+p_cost > p_monthly or (
    select count(*) from public.pg_sherlock_usage where provider=p_provider and created_at >= now()-interval '1 minute'
  ) >= p_per_minute then return null; end if;
  insert into public.pg_sherlock_usage(provider,job,amount_usd) values(p_provider,p_job,p_cost) returning id into reservation;
  return reservation;
end $$;

create function public.pg_sherlock_add_results(p_job uuid,p_lease uuid,p_profiles jsonb,p_cap integer)
returns integer language plpgsql set search_path = public, pg_temp as $$
declare p jsonb; pid uuid; added integer := 0; room integer;
begin
  perform 1 from public.pg_sherlock_jobs where id=p_job and lease_token=p_lease and state='running' and lease_until > now() for update;
  if not found then return 0; end if;
  select least(p_cap,100)-count(*) into room from public.pg_sherlock_results where job=p_job;
  for p in select value from jsonb_array_elements(p_profiles) loop
    exit when added >= room;
    pid := null;
    insert into public.pg_sherlock_profiles(identity_key,name,role,organization,location,industry,expertise,summary,website,permission,verified_at)
    values(p->>'identity_key',p->>'name',p->>'role',p->>'organization',p->>'location',p->>'industry',p->>'expertise',p->>'summary',p->>'url','approved',now())
    on conflict(identity_key) do nothing returning id into pid;
    if pid is null then
      select id into pid from public.pg_sherlock_profiles where identity_key=p->>'identity_key' and permission='approved' and not network;
    end if;
    if pid is null then continue; end if;
    insert into public.pg_sherlock_sources(profile,source_key,label,url,evidence)
      values(pid,p->>'url','Public professional source',p->>'url',p->>'summary')
      on conflict(profile,source_key) do update set checked_at=now(),evidence=excluded.evidence;
    insert into public.pg_sherlock_results(job,profile,score,reason)
      values(p_job,pid,(p->>'score')::real,p->>'reason') on conflict do nothing;
    if found then added := added + 1; end if;
  end loop;
  return added;
end $$;

create function public.pg_sherlock_cancel(p_owner uuid,p_job uuid)
returns boolean language plpgsql set search_path = public, pg_temp as $$
declare cid uuid;
begin
  update public.pg_sherlock_jobs set state='cancelled',stage='Search cancelled',lease_token=null,updated_at=now()
    where id=p_job and owner=p_owner and state in ('queued','running') returning conversation into cid;
  if not found then return false; end if;
  insert into public.pg_sherlock_messages(conversation,role,body) values(cid,'sherlock','Search cancelled. Any matches already found are still available.');
  return true;
end $$;

create function public.pg_sherlock_request(p_owner uuid,p_job uuid,p_key uuid,p_data jsonb,p_profiles uuid[])
returns public.pg_sherlock_calls language plpgsql set search_path = public, pg_temp as $$
declare request public.pg_sherlock_calls;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text,11));
  select * into request from public.pg_sherlock_calls where owner=p_owner and request_key=p_key;
  if found then return request; end if;
  if not exists(select 1 from public.pg_sherlock_jobs where id=p_job and owner=p_owner) then
    raise exception using message='not_found',errcode='P0001'; end if;
  if (p_data->>'mode'='specific' and cardinality(p_profiles)=0) or exists(
    select 1 from unnest(p_profiles) candidate
    where not exists(select 1 from public.pg_sherlock_results r join public.pg_sherlock_profiles p on p.id=r.profile
      where r.job=p_job and r.profile=candidate and p.permission='approved')
  ) or not exists (select 1 from public.pg_sherlock_results r join public.pg_sherlock_profiles p on p.id=r.profile
    where r.job=p_job and p.permission='approved') then
    raise exception using message='invalid_candidates',errcode='P0001'; end if;
  if (select count(*) from public.pg_sherlock_calls where owner=p_owner and created_at > now()-interval '1 day') >= 10 then
    raise exception using message='request_limit',errcode='P0001'; end if;
  insert into public.pg_sherlock_calls(owner,job,request_key,purpose,topics,preferences,timezone,duration,instructions,alternatives,mode)
    values(p_owner,p_job,p_key,p_data->>'purpose',p_data->>'topics',p_data->>'preferences',p_data->>'timezone',(p_data->>'duration')::integer,
    p_data->>'instructions',(p_data->>'alternatives')::boolean,p_data->>'mode') returning * into request;
  insert into public.pg_sherlock_call_candidates(request,profile) select request.id,id from unnest(p_profiles) id on conflict do nothing;
  insert into public.pg_sherlock_audit(request,actor,to_status) values(request.id,p_owner,'requested');
  insert into public.pg_sherlock_notifications(owner,request,kind,label) values(p_owner,request.id,'requested','Your call request was received.');
  return request;
end $$;

create function public.pg_sherlock_transition(p_id uuid,p_actor uuid,p_expected text,p_status text,p_data jsonb)
returns public.pg_sherlock_calls language plpgsql set search_path = public, pg_temp as $$
declare request public.pg_sherlock_calls; start_time timestamptz; end_time timestamptz;
  candidate uuid; note text := coalesce(p_data->>'note',''); allowed text[]; previous text;
begin
  -- Serialize calendar writes, including overlapping bookings for the same professional.
  perform pg_advisory_xact_lock(928319);
  select * into request from public.pg_sherlock_calls where id=p_id for update;
  if not found then raise exception using message='not_found',errcode='P0001'; end if;
  previous := request.status;
  if previous <> p_expected then raise exception using message='status_changed',errcode='P0001'; end if;
  allowed := case previous
    when 'requested' then array['under_review','declined','cancelled']
    when 'under_review' then array['outreach','alternative_proposed','declined','cancelled']
    when 'outreach' then array['awaiting_response','availability_confirmed','alternative_proposed','declined','cancelled']
    when 'awaiting_response' then array['availability_confirmed','alternative_proposed','declined','cancelled']
    when 'alternative_proposed' then array['outreach','availability_confirmed','declined','cancelled']
    when 'availability_confirmed' then array['scheduled','declined','cancelled']
    when 'scheduled' then array['rescheduled','completed','cancelled']
    when 'rescheduled' then array['rescheduled','completed','cancelled'] else '{}' end;
  if p_status <> previous and not p_status=any(allowed) then
    raise exception using message='invalid_transition',errcode='P0001'; end if;
  candidate := (p_data->>'profile')::uuid;
  start_time := (p_data->>'startsAt')::timestamptz;
  if p_status='alternative_proposed' and p_status<>previous then
    if not request.alternatives or not exists(select 1 from public.pg_sherlock_profiles
      where id=candidate and permission='approved') then
      raise exception using message='invalid_candidates',errcode='P0001'; end if;
    insert into public.pg_sherlock_call_candidates(request,profile,alternative) values(p_id,candidate,true) on conflict do nothing;
  end if;
  if p_status='availability_confirmed' and p_status<>previous then
    if candidate is null or not exists (select 1 from public.pg_sherlock_profiles where id=candidate and permission='approved')
      or not (
        exists(select 1 from public.pg_sherlock_call_candidates c where c.request=p_id and c.profile=candidate)
        or (request.mode='flexible' and exists(select 1 from public.pg_sherlock_results where job=request.job and profile=candidate))
      )
    then raise exception using message='invalid_candidates',errcode='P0001'; end if;
    insert into public.pg_sherlock_call_candidates(request,profile) values(p_id,candidate) on conflict do nothing;
  end if;
  if (p_status<>previous or p_status='rescheduled') and p_status in ('scheduled','rescheduled') then
    candidate := coalesce(candidate,request.confirmed_profile);
    if candidate is null or candidate is distinct from request.confirmed_profile or start_time is null or start_time <= now() or not exists(
        select 1 from public.pg_sherlock_profiles where id=candidate and permission='approved'
      ) or not (
        exists(select 1 from public.pg_sherlock_call_candidates c where c.request=p_id and c.profile=candidate)
        or (request.mode='flexible' and exists(select 1 from public.pg_sherlock_results where job=request.job and profile=candidate))
      )
    then raise exception using message='invalid_schedule',errcode='P0001'; end if;
    insert into public.pg_sherlock_call_candidates(request,profile) values(p_id,candidate) on conflict do nothing;
    end_time := start_time+make_interval(mins=>request.duration);
    if exists(select 1 from public.pg_sherlock_meetings m where m.request<>p_id and (m.owner=request.owner or m.profile=candidate)
      and m.status in ('scheduled','rescheduled') and m.starts_at<end_time and m.ends_at>start_time)
    then raise exception using message='calendar_conflict',errcode='P0001'; end if;
    insert into public.pg_sherlock_meetings(request,owner,profile,starts_at,ends_at,status,meet_session_id,meet_join_url,meet_permissions)
      values(p_id,request.owner,candidate,start_time,end_time,p_status,p_data->>'meetSessionId',p_data->>'meetJoinUrl',
        jsonb_build_object('founder',request.owner,'professional',candidate,'admission','invite_only'))
    on conflict on constraint pg_sherlock_meetings_pkey do update set profile=excluded.profile,starts_at=excluded.starts_at,ends_at=excluded.ends_at,
      status=excluded.status,meet_session_id=excluded.meet_session_id,meet_join_url=excluded.meet_join_url,
      meet_permissions=excluded.meet_permissions,updated_at=now();
  elsif p_status in ('completed','cancelled') and p_status<>previous then
    update public.pg_sherlock_meetings m set status=p_status,updated_at=now() where m.request=p_id;
  end if;
  update public.pg_sherlock_calls set status=p_status,updated_at=now(),
    assignee=coalesce((p_data->>'assignee')::uuid,assignee),
    confirmed_profile=case when p_status='availability_confirmed' and p_status<>previous then candidate else confirmed_profile end,
    proposed_at=coalesce(start_time,proposed_at)
    where id=p_id returning * into request;
  insert into public.pg_sherlock_audit(request,actor,from_status,to_status,note) values(p_id,p_actor,previous,p_status,note);
  if p_status<>previous or p_status='rescheduled' then
    insert into public.pg_sherlock_notifications(owner,request,kind,label) values(request.owner,p_id,p_status,case p_status
      when 'availability_confirmed' then 'Availability has been confirmed.'
      when 'alternative_proposed' then 'Playground suggested another professional.'
      when 'scheduled' then 'Your meeting has been scheduled.'
      when 'rescheduled' then 'Your meeting has been rescheduled.'
      when 'cancelled' then 'Your call request was cancelled.'
      else 'Your call request status was updated.' end);
  elsif start_time is not null and p_status not in ('scheduled','rescheduled','completed','cancelled','declined') then
    insert into public.pg_sherlock_notifications(owner,request,kind,label) values(request.owner,p_id,'time_proposed','Playground proposed a meeting time.');
  end if;
  return request;
end $$;

create function public.pg_sherlock_reminders() returns integer language plpgsql set search_path=public,pg_temp as $$
declare written integer;
begin
  perform pg_advisory_xact_lock(928320);
  insert into public.pg_sherlock_notifications(owner,request,kind,label)
  select m.owner,m.request,'reminder:' || extract(epoch from m.starts_at)::bigint::text,'Your Playground meeting is coming up.'
  from public.pg_sherlock_meetings m
  where m.status in ('scheduled','rescheduled') and m.starts_at between now() and now()+interval '24 hours'
    and not exists(select 1 from public.pg_sherlock_notifications n
      where n.request=m.request and n.kind='reminder:' || extract(epoch from m.starts_at)::bigint::text);
  get diagnostics written = row_count;
  return written;
end $$;

do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname like 'pg_sherlock_%'
  loop
    execute format('revoke all on function %s from public, anon, authenticated',f);
    execute format('grant execute on function %s to service_role',f);
  end loop;
end $$;
commit;
