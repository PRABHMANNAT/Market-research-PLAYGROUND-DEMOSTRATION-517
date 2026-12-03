import { sampleStartups } from "../playground/sample-startups"
import type { ConnectionCall, ConnectionPerson, ConnectionSearch, ConnectionWorkspace, Conversation, Profile, SearchSnapshot } from "./contracts"

const sample = sampleStartups["ingen-student"]
const key = "playground:sherlock-browser-demo:1"
const people: ConnectionPerson[] = [
  ...sample.people.map(person => ({
    profile: {
      id: person.id, name: person.name, role: person.role, organization: "InGen Student pilot network",
      location: person.location + ", Australia", industry: sample.industry, expertise: person.role,
      summary: person.purpose, website: null, linkedin: null, photo: null,
      availability: "pending", verified_at: null,
    },
    reason: person.purpose,
    savedAt: null,
  })),
  sampleProfile("demo-tara", "Tara Ellis", "Education partnerships lead", "Sydney", "University GTM and pilot recruitment", "Can help test how a university evaluates a paid pilot."),
  sampleProfile("demo-jon", "Jon Bell", "Student experience researcher", "Brisbane", "Usability testing and student onboarding", "Can review the first-run experience with students preparing an application."),
]
function sampleProfile(id:string,name:string,role:string,city:string,expertise:string,reason:string):ConnectionPerson {
  return {
    profile:{id,name,role,organization:"InGen Student pilot network",location:city+", Australia",industry:sample.industry,
      expertise,summary:reason,website:null,linkedin:null,photo:null,availability:"pending",verified_at:null},
    reason,savedAt:null,
  }
}
type DemoSearch = { id:string; conversation:string; prompt:string; timestamp:string; profiles:string[]; finishAt:number; cancelled?:boolean }
type DemoState = {
  history:DemoSearch[]; conversations:Conversation[]; saved:Record<string,string>; calls:ConnectionCall[]
}
let memory: DemoState | undefined
function newCall(id:string, job:string|null, profile:Profile, purpose:string, duration:number, timezone:string, preferences:string,timestamp:string):ConnectionCall {
  const {name,role,organization}=profile
  return {
    id,job,purpose,duration,timezone,preferences,status:"requested",created_at:timestamp,updated_at:timestamp,
    proposed_at:null,change_requested_at:null,confirmed_profile:null,pg_sherlock_meetings:null,
    pg_sherlock_call_candidates:[{profile:profile.id,alternative:false,pg_sherlock_profiles:{id:profile.id,name,role,organization}}],
    update:{label:"Demo call request received.",created_at:timestamp},
  }
}
function seed():DemoState {
  const now=Date.now(), yesterday=new Date(now-86400000).toISOString()
  const conversation="demo-campus-pilot"
  const prompt="Find careers advisers and student testers for our application pilot"
  const history=[{id:"demo-initial-search",conversation,prompt,timestamp:yesterday,profiles:people.map(item=>item.profile.id),finishAt:0}]
  const meeting=newCall("demo-adviser-review",history[0].id,people[1].profile,"Careers adviser pilot review",30,"Australia/Melbourne","Afternoon",yesterday)
  const startsAt=new Date(now+2*86400000).toISOString(),endsAt=new Date(now+2*86400000+1800000).toISOString()
  meeting.status="scheduled"
  meeting.confirmed_profile=people[1].profile.id
  meeting.pg_sherlock_meetings={starts_at:startsAt,ends_at:endsAt,status:"scheduled",meet_join_url:null}
  meeting.update={label:"A time was confirmed for this demo meeting.",created_at:yesterday}
  const pending=newCall("demo-student-pilot",history[0].id,people[0].profile,"Test the first internship example",20,"Australia/Melbourne","After class",yesterday)
  pending.status="awaiting_response"
  pending.update={label:"Waiting for the sample participant to confirm.",created_at:yesterday}
  return {history,conversations:[{id:conversation,title:"Student application pilot",updated_at:yesterday}],
    saved:{[people[0].profile.id]:yesterday,[people[1].profile.id]:yesterday},calls:[pending,meeting]}
}
function save(state:DemoState) {
  memory=state
  try{localStorage.setItem(key,JSON.stringify(state))}catch{/* The demo also works without browser storage. */}
}
function read():DemoState {
  try{
    const raw=localStorage.getItem(key)
    if(raw) {
      const state=JSON.parse(raw) as DemoState
      if(Array.isArray(state.history)&&Array.isArray(state.conversations)&&Array.isArray(state.calls)&&state.saved)return state
    }
  }catch{/* Recover with the in-memory demo. */}
  if(memory)return memory
  const state=seed()
  save(state)
  return state
}
function person(id:string,state:DemoState):ConnectionPerson|undefined {
  const match=people.find(item=>item.profile.id===id)
  return match&&{...match,savedAt:state.saved[id]??null}
}
function job(search:DemoSearch) {
  const state=search.cancelled?"cancelled":Date.now()<search.finishAt?"running":"complete"
  return {id:search.id,conversation:search.conversation,state,
    stage:state==="running"?"Scanning sample profiles…":state==="cancelled"?"Demo search cancelled":"Demo search complete"}
}
function snapshot(state:DemoState,conversation:string,id?:string):SearchSnapshot {
  const history=state.history.filter(search=>search.conversation===conversation)
  const search=id?history.find(item=>item.id===id):history[0]
  if(!search)return {job:null,messages:[],results:[]}
  const current=job(search)
  return {job:current,messages:[...history].reverse().flatMap((item,index)=>{
    const itemJob=job(item)
    const sent={seq:index*2,role:"founder",body:item.prompt}
    return itemJob.state==="running"?[sent]:[sent,{seq:index*2+1,role:"sherlock",
      body:itemJob.state==="cancelled"?"The demo scan was cancelled.":item.profiles.length?
        "I found "+item.profiles.length+" sample profiles for this brief. Open a profile to see how they could help.":
        "No sample profiles matched. Try careers adviser, student tester or university partnerships."}]
  }),results:current.state==="complete"?search.profiles.flatMap(id=>{
    const item=person(id,state)
    return item?[{profile:item.profile,reason:item.reason,saved:Boolean(item.savedAt)}]:[]
  }):[]}
}
function matchProfiles(prompt:string) {
  const search=prompt.toLowerCase()
  const location=["sydney","melbourne","brisbane","perth","adelaide","london"].find(city=>new RegExp("\\b"+city+"\\b").test(search))
  const group=/gtm|partner|growth|pricing|buyer/i.test(search)?[3,2,1]:
    /tester|test |usability|research/i.test(search)?[4,0,1]:
    /adviser|advisor|career|mentor/i.test(search)?[1,2,0]:[0,1,2,3,4]
  return group.map(index=>people[index].profile)
    .filter(profile=>!location||profile.location.toLowerCase().includes(location))
    .map(profile=>profile.id)
}

export async function demoSherlockFetch<T>(path:string,payload?:unknown):Promise<T> {
  const state=read()
  const [,kind,id,detail]=path.split("/")
  const data=(payload??{}) as Record<string,unknown>
  let result:unknown
  if(kind==="connections"){
    const searches:ConnectionSearch[]=state.history.map(search=>{
      const current=job(search)
      return {...current,prompt:search.prompt,created_at:search.timestamp,criteria:{words:[],location:"Australia",industry:sample.industry,purpose:"Student pilot recruitment",stage:sample.stage},
        discovered:current.state==="complete"?search.profiles.length:0,shortlisted:search.profiles.filter(id=>Boolean(state.saved[id])).length,
        requests:state.calls.filter(call=>call.job===search.id).length}
    })
    const latest=state.history[0]
    const workspace:ConnectionWorkspace={startup:sample.name,industry:sample.industry,onboarded:true,searches,calls:state.calls,
      saved:Object.keys(state.saved).flatMap(id=>person(id,state)??[]),
      recommendations:(latest&&job(latest).state==="complete"?latest.profiles:people.map(item=>item.profile.id))
        .flatMap(id=>person(id,state)??[])}
    result=workspace
  }else if(kind==="conversations"&&id&&payload){
    const conversation=state.conversations.find(item=>item.id===id)
    if(conversation&&typeof data.title==="string"){conversation.title=data.title;save(state)}
    result={saved:true}
  }else if(kind==="conversations"){
    result=id?snapshot(state,id):state.conversations
  }else if(kind==="history"){
    result=state.history.filter(search=>search.conversation===id)
  }else if(kind==="searches"){
    result=snapshot(state,id,detail)
  }else if(kind==="profiles"){
    result=person(id,state)
  }else if(kind==="search"){
    const prompt=String(data.prompt??"").trim()
    if(!prompt)throw new Error("Describe who you need first.")
    const now=new Date().toISOString(),conversation=typeof data.conversation==="string"?data.conversation:crypto.randomUUID()
    const previous=state.conversations.find(item=>item.id===conversation)
    state.conversations=[{id:conversation,title:previous?.title??prompt,updated_at:now},...state.conversations.filter(item=>item.id!==conversation)]
    const search={id:crypto.randomUUID(),conversation,prompt,timestamp:now,profiles:matchProfiles(prompt),finishAt:Date.now()+950}
    state.history.unshift(search);save(state);result=job(search)
  }else if(kind==="cancel"){
    const search=state.history.find(item=>item.id===id)
    if(search){search.cancelled=true;save(state)}
    result={cancelled:Boolean(search)}
  }else if(kind==="saved"||kind==="connection-saved"){
    const profile=String(data.profile??"")
    if(!person(profile,state))throw new Error("This sample profile is unavailable.")
    if(data.saved)state.saved[profile]=new Date().toISOString()
    else delete state.saved[profile]
    save(state);result={saved:Boolean(data.saved)}
  }else if(kind==="calls"||kind==="connection-call"){
    const ids=Array.isArray(data.profiles)?data.profiles:[]
    const search=state.history.find(item=>item.id===data.job)??state.history[0]
    const profile=person(ids[0]??search?.profiles[0],state)?.profile
    if(!profile)throw new Error("Choose a sample profile first.")
    const id=String(data.requestKey??crypto.randomUUID())
    const existing=state.calls.find(call=>call.id===id)
    const call=existing??newCall(id,search?.id??null,profile,String(data.purpose),Number(data.duration),String(data.timezone),String(data.preferences),new Date().toISOString())
    if(!existing){state.calls.unshift(call);save(state)}
    result={id,status:call.status}
  }else if(kind==="connection-change"){
    const call=state.calls.find(item=>item.id===id)
    if(!call)throw new Error("This demo request is unavailable.")
    const now=new Date().toISOString()
    if(data.action==="cancel"){
      call.status="cancelled"
      if(call.pg_sherlock_meetings) call.pg_sherlock_meetings.status="cancelled"
    }else call.change_requested_at=now
    call.updated_at=now
    call.update={label:data.action==="cancel"?"Demo request cancelled.":"Demo reschedule requested. The sample booking is still in place.",created_at:now}
    save(state);result={saved:true}
  }else throw new Error("This action isn’t available in the demo.")
  return result as T
}
