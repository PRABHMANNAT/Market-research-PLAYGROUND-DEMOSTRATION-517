import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { readFile } from "node:fs/promises"
import { pathToFileURL } from "node:url"
import { prepareImport } from "./sherlock-csv.mjs"

const {PGlite}=await import(process.env.SHERLOCK_TEST_POSTGRES_MODULE
  ? pathToFileURL(process.env.SHERLOCK_TEST_POSTGRES_MODULE).href : "@electric-sql/pglite")
const db=new PGlite()
const q=async(sql,params=[]) => (await db.query(sql,params)).rows
const id=()=>randomUUID()
const first=rows=>rows[0]
const owner=id(),other=id(),operator=id()
const json=value=>JSON.stringify(value)
try {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls; create schema auth; create table auth.users(id uuid primary key);")
  for(const file of ["0004_playground_sherlock.sql","0005_playground_sherlock_refinement.sql","0006_playground_sherlock_ingestion.sql","0007_playground_connections.sql"])
    await db.exec(await readFile(new URL("../supabase/migrations/"+file,import.meta.url),"utf8"))
  await q("insert into auth.users values ($1),($2),($3)",[owner,other,operator])
  await db.exec("set role authenticated")
  await assert.rejects(()=>q("select * from pg_sherlock_context"),/permission denied/)
  await assert.rejects(()=>q("select pg_sherlock_reminders()"),/permission denied/)
  await db.exec("reset role")
  await q("insert into pg_sherlock_context(owner,data,completed) values($1,$2,true)",[owner,json({startupName:"Synthetic test startup"})])
  assert.equal(first(await q("select data from pg_sherlock_context where owner=$1",[owner])).data.startupName,"Synthetic test startup")
  assert.equal((await q("select data from pg_sherlock_context where owner=$1",[other])).length,0)

  if(process.argv[2]){
    const dataset=prepareImport(await readFile(process.argv[2],"utf8"))
    const batch=id()
    await q("insert into pg_sherlock_imports(id,fingerprint,filename) values($1,$2,'local-validation.csv')",[batch,dataset.fingerprint])
    for(let i=0;i<dataset.records.length;i+=200)
      await q("select pg_sherlock_ingest($1,$2)",[batch,json(dataset.records.slice(i,i+200))])
    const count=first(await q("select count(*)::int as n from pg_sherlock_profiles where permission='pending'")).n
    assert.equal(count,dataset.counts.valid)
    console.log("Private source staged in disposable database:",dataset.counts)
  }
  const profiles=Array.from({length:15},(_,i)=>({identity_key:"synthetic-"+i,name:"Synthetic Test "+i,role:"Product engineer",organization:"Test Org",location:i===14?"Japan":i%2?"Sydney":"Brisbane",industry:"Software",expertise:"engineering"}))
  const batch=id()
  await q("insert into pg_sherlock_imports(id,fingerprint,filename,approved) values($1,'synthetic','fixture.csv',true)",[batch])
  await q("select pg_sherlock_ingest($1,$2)",[batch,json(profiles)])
  const internal=await q("select * from pg_sherlock_internal(array['engineer'],'',100)")
  assert.equal(internal.length,7)
  assert.equal((await q("select * from pg_sherlock_internal(array['engineer'],'Japan',100)")).length,1)

  await q("insert into pg_sherlock_cache(cache_key,scope,word_keys,results) values('key','sydney',array['a','b','c','d','e'],'[{}]')")
  assert.deepEqual(first(await q("select pg_sherlock_cached('other','sydney',array['a','b','c','d'],now()-interval '1 day') as data")).data,[{}])
  assert.equal(first(await q("select pg_sherlock_cached('other','london',array['a','b','c','d'],now()-interval '1 day') as data")).data,null)
  const adviser=id()
  await q("insert into pg_sherlock_profiles(id,identity_key,name,role,organization,location,industry,network,permission) values($1,'education-adviser','Synthetic Education Adviser','University careers adviser','Test University','Melbourne','Education',true,'approved')",[adviser])
  assert.deepEqual((await q("select profile from pg_connections_recommend($1,null,array['university','education'],array['careers'],'',5)",[owner])).map(row=>row.profile),[adviser])
  const australian=await q("select p.location from pg_connections_recommend($1,null,array['engineer'],'{}','',12) r join pg_sherlock_profiles p on p.id=r.profile",[owner])
  assert.equal(australian.length,5)
  assert.ok(australian.every(p=>p.location==="Sydney"))
  const targeted=await q("select p.location from pg_connections_recommend($1,null,array['engineer'],'{}','Japan',5) r join pg_sherlock_profiles p on p.id=r.profile",[owner])
  assert.deepEqual(targeted,[{location:"Japan"}])
  const requestKey=id(),criteria={words:["engineer"],location:""}
  const enqueue=(person,conversation,key,paid=true)=>q(
    "select (pg_sherlock_enqueue($1,$2,$3,'Find an engineer',$4,$5,3,20,100)).*",
    [person,conversation,key,json(criteria),paid])
  const job=first(await enqueue(owner,null,requestKey))
  assert.equal(job.state,"queued")
  assert.equal(first(await enqueue(owner,null,requestKey)).id,job.id)
  await assert.rejects(()=>enqueue(owner,null,id()),/active_search/)
  await assert.rejects(()=>enqueue(other,job.conversation,id()),/not_found/)
  assert.equal((await q("select * from pg_sherlock_results where job=$1",[job.id])).length,7)
  const leased=first(await q("select c.* from pg_sherlock_claim(1,75) c"))
  assert.equal(leased.id,job.id)
  assert.equal(first(await q("select (pg_sherlock_claim(1,75)).id")).id,null)
  assert.ok(first(await q("select pg_sherlock_reserve($1,$2,'groq',0.01,1,15,1) id",[job.id,leased.lease_token])).id)
  assert.equal(first(await q("select pg_sherlock_reserve($1,$2,'groq',0.01,1,15,1) id",[job.id,leased.lease_token])).id,null)
  await q("select pg_sherlock_refine($1,$2,array['engineering'],'',100)",[job.id,leased.lease_token])
  const discoveries=Array.from({length:115},(_,i)=>({identity_key:"external-test-"+i,name:"Synthetic External "+i,role:"Product engineer",
    organization:"Test Org",location:"Sydney",industry:"Software",expertise:"engineering",summary:"Synthetic biography fixture.",url:"https://example.test/profile/"+i,score:0.25,reason:"Matched engineer"}))
  await q("select pg_sherlock_add_results($1,$2,$3,100)",[job.id,leased.lease_token,json([discoveries[0],...discoveries])])
  assert.equal(first(await q("select count(*)::int n from pg_sherlock_results where job=$1",[job.id])).n,100)
  assert.equal(first(await q("select pg_sherlock_finish($1,$2,'complete','Complete','Results ready.') ok",[job.id,leased.lease_token])).ok,true)
  const reused=first(await enqueue(owner,job.conversation,id()))
  assert.equal(reused.state,"complete")
  assert.equal(reused.stage,"Recent search reused")
  const cancelled=first(await q("select j.* from pg_sherlock_enqueue($1,$2,$3,'Find a designer',$4,true,3,20,100) j",[owner,job.conversation,id(),json({words:["designer"],location:""})]))
  assert.equal(first(await q("select pg_sherlock_cancel($1,$2) ok",[other,cancelled.id])).ok,false)
  assert.equal(first(await q("select pg_sherlock_cancel($1,$2) ok",[owner,cancelled.id])).ok,true)
  const profile=internal[0].profile
  const ownerJob=first(await q("select pg_connections_profile_job($1,$2) as id",[owner,profile])).id
  assert.equal(ownerJob,reused.id)
  assert.equal(first(await q("select pg_connections_profile_job($1,$2) as id",[other,profile])).id,null)
  await q("insert into pg_sherlock_saved(owner,profile) values($1,$2)",[owner,profile])
  const history=await q("select id,discovered,shortlisted from pg_connections_history($1) where id=$2",[owner,job.id])
  assert.equal(history[0].discovered,100)
  assert.equal(history[0].shortlisted,1)
  assert.equal((await q("select id from pg_connections_history($1)",[other])).length,0)
  const directData={source:"connections",mode:"specific",purpose:"Review onboarding",topics:"University career services",
    preferences:"Monday",timezone:"Australia/Melbourne",duration:30,instructions:"",alternatives:true}
  const direct=()=>q("select c.* from pg_sherlock_request($1,null,$2,$3,$4) c",[owner,id(),json(directData),[adviser]])
  const directCall=first(await direct())
  assert.equal(first(await direct()).id,directCall.id)
  await assert.rejects(()=>q("select pg_connections_change($1,$2,'cancel','')",[other,directCall.id]),/not_found/)
  assert.equal(first(await q("select pg_connections_change($1,$2,'cancel','') as ok",[owner,directCall.id])).ok,true)
  const call=(person,key,mode,ids)=>q("select c.* from pg_sherlock_request($1,$2,$3,$4,$5) c",[person,job.id,key,json({
    mode,purpose:"Discuss fit",topics:"Pilot requirements",preferences:"Friday morning",timezone:"Australia/Sydney",duration:30,instructions:"",alternatives:true,
  }),ids])
  await assert.rejects(()=>call(other,id(),"specific",[profile]),/not_found/)
  const callKey=id()
  const request=first(await call(owner,callKey,"specific",[profile]))
  assert.equal(request.status,"requested")
  assert.equal(first(await call(owner,callKey,"specific",[profile])).id,request.id)
  assert.equal((await q("select * from pg_sherlock_meetings where owner=$1",[owner])).length,0)
  const transition=(request,from,to,data={})=>q("select r.* from pg_sherlock_transition($1,$2,$3,$4,$5) r",[request,operator,from,to,json(data)])
  await assert.rejects(()=>transition(request.id,"requested","scheduled"),/invalid_transition/)
  for(const [from,to] of [["requested","under_review"],["under_review","outreach"],["outreach","awaiting_response"],["awaiting_response","availability_confirmed"]])await transition(request.id,from,to,to==="availability_confirmed"?{profile}:{})
  const startsAt=new Date(Date.now()+3600000).toISOString()
  await transition(request.id,"availability_confirmed","scheduled",{startsAt,profile})
  assert.equal((await q("select * from pg_sherlock_meetings where owner=$1",[owner])).length,1)
  assert.equal(first(await q("select pg_connections_change($1,$2,'reschedule','Monday after noon') as ok",[owner,request.id])).ok,true)
  const pendingChange=first(await q("select status,change_preferences from pg_sherlock_calls where id=$1",[request.id]))
  assert.deepEqual(pendingChange,{status:"scheduled",change_preferences:"Monday after noon"})
  assert.equal(first(await q("select status from pg_sherlock_meetings where request=$1",[request.id])).status,"scheduled")
  const flex=first(await call(owner,id(),"flexible",[]))
  for(const [from,to] of [["requested","under_review"],["under_review","outreach"],["outreach","availability_confirmed"]])await transition(flex.id,from,to,to==="availability_confirmed"?{profile}:{})
  await assert.rejects(()=>transition(flex.id,"availability_confirmed","scheduled",{startsAt,profile}),/calendar_conflict/)
  await q("select pg_sherlock_reminders()")
  await q("select pg_sherlock_reminders()")
  const notices=await q("select kind from pg_sherlock_notifications where owner=$1 and request=$2",[owner,request.id])
  assert.equal(notices.filter(row=>row.kind.startsWith("reminder:")).length,1)
  assert.ok(notices.some(row=>row.kind==="scheduled"))
  await transition(flex.id,"availability_confirmed","cancelled")
  await q("select pg_connections_change($1,$2,'cancel','')",[owner,request.id])
  assert.equal(first(await q("select status from pg_sherlock_meetings where request=$1",[request.id])).status,"cancelled")
  await q("select pg_sherlock_privacy($1,'remove_details')",[profile])
  await q("select pg_sherlock_ingest($1,$2)",[batch,json(profiles)])
  const removed=first(await q("select name,permission from pg_sherlock_profiles where id=$1",[profile]))
  assert.deepEqual(removed,{name:"Removed professional",permission:"blocked"})
  console.log("PostgreSQL migration, isolation, import, quota, jobs, result cap, calls, overlap protection, notifications and opt-out checks passed.")
}catch(error){
  console.error(error.message,error.where||"")
  process.exitCode=1
}finally{await db.close()}
