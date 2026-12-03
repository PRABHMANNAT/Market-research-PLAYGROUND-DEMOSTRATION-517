"use client"

import Link from "next/link"
import { useCallback,useEffect,useState,type FormEvent,type ReactNode } from "react"
import { ArrowRight, Bookmark, CalendarDays, ChevronDown, ChevronRight, Clock3, ExternalLink, History, Phone, ScanSearch, UsersRound, type LucideIcon } from "lucide-react"
import { Dialog,DialogContent,DialogDescription,DialogTitle } from "@/components/ui/dialog"
import { safeUrl,statusLabel,type ConnectionWorkspace,type ConnectionPerson,type ConnectionCall,type ConnectionSearch } from "@/lib/sherlock-beta/contracts"
import { errorText,sherlockFetch } from "@/lib/sherlock-beta/http"
import { demoSherlockFetch } from "@/lib/sherlock-beta/browser-demo"
import { signInHref } from "@/lib/playground/routes"
import { RequestForm } from "./workspace"
import formStyles from "./workspace.module.css"
import styles from "./connections.module.css"

const connectionsPath="/founder/connections"
const sherlockPath="/founder/pilots"
const closed=new Set(["declined","completed","cancelled","unavailable"])
const scheduled=new Set(["scheduled","rescheduled"])
const empty:ConnectionWorkspace={startup:"",industry:"",onboarded:false,saved:[],recommendations:[],searches:[],calls:[]}
const detailCopy:Record<ConnectionCall["status"],string>={
  requested:"Playground received your request.", under_review:"The team is reviewing the brief.",
  outreach:"The team is contacting the professional.", awaiting_response:"Waiting for a response.",
  availability_confirmed:"Availability is confirmed. A time is being arranged.",
  scheduled:"The meeting time is confirmed.", rescheduled:"The updated meeting time is confirmed.",
  completed:"The conversation is complete.", declined:"The request was declined.",
  unavailable:"This professional is unavailable.", cancelled:"The request was cancelled.",
  alternative_proposed:"Playground has suggested another professional.",
}
function timestamp(value:string) {
  return new Date(value).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"})
}
function searchLink(search:ConnectionSearch, refine=false){
  const q=new URLSearchParams({conversation:search.conversation,search:search.id})
  if(refine)q.set("prompt",search.prompt)
  return sherlockPath+"?"+q.toString()
}
function meetingProfile(call:ConnectionCall){
  const available=call.pg_sherlock_call_candidates
  return (available.find(candidate=>candidate.profile===call.confirmed_profile) ??
    (call.status==="alternative_proposed"?available.find(candidate=>candidate.alternative):undefined) ??
    available[0])?.pg_sherlock_profiles
}
function Panel({id,title,icon:Icon,count,action,children}:{
  id:string;title:string;icon:LucideIcon;count?:number;action?:ReactNode;children:ReactNode
}){
  return <section className={styles.panel} id={id} aria-labelledby={id+"-title"}>
    <header className={styles.panelHeading}>
      <h2 id={id+"-title"}><Icon size={17} aria-hidden="true"/>{title}</h2>
      {count ? <span className={styles.panelCount} aria-hidden="true">{count}</span> : action}
    </header>
    {children}
  </section>
}
function Portrait({profile}:{profile:ConnectionPerson["profile"]}){
  const [failed,setFailed]=useState(false)
  const photo=profile.photo&&safeUrl(profile.photo)
  return <span className={styles.portrait} aria-hidden="true">
    {photo&&!failed?<img src={photo} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:
      profile.name.split(/\s+/).slice(0,2).map(word=>word[0]).join("")}
  </span>
}
export function ConnectionsWorkspace({access,demo=false}:{access:"setup"|"signin"|"ready";demo?:boolean}){
  const request=demo?demoSherlockFetch:sherlockFetch
  const interactive=demo||access==="ready"
  const [payload,setPayload]=useState<ConnectionWorkspace|null>(null)
  const [error,setError]=useState("")
  const [notice,setNotice]=useState("")
  const [busy,setBusy]=useState("")
  const [showAllExperts,setShowAllExperts]=useState(false)
  const [detail,setDetail]=useState<ConnectionPerson|null>(null)
  const [callPerson,setCallPerson]=useState<ConnectionPerson|null>(null)
  const [meeting,setMeeting]=useState<ConnectionCall|null>(null)
  const [change,setChange]=useState<null|{call:ConnectionCall;action:"cancel"|"reschedule"}>(null)
  const [dialogError,setDialogError]=useState("")
  const [preference,setPreference]=useState("")
  const refresh=useCallback(async()=>{
    try{setPayload(await request<ConnectionWorkspace>("/connections"));setError("")}
    catch(e){setError(errorText(e))}
  },[request])
  useEffect(()=>{
    if(!interactive)return
    void refresh()
    if(!demo)return
    const sync=()=>{void refresh()}
    window.addEventListener("storage",sync)
    return ()=>window.removeEventListener("storage",sync)
  },[interactive,demo,refresh])
  const data=payload??empty
  const latest=data.searches[0]
  const currentMeetings=data.calls.filter(call=>scheduled.has(call.status)&&call.pg_sherlock_meetings&&
    Date.parse(call.pg_sherlock_meetings.ends_at)>Date.now())
    .sort((a,b)=>Date.parse(a.pg_sherlock_meetings!.starts_at)-Date.parse(b.pg_sherlock_meetings!.starts_at))
  const pending=data.calls.filter(call=>!closed.has(call.status)&&!scheduled.has(call.status))
  const quick=[...currentMeetings,...pending].slice(0,6)
  const findHref=latest?searchLink(latest,true):sherlockPath
  const waiting=interactive&&!payload&&!error
  const emptyText=(message:string)=>waiting?"Loading your workspace…":message
  const statusFor=(id:string)=>data.calls.find(request=>request.pg_sherlock_call_candidates.some(candidate=>candidate.profile===id))?.status
  const expertPreviewCount=3
  const visibleExperts=showAllExperts?data.recommendations:data.recommendations.slice(0,expertPreviewCount)

  async function save(person:ConnectionPerson){
    if(busy)return
    const saved=!data.saved.some(item=>item.profile.id===person.profile.id)
    setBusy(person.profile.id);setNotice("");setError("")
    try{
      await request("/connection-saved",{profile:person.profile.id,saved})
      await refresh()
      setNotice(saved?"Profile saved.":"Profile removed from saved profiles.")
      setDetail(current=>current?.profile.id===person.profile.id?{...current,savedAt:saved?new Date().toISOString():null}:current)
    }catch(e){setError(errorText(e))}
    finally{setBusy("")}
  }
  function openChange(call:ConnectionCall,action:"cancel"|"reschedule"){
    setMeeting(null);setPreference("");setDialogError("");setChange({call,action})
  }
  async function submitChange(event:FormEvent){
    event.preventDefault()
    if(!change||busy)return
    setBusy(change.call.id);setDialogError("")
    try{
      await request("/connection-change/"+change.call.id,{action:change.action,preferences:preference})
      setNotice(change.action==="cancel"?"Request cancelled.":"Reschedule requested. Your confirmed time still applies.")
      setChange(null);await refresh()
    }catch(e){setDialogError(errorText(e))}
    finally{setBusy("")}
  }

  function personRow(person:ConnectionPerson, savedList:boolean) {
    const {profile}=person
    const status=savedList?statusFor(profile.id):undefined
    const role=[profile.role,demo?null:profile.organization].filter(Boolean).join(" · ")
    const city=demo?profile.location?.replace(/, Australia$/, ""):profile.location
    return <li key={profile.id} className={styles.personRow}>
      <button className={styles.person} type="button" onClick={()=>setDetail(person)} aria-label={"View profile for "+profile.name}>
        <Portrait profile={profile}/>
        <span className={styles.personInfo}>
          <strong>{profile.name}</strong>
          <small>{[role,city].filter(Boolean).join(" · ")}</small>
          {status&&<span className={styles.status} data-status={status}>{statusLabel[status]}</span>}
          {!savedList&&person.reason&&<small className={styles.reason}>{person.reason}</small>}
        </span>
      </button>
      <div className={styles.rowActions}>
        <button className={styles.callButton} type="button" disabled={profile.availability==="unavailable"}
          aria-label={"Request call with "+profile.name} onClick={()=>setCallPerson(person)}>
          <Phone size={14} aria-hidden="true"/><span>Call</span>
        </button>
        <button className={styles.iconButton} type="button" disabled={Boolean(busy)} aria-label={(person.savedAt?"Remove ":"Save ")+profile.name}
          aria-pressed={Boolean(person.savedAt)} onClick={()=>save(person)}><Bookmark size={16} aria-hidden="true"/></button>
      </div>
    </li>
  }
  function openMeeting(call:ConnectionCall){setMeeting(call)}
  function scheduleDetails(call:ConnectionCall){
    if(call.pg_sherlock_meetings)return timestamp(call.pg_sherlock_meetings.starts_at)+" · "+call.duration+" min"
    return call.proposed_at?"Proposed "+timestamp(call.proposed_at)+" · "+call.duration+" min":call.duration+" min · Time pending"
  }

  return <div className={styles.workspace}>
    <header className={styles.hero} data-enter>
      <div>
        <h1>Connections<span aria-hidden="true">.</span></h1>
        <div className={styles.heroContext}>
          <p>{data.startup?"People and conversations for "+data.startup+".":"Find the right people and keep track of the conversations that follow."}</p>
          {demo&&<span className={styles.demo}>Demo workspace</span>}
        </div>
      </div>
      <Link className={styles.primary} href={findHref}><ScanSearch size={17} aria-hidden="true"/> Open Sherlock</Link>
    </header>
    {access==="setup"&&!demo&&<p className={styles.banner}>The workspace database is disconnected. Your connections will appear when it is available.</p>}
    {access==="signin"&&<div className={styles.banner}>Sign in to see your saved profiles and requests. <Link href={signInHref("founder",connectionsPath)}>Sign in <ArrowRight size={14}/></Link></div>}
    {error&&<div className={styles.banner} role="alert">{error} <button className={styles.secondary} onClick={refresh}>Retry</button></div>}
    {notice&&<p className={styles.banner} role="status">{notice}</p>}
    <div className={styles.grid}>
      <div className={styles.column}>
        <Panel id="saved-profiles" title="Saved profiles" icon={Bookmark} count={data.saved.length}>
          {data.saved.length?<ul className={styles.rows}>{data.saved.map(person=>personRow(person,true))}</ul>:
            <p className={styles.empty}>{emptyText("Save a profile in Sherlock to keep it here.")}</p>}
        </Panel>
        <Panel id="connection-requests" title="Connection requests" icon={Clock3}>
          {data.calls.length?<ul className={styles.rows}>{data.calls.map(call=><li key={call.id}>
            <button type="button" className={styles.requestRow} onClick={()=>openMeeting(call)}>
              <span className={styles.requestText}>
                <strong>{meetingProfile(call)?.name??call.purpose}</strong>
                <small>{meetingProfile(call)?call.purpose:timestamp(call.updated_at)}</small>
              </span>
              <span className={styles.status} data-status={call.status}>{statusLabel[call.status]}</span>
              <ChevronRight size={15} className={styles.rowChevron} aria-hidden="true"/>
            </button>
          </li>)}</ul>:<p className={styles.empty}>{emptyText("Call requests and updates from Playground will appear here.")}</p>}
        </Panel>
        <Panel id="recent-searches" title="Recent searches" icon={History}>
          {data.searches.length?<ul className={styles.rows}>{data.searches.map(search=><li key={search.id} className={styles.searchRow}>
            <Link className={styles.rowTitle} href={searchLink(search)}>{search.prompt}</Link>
            <small>{timestamp(search.created_at)} · {search.discovered} results · {search.requests} call requests</small>
            <Link className={styles.link} href={searchLink(search,true)}>Refine in Sherlock <ArrowRight size={14} aria-hidden="true"/></Link>
          </li>)}</ul>:<p className={styles.empty}>{emptyText("Run a Sherlock search to build your history.")}</p>}
        </Panel>
      </div>
      <div className={styles.column}>
        <Panel id="expert-connections" title="Expert connections" icon={UsersRound} count={data.recommendations.length}>
          {data.recommendations.length?<>
            <ul className={styles.rows} id="expert-profiles">{visibleExperts.map(person=>personRow(person,false))}</ul>
            {data.recommendations.length>expertPreviewCount&&
              <button type="button" className={styles.more} aria-expanded={showAllExperts} aria-controls="expert-profiles"
                onClick={()=>setShowAllExperts(current=>!current)}>
                {showAllExperts?"Show fewer profiles":"Show all "+data.recommendations.length+" profiles"}
                <ChevronDown size={15} aria-hidden="true"/>
              </button>}
          </>:
            <div className={styles.empty}>{emptyText(latest?"No eligible professionals matched your latest search. Try refining it in Sherlock." :
              data.onboarded?"No eligible professionals match your startup context yet.":"Recommendations use your startup context and Sherlock searches.")}
              {access==="ready"&&payload&&!data.onboarded&&!latest&&<Link className={styles.link} href="/founder/onboarding">Set up startup context <ArrowRight size={14} aria-hidden="true"/></Link>}
            </div>}
        </Panel>
        <Panel id="quick-calls" title="Quick calls and upcoming meetings" icon={CalendarDays}
          action={!demo&&<Link className={styles.link} href="/founder#calendar">Calendar <ArrowRight size={14} aria-hidden="true"/></Link>}>
          {quick.length?<ul className={styles.rows}>{quick.map(call=>{
            const profile=meetingProfile(call), href=call.pg_sherlock_meetings?.meet_join_url
            return <li key={call.id}>
              <button type="button" className={styles.requestRow} onClick={()=>openMeeting(call)}>
                <span className={styles.requestText}>
                  <strong>{profile?.name??call.purpose}</strong>
                  <small>{scheduleDetails(call)}</small>
                </span>
                <span className={styles.status} data-status={call.status}>{statusLabel[call.status]}</span>
                <ChevronRight size={15} className={styles.rowChevron} aria-hidden="true"/>
              </button>
              {href&&scheduled.has(call.status)&&safeUrl(href)&&
                <Link className={styles.joinLink} href={href}>Join on Playground Meet <ExternalLink size={13} aria-hidden="true"/></Link>}
            </li>
          })}</ul>:<p className={styles.empty}>{emptyText("Proposed times and confirmed meetings will appear here.")}</p>}
        </Panel>
        <Panel id="sherlock-activity" title="Sherlock activity" icon={ScanSearch}>
          {latest ? <div className={styles.activity}>
            <p className={styles.prompt}>{latest.prompt}</p>
            <p className={styles.meta}>{[latest.criteria?.industry||data.industry,latest.criteria?.purpose,latest.criteria?.location,timestamp(latest.created_at)].filter(Boolean).join(" · ")}</p>
            <dl className={styles.activityCounts}><div><dt>Discovered</dt><dd>{latest.discovered}</dd></div>
              <div><dt>Shortlisted</dt><dd>{latest.shortlisted}</dd></div><div><dt>Call requests</dt><dd>{latest.requests}</dd></div></dl>
            <Link className={styles.link} href={searchLink(latest)}>Reopen results <ArrowRight size={14} aria-hidden="true"/></Link>
          </div> : <p className={styles.empty}>{emptyText("Your most recent Sherlock search and its results will appear here.")}</p>}
        </Panel>
      </div>
    </div>

    <Dialog open={Boolean(detail)} onOpenChange={open=>{if(!open)setDetail(null)}}>
      <DialogContent className={formStyles.dialog}>
        <DialogTitle>{detail?.profile.name??"Professional profile"}</DialogTitle>
        <DialogDescription>{[detail?.profile.role,detail?.profile.organization,detail?.profile.location].filter(Boolean).join(" · ")}</DialogDescription>
        {detail&&<>
          <Portrait key={detail.profile.id} profile={detail.profile}/>
          {detail.reason&&detail.reason!==detail.profile.summary&&<p>{detail.reason}</p>}
          {detail.profile.summary&&<p>{detail.profile.summary}</p>}
          {detail.profile.expertise&&detail.profile.expertise!==detail.profile.role&&<p>{detail.profile.expertise}</p>}
          {detail.savedAt&&<p className={styles.meta}>Saved {timestamp(detail.savedAt)}</p>}
          <p>{detail.profile.availability==="available"?"Availability confirmed":detail.profile.availability==="unavailable"?"Unavailable":"Availability pending"}</p>
          <div className={styles.actions}>
            {detail.profile.linkedin&&safeUrl(detail.profile.linkedin)&&<a className={styles.link} href={detail.profile.linkedin} target="_blank" rel="noreferrer">Visit LinkedIn <ExternalLink size={13}/></a>}
            {detail.profile.website&&safeUrl(detail.profile.website)&&<a className={styles.link} href={detail.profile.website} target="_blank" rel="noreferrer">Professional website <ExternalLink size={13}/></a>}
          </div>
          <div className={styles.actions}>
            <button className={styles.primary} disabled={detail.profile.availability==="unavailable"} onClick={()=>{setCallPerson(detail);setDetail(null)}}>Request call</button>
            <button className={styles.secondary} disabled={Boolean(busy)} onClick={()=>save(detail)}>{detail.savedAt?"Remove from saved":"Save profile"}</button>
          </div>
        </>}
      </DialogContent>
    </Dialog>
    <Dialog open={Boolean(callPerson)} onOpenChange={open=>{if(!open)setCallPerson(null)}}>
      <DialogContent className={formStyles.dialog}>
        <DialogTitle>Request a conversation</DialogTitle>
        <DialogDescription>Tell Playground what you’d like to discuss with {callPerson?.profile.name}.</DialogDescription>
        {callPerson&&<RequestForm profiles={[callPerson.profile.id]} mode="specific" demo={demo} onSent={()=>{
          setCallPerson(null);setNotice(demo?"Demo call request saved.":"Call request received. Playground will check availability.");void refresh()
        }}/>}
      </DialogContent>
    </Dialog>
    <Dialog open={Boolean(meeting)} onOpenChange={open=>{if(!open)setMeeting(null)}}>
      <DialogContent className={formStyles.dialog}>
        <DialogTitle>{meeting?.purpose??"Connection request"}</DialogTitle>
        <DialogDescription>{meeting?statusLabel[meeting.status]:""}</DialogDescription>
        {meeting&&<>
          {meetingProfile(meeting)&&<p>{meetingProfile(meeting)?.name} · {meetingProfile(meeting)?.role}</p>}
          <p>{scheduleDetails(meeting)}</p><p>{meeting.update?.label??detailCopy[meeting.status]}</p>
          {meeting.change_requested_at&&<p>Reschedule requested {timestamp(meeting.change_requested_at)}.</p>}
          <div className={styles.actions}>
            {meeting.pg_sherlock_meetings?.meet_join_url&&scheduled.has(meeting.status)&&safeUrl(meeting.pg_sherlock_meetings.meet_join_url)&&
              <Link className={styles.primary} href={meeting.pg_sherlock_meetings.meet_join_url}>Join meeting</Link>}
            {scheduled.has(meeting.status)&&!meeting.change_requested_at&&
              <button className={styles.secondary} onClick={()=>openChange(meeting,"reschedule")}>Request reschedule</button>}
            {!closed.has(meeting.status)&&<button className={styles.secondary} onClick={()=>openChange(meeting,"cancel")}>Cancel request</button>}
          </div>
        </>}
      </DialogContent>
    </Dialog>
    <Dialog open={Boolean(change)} onOpenChange={open=>{if(!open)setChange(null)}}>
      <DialogContent className={formStyles.dialog}>
        <DialogTitle>{change?.action==="reschedule"?"Request a new time":"Cancel this request?"}</DialogTitle>
        <DialogDescription>{change?.action==="reschedule"?"Your current meeting stays confirmed while Playground checks the new times.":"Playground will record the cancellation."}</DialogDescription>
        <form className={formStyles.form} onSubmit={submitChange}>
          {change?.action==="reschedule"&&<label>Preferred dates, times and timezone<textarea rows={3} maxLength={1000} required value={preference} onChange={e=>setPreference(e.target.value)}/></label>}
          {dialogError&&<p className={formStyles.error} role="alert">{dialogError}</p>}
          <button className={styles.primary} disabled={Boolean(busy)}>{change?.action==="reschedule"?"Send reschedule request":"Confirm cancellation"}</button>
        </form>
      </DialogContent>
    </Dialog>
  </div>
}
