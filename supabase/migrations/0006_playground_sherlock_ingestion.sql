begin;
create function public.pg_sherlock_ingest(p_import uuid,p_records jsonb)
returns integer language plpgsql set search_path=public,pg_temp as $$
declare row_data jsonb; profile_id uuid; permitted boolean; total integer := 0;
begin
  select approved into permitted from public.pg_sherlock_imports where id=p_import;
  if not found then raise exception 'Import not found'; end if;
  for row_data in select value from jsonb_array_elements(p_records) loop
    insert into public.pg_sherlock_profiles(identity_key,name,role,organization,location,industry,expertise,network,permission)
      values(row_data->>'identity_key',row_data->>'name',row_data->>'role',row_data->>'organization',
        row_data->>'location',row_data->>'industry',row_data->>'expertise',true,case when permitted then 'approved' else 'pending' end)
    on conflict(identity_key) do update set
      role=coalesce(nullif(excluded.role,''),pg_sherlock_profiles.role),
      organization=coalesce(nullif(excluded.organization,''),pg_sherlock_profiles.organization),
      location=coalesce(nullif(excluded.location,''),pg_sherlock_profiles.location),
      industry=coalesce(nullif(excluded.industry,''),pg_sherlock_profiles.industry),
      expertise=coalesce(nullif(excluded.expertise,''),pg_sherlock_profiles.expertise),
      network=pg_sherlock_profiles.network or permitted,
      permission=case when pg_sherlock_profiles.permission='blocked' then 'blocked'
        when permitted then 'approved' else pg_sherlock_profiles.permission end,
      updated_at=now()
    where pg_sherlock_profiles.permission <> 'blocked' and (permitted or pg_sherlock_profiles.permission='pending')
    returning id into profile_id;
    if profile_id is null then
      select id into profile_id from public.pg_sherlock_profiles where identity_key=row_data->>'identity_key'
        and permission='pending';
    end if;
    if profile_id is null then continue; end if;
    insert into public.pg_sherlock_sources(profile,source_key,label,import_id)
      values(profile_id,'import:'||p_import::text,'Playground connection import',p_import) on conflict do nothing;
    total := total + 1;
  end loop;
  return total;
end $$;
revoke all on function public.pg_sherlock_ingest(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.pg_sherlock_ingest(uuid,jsonb) to service_role;

create function public.pg_sherlock_privacy(p_profile uuid,p_action text)
returns boolean language plpgsql set search_path=public,pg_temp as $$
begin
  if p_action not in ('opt_out','remove_details') then raise exception 'Invalid privacy action'; end if;
  update public.pg_sherlock_profiles set permission='blocked',availability='unavailable',
    photo=null,linkedin=null,website=null,
    name=case when p_action='remove_details' then 'Removed professional' else name end,
    organization=case when p_action='remove_details' then '' else organization end,
    role=case when p_action='remove_details' then '' else role end,
    location=case when p_action='remove_details' then '' else location end,
    summary=case when p_action='remove_details' then '' else summary end,
    expertise=case when p_action='remove_details' then '' else expertise end,
    industry=case when p_action='remove_details' then '' else industry end,
    updated_at=now() where id=p_profile;
  if not found then return false; end if;
  if p_action='remove_details' then delete from public.pg_sherlock_sources where profile=p_profile; end if;
  return true;
end $$;
revoke all on function public.pg_sherlock_privacy(uuid,text) from public,anon,authenticated;
grant execute on function public.pg_sherlock_privacy(uuid,text) to service_role;
commit;
