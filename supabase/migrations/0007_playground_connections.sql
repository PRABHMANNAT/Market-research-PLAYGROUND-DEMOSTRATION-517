begin;

alter table public.pg_sherlock_calls add column change_requested_at timestamptz;
alter table public.pg_sherlock_calls add column change_preferences text;
alter table public.pg_sherlock_calls drop constraint pg_sherlock_calls_status_check;
alter table public.pg_sherlock_calls add constraint pg_sherlock_calls_status_check
  check(status in ('requested','under_review','outreach','awaiting_response','availability_confirmed','scheduled',
    'completed','declined','unavailable','cancelled','rescheduled','alternative_proposed'));
create index pg_sherlock_call_candidates_profile on public.pg_sherlock_call_candidates(profile,request);
create index pg_sherlock_results_profile on public.pg_sherlock_results(profile,job);
create index pg_sherlock_jobs_owner_recent on public.pg_sherlock_jobs(owner,created_at desc);

create function public.pg_connections_recommend(p_owner uuid,p_job uuid,p_primary text[],p_support text[],p_location text,p_limit integer)
returns table(profile uuid, reason text) language sql stable set search_path=public,pg_temp as $$
  with terms as (
    select coalesce(to_tsquery('simple',string_agg(distinct lower(word),' | ')),plainto_tsquery('simple','zzzzzzq')) as query
    from unnest(p_primary) word where word ~ '^[a-zA-Z0-9]{2,40}$'
  ), support as (
    select coalesce(to_tsquery('simple',string_agg(distinct lower(word),' | ')),plainto_tsquery('simple','zzzzzzq')) as query
    from unnest(p_support) word where word ~ '^[a-zA-Z0-9]{2,40}$'
  )
  select p.id, coalesce(r.reason,'Matches ' || array_to_string(
    array(select distinct lower(w) from unnest(p_primary) w where p.search_document @@ plainto_tsquery('simple',w) limit 3), ', '))
  from public.pg_sherlock_profiles p cross join terms t cross join support s
  left join (select r.profile,r.score,r.reason from public.pg_sherlock_results r
    join public.pg_sherlock_jobs j on j.id=r.job and j.owner=p_owner where r.job=p_job) r on r.profile=p.id
  where p.permission='approved' and p.network and p.availability<>'unavailable' and p.search_document @@ t.query
    and (coalesce(p_location,'')='' or strpos(lower(p.location),lower(p_location))>0
      or (lower(p_location) in ('australia','australian') and lower(p.location) ~ 'sydney|melbourne|brisbane|perth|adelaide|hobart|canberra|darwin|gold coast'))
  order by (ts_rank_cd(p.search_document,t.query)*3+ts_rank_cd(p.search_document,s.query)*0.5+coalesce(r.score,0)*0.2) desc,
    case when lower(p.location) like '%sydney%' then 0 when lower(p.location) like '%melbourne%' then 1
      when lower(p.location) like '%brisbane%' then 2 when lower(p.location) ~ 'australia|perth|adelaide|hobart|canberra|darwin|gold coast' then 3 else 4 end, p.id
  limit least(greatest(p_limit,0),5)
$$;

create function public.pg_connections_history(p_owner uuid)
returns table(id uuid,conversation uuid,prompt text,criteria jsonb,state text,created_at timestamptz,
  discovered bigint,shortlisted bigint,requests bigint)
language sql stable set search_path=public,pg_temp as $$
  select j.id,j.conversation,j.prompt,j.criteria,j.state,j.created_at,
    (select count(*) from public.pg_sherlock_results r join public.pg_sherlock_profiles p on p.id=r.profile
      where r.job=j.id and p.permission='approved'),
    (select count(*) from public.pg_sherlock_results r join public.pg_sherlock_saved s on s.profile=r.profile and s.owner=p_owner
      join public.pg_sherlock_profiles p on p.id=r.profile where r.job=j.id and p.permission='approved'),
    (select count(*) from public.pg_sherlock_calls c where c.job=j.id and c.owner=p_owner)
  from public.pg_sherlock_jobs j where j.owner=p_owner order by j.created_at desc limit 12
$$;

create function public.pg_connections_change(p_owner uuid,p_id uuid,p_action text,p_preferences text)
returns boolean language plpgsql set search_path=public,pg_temp as $$
declare item public.pg_sherlock_calls;
begin
  perform pg_advisory_xact_lock(928319);
  select * into item from public.pg_sherlock_calls where id=p_id and owner=p_owner for update;
  if not found then raise exception using message='not_found',errcode='P0001'; end if;
  if p_action='cancel' then
    if item.status='cancelled' then return true; end if;
    if item.status in ('completed','declined','unavailable') then raise exception using message='invalid_transition',errcode='P0001'; end if;
    perform public.pg_sherlock_transition(p_id,p_owner,item.status,'cancelled','{}');
  elsif p_action='reschedule' and item.status in ('scheduled','rescheduled') then
    if item.change_requested_at is not null then return true; end if;
    update public.pg_sherlock_calls set change_requested_at=now(),change_preferences=p_preferences,updated_at=now() where id=p_id;
    insert into public.pg_sherlock_audit(request,actor,from_status,to_status,note) values(p_id,p_owner,item.status,item.status,'Reschedule requested by founder');
    insert into public.pg_sherlock_notifications(owner,request,kind,label)
      values(p_owner,p_id,'reschedule_requested','Your rescheduling request was received. The confirmed time still applies.');
  else raise exception using message='invalid_transition',errcode='P0001';
  end if;
  return true;
end $$;

create function public.pg_connections_profile_job(p_owner uuid,p_profile uuid) returns uuid
language sql stable set search_path=public,pg_temp as $$
  select j.id from public.pg_sherlock_jobs j join public.pg_sherlock_results r on r.job=j.id
  where j.owner=p_owner and r.profile=p_profile order by j.created_at desc limit 1
$$;
revoke all on function public.pg_connections_profile_job(uuid,uuid) from public,anon,authenticated;
grant execute on function public.pg_connections_profile_job(uuid,uuid) to service_role;

revoke all on function public.pg_connections_recommend(uuid,uuid,text[],text[],text,integer) from public,anon,authenticated;
revoke all on function public.pg_connections_history(uuid) from public,anon,authenticated;
revoke all on function public.pg_connections_change(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.pg_connections_recommend(uuid,uuid,text[],text[],text,integer) to service_role;
grant execute on function public.pg_connections_history(uuid) to service_role;
grant execute on function public.pg_connections_change(uuid,uuid,text,text) to service_role;
create or replace function public.pg_sherlock_request(p_owner uuid,p_job uuid,p_key uuid,p_data jsonb,p_profiles uuid[])
returns public.pg_sherlock_calls language plpgsql set search_path = public, pg_temp as $$
declare request public.pg_sherlock_calls;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text,11));
  select * into request from public.pg_sherlock_calls where owner=p_owner and request_key=p_key;
  if found then return request; end if;
  if p_job is not null and not exists(select 1 from public.pg_sherlock_jobs where id=p_job and owner=p_owner) then
    raise exception using message='not_found',errcode='P0001'; end if;
  if p_data->>'source'='connections' then
    if p_data->>'mode'<>'specific' or cardinality(p_profiles)<>1 or not exists(select 1 from public.pg_sherlock_profiles where id=p_profiles[1] and permission='approved' and availability<>'unavailable') then
      raise exception using message='invalid_candidates',errcode='P0001'; end if;
    select c.* into request from public.pg_sherlock_calls c join public.pg_sherlock_call_candidates k on k.request=c.id
      where c.owner=p_owner and k.profile=p_profiles[1] and c.status not in ('completed','unavailable','declined','cancelled') order by c.created_at desc limit 1;
    if found then return request; end if;
  end if;
  if p_job is null and coalesce(p_data->>'source','')<>'connections' then
    raise exception using message='invalid_candidates',errcode='P0001';
  elsif p_job is not null and ( (p_data->>'mode'='specific' and cardinality(p_profiles)=0) or exists(
    select 1 from unnest(p_profiles) candidate
    where not exists(select 1 from public.pg_sherlock_results r join public.pg_sherlock_profiles p on p.id=r.profile
      where r.job=p_job and r.profile=candidate and p.permission='approved')
  ) or not exists (select 1 from public.pg_sherlock_results r join public.pg_sherlock_profiles p on p.id=r.profile
    where r.job=p_job and p.permission='approved')) then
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

create or replace function public.pg_sherlock_transition(p_id uuid,p_actor uuid,p_expected text,p_status text,p_data jsonb)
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
    when 'under_review' then array['outreach','alternative_proposed','unavailable','declined','cancelled']
    when 'outreach' then array['awaiting_response','availability_confirmed','alternative_proposed','unavailable','declined','cancelled']
    when 'awaiting_response' then array['availability_confirmed','alternative_proposed','unavailable','declined','cancelled']
    when 'unavailable' then array['alternative_proposed','declined','cancelled']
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
  if (p_status<>previous or (p_status='rescheduled' and start_time is not null)) and p_status in ('scheduled','rescheduled') then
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
    change_requested_at=case when (p_status='rescheduled' and start_time is not null) or p_status in ('completed','cancelled') then null else change_requested_at end,
    change_preferences=case when (p_status='rescheduled' and start_time is not null) or p_status in ('completed','cancelled') then null else change_preferences end,
    proposed_at=coalesce(start_time,proposed_at)
    where id=p_id returning * into request;
  insert into public.pg_sherlock_audit(request,actor,from_status,to_status,note) values(p_id,p_actor,previous,p_status,note);
  if p_status<>previous or (p_status='rescheduled' and start_time is not null) then
    insert into public.pg_sherlock_notifications(owner,request,kind,label) values(request.owner,p_id,p_status,case p_status
      when 'availability_confirmed' then 'Availability has been confirmed.'
      when 'unavailable' then 'This professional is unavailable for the request.'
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

commit;
