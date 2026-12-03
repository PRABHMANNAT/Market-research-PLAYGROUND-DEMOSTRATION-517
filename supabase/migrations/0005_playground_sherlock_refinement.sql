begin;
create function public.pg_sherlock_refine(p_job uuid,p_lease uuid,p_words text[],p_location text,p_cap integer)
returns integer language plpgsql set search_path=public,pg_temp as $$
declare written integer;
begin
  perform 1 from public.pg_sherlock_jobs where id=p_job and lease_token=p_lease and state='running' and lease_until>now() for update;
  if not found then return 0; end if;
  delete from public.pg_sherlock_results r using public.pg_sherlock_profiles p
    where r.job=p_job and r.profile=p.id and p.network;
  insert into public.pg_sherlock_results(job,profile,score,reason)
    select p_job,r.profile,r.score,r.reason from public.pg_sherlock_internal(p_words,p_location,p_cap) r
    on conflict(job,profile) do nothing;
  get diagnostics written = row_count;
  return written;
end $$;
revoke all on function public.pg_sherlock_refine(uuid,uuid,text[],text,integer) from public,anon,authenticated;
grant execute on function public.pg_sherlock_refine(uuid,uuid,text[],text,integer) to service_role;
commit;
