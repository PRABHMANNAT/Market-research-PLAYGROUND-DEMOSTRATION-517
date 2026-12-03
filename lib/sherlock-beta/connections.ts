import "server-only"
import { checked, database, startupContext, ApiError } from "./db"
import { recommendationTerms } from "./connection-context"
import type { ConnectionWorkspace, ConnectionPerson, ConnectionSearch, ConnectionCall, Profile } from "./contracts"
import { sherlockConfig } from "./config"

const profileFields = "id,name,role,organization,location,industry,expertise,summary,website,linkedin,photo,availability,verified_at"
const callFields = "id,job,purpose,preferences,timezone,status,duration,proposed_at,created_at,updated_at,change_requested_at,confirmed_profile,pg_sherlock_meetings(starts_at,ends_at,status,meet_join_url),pg_sherlock_call_candidates(profile,alternative,pg_sherlock_profiles(id,name,role,organization,permission))"

async function recentSearches(owner: string) {
  return (checked(await database().rpc("pg_connections_history",{ p_owner:owner })) ?? []) as ConnectionSearch[]
}
async function recommendations(owner: string, context: Awaited<ReturnType<typeof startupContext>>, searches: ConnectionSearch[]) {
  const latest=searches.find(search=>search.state!=="cancelled" && search.criteria?.words?.length)
  const criteria=recommendationTerms(context?.completed?context.data:null,latest?.criteria)
  if (!criteria.primary.length) return []
  return (checked(await database().rpc("pg_connections_recommend",{
    p_owner:owner,p_job:latest?.id??null,p_primary:criteria.primary,p_support:criteria.support,
    p_location:criteria.location,p_limit:sherlockConfig().connectionsLimit,
  }))??[]) as Array<{profile:string;reason:string}>
}
export async function connectionAlternatives(owner: string) {
  const [context,searches]=await Promise.all([startupContext(owner),recentSearches(owner)])
  const matches=await recommendations(owner,context,searches)
  if(!matches.length)return []
  const rows=checked(await database().from("pg_sherlock_profiles").select(profileFields)
    .in("id",matches.map(match=>match.profile)).eq("permission","approved"))??[]
  return rows.map(profile=>({profile}))
}
export async function assertConnectionProfile(owner: string, id: string) {
  const db=database()
  const profile=checked(await db.from("pg_sherlock_profiles").select("id").eq("id",id).eq("permission","approved").maybeSingle())
  if (!profile) throw new ApiError(404,"This profile is unavailable.")
  const saved=checked(await db.from("pg_sherlock_saved").select("profile").eq("owner",owner).eq("profile",id).maybeSingle())
  if(saved) return
  const [context,searches]=await Promise.all([startupContext(owner),recentSearches(owner)])
  if (!(await recommendations(owner,context,searches)).some(item=>item.profile===id))
    throw new ApiError(404,"This profile is unavailable.")
}
export async function connectionWorkspace(owner: string): Promise<ConnectionWorkspace> {
  const db=database()
  const [context,searches,savedResponse,callsResponse,newsResponse]=await Promise.all([
    startupContext(owner),recentSearches(owner),
    db.from("pg_sherlock_saved").select(`created_at,person:pg_sherlock_profiles!inner(${profileFields})`)
      .eq("owner",owner).eq("person.permission","approved").order("created_at",{ascending:false}).limit(100),
    db.from("pg_sherlock_calls").select(callFields).eq("owner",owner).order("updated_at",{ascending:false}).limit(100),
    db.from("pg_sherlock_notifications").select("request,label,created_at").eq("owner",owner).order("created_at",{ascending:false}).limit(40),
  ])
  const saved=(checked(savedResponse)??[]) as unknown as Array<{created_at:string;person:Profile}>
  const calls=(checked(callsResponse)??[]) as unknown as ConnectionCall[]
  const updates=checked(newsResponse)??[]
  const matches=await recommendations(owner,context,searches)
  const ids=matches.map(match=>match.profile)
  const profiles=ids.length ? ((checked(await db.from("pg_sherlock_profiles").select(profileFields)
    .in("id",ids).eq("permission","approved"))??[]) as unknown as Profile[]) : []
  const byId=new Map(profiles.map(profile=>[profile.id,profile]))
  const savedDates=new Map(saved.map(row=>[row.person.id,row.created_at]))
  const people: ConnectionPerson[]=matches.flatMap(match=>{
    const profile=byId.get(match.profile)
    return profile?[{profile,reason:match.reason,savedAt:savedDates.get(profile.id)??null}]:[]
  })
  return {
    startup:context?.data.startupName??"", industry:context?.data.industry??"", onboarded:context?.completed??false,
    saved:saved.map(row=>({profile:row.person,savedAt:row.created_at,reason:""})), recommendations:people,searches,
    calls:calls.map(call=>({
      ...call,
      pg_sherlock_call_candidates:call.pg_sherlock_call_candidates.map(candidate=>{
        const { permission, ...profile }=candidate.pg_sherlock_profiles??{permission:"blocked",id:"",name:"",role:"",organization:""}
        return {...candidate,pg_sherlock_profiles:permission==="approved"?profile:null}
      }),
      update:updates.find(update=>update.request===call.id)??null,
    })),
  }
}
