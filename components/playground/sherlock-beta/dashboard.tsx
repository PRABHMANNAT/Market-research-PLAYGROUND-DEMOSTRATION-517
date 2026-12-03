"use client"
import Link from "next/link"
import { ArrowRight, Bookmark, CalendarDays, Layers3, ScanSearch } from "lucide-react"
import { useEffect,useState } from "react"
import { errorText,sherlockFetch } from "@/lib/sherlock-beta/http"
import { signInHref } from "@/lib/playground/routes"
import { safeUrl,statusLabel,type CalendarEntry,type Conversation,type Notice,type StartupContext } from "@/lib/sherlock-beta/contracts"
import { findIndustry } from "@/lib/playground/product-industries"
import { IndustryProjectCover } from "../founder-demo/industry-scene"
import { SampleStartupLauncher } from "../founder-demo/sample-startup"
import { useFounderDemo } from "../founder-demo/workspace"
import layout from "../founder-demo/founder-demo.module.css"
import styles from "./workspace.module.css"

function date(value:string,timezone:string){
  try{return new Date(value).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short",timeZone:timezone})}
  catch{return new Date(value).toLocaleString()}
}
type DashboardData = {
  context: StartupContext | null
  calendar: CalendarEntry[]
  recent: Conversation[]
  saved: Array<{ profile: { id: string; name: string; role: string; organization: string } }>
}
const emptyDashboard: DashboardData = { context: null, calendar: [], recent: [], saved: [] }

export function Dashboard({ access, localAccount=false, localContext }: { access: "ready" | "signin" | "setup"; localAccount?: boolean; localContext?: StartupContext }) {
  const { founderIndustry, launchSample } = useFounderDemo()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    if (access !== "ready") return
    let ignore = false
    Promise.all([
      sherlockFetch<{ data: StartupContext } | null>("/context"),
      sherlockFetch<CalendarEntry[]>("/calendar"),
      sherlockFetch<Conversation[]>("/conversations"),
      sherlockFetch<DashboardData["saved"]>("/saved"),
    ]).then(([context, calendar, recent, saved]) => {
      if (!ignore) setData({ context: context?.data ?? null, calendar, recent, saved })
    }).catch(error => { if (!ignore) setError(errorText(error)) })
    return () => { ignore = true }
  }, [access])

  const { calendar, recent, saved } = data ?? emptyDashboard
  const context = data?.context ?? localContext
  const industry = findIndustry(context?.industry) ?? findIndustry(founderIndustry)
  const name = context?.startupName || "Your project"
  const description = context?.description || "Your product, audience and validation goals will appear here."
  const entries = [...calendar].sort((a, b) => {
    const time = (item: CalendarEntry) => item.pg_sherlock_meetings?.starts_at ?? item.proposed_at ?? "9999"
    return time(a).localeCompare(time(b))
  })

  return <>
    {access === "setup" && !localAccount && <details className={styles.dashboardNotice}>
      <summary><strong>Connect Supabase to enable live data</strong><span>Setup steps</span></summary>
      <ol>
        <li>Create or select a Supabase project.</li>
        <li>In this project folder, copy <code>.env.example</code> to <code>.env.local</code>. Set <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and <code>SUPABASE_SERVICE_ROLE_KEY</code>.</li>
        <li>Link the Supabase CLI to that project and run <code>supabase db push</code> to apply the migrations in <code>supabase/migrations</code>.</li>
        <li>Add <code>http://localhost:5189/auth/callback</code> to the Supabase Auth redirect URLs. Restart the local server, sign in, and open <strong>Set up startup context</strong>.</li>
      </ol>
    </details>}
    {access === "signin" && <div className={styles.dashboardNotice}>
      <p>Sign in to load your workspace data.</p>
      <Link className={styles.action} href={signInHref("founder", "/founder")}>Sign in</Link>
    </div>}
    {error && <p className={styles.error} role="alert">{error}</p>}
    {access === "ready" && !data && !error && <p role="status" className="sr-only">Loading your workspace…</p>}

    <SampleStartupLauncher onSelect={launchSample} />
    <div className={`${layout.twoColumn} ${styles.dashboardGrid}`}>
      <section className={layout.panel} aria-labelledby="founder-startup-heading">
        <h2 id="founder-startup-heading"><Layers3 aria-hidden="true" /> Startup context</h2>
        {industry ? <IndustryProjectCover industry={industry} title={name} description={description} /> :
          <div className={styles.dashboardProject}>
            <h3>{name}</h3><p>{description}</p>
          </div>}
        {context?.priorities && <p><strong>Research priority</strong><br/>{context.priorities}</p>}
        {(access === "ready" || localAccount) && <Link className={styles.textLink} href="/founder/onboarding">
          {context ? "Edit startup context" : "Set up startup context"} <ArrowRight size={14} aria-hidden="true" />
        </Link>}
      </section>

      <section id="calendar" className={layout.panel} aria-labelledby="founder-calendar-heading">
        <h2 id="founder-calendar-heading"><CalendarDays aria-hidden="true" /> Calendar</h2>
        {!entries.length ? <p>Call requests and confirmed meetings will appear here.</p> :
          <ul className={styles.calendarList}>
            {entries.map(item => {
              const meeting = item.pg_sherlock_meetings
              const join = meeting?.meet_join_url && safeUrl(meeting.meet_join_url)
              return <li key={item.id} id={"request-" + item.id}><strong>{item.purpose}</strong>
                <span className={styles.calendarStatus} data-status={item.status}>{statusLabel[item.status]}</span>
                <span>{meeting ? date(meeting.starts_at, item.timezone) + " · " + item.timezone :
                  item.proposed_at ? "Proposed " + date(item.proposed_at, item.timezone) + " · " + item.timezone :
                    "Preferences: " + item.preferences + " · " + item.timezone}</span>
                {join && (item.status === "scheduled" || item.status === "rescheduled") &&
                  <a className={styles.textLink} href={join}>Join Playground Meet</a>}
              </li>
            })}
          </ul>}
      </section>

      <section className={layout.panel} aria-labelledby="founder-activity-heading">
        <h2 id="founder-activity-heading"><ScanSearch aria-hidden="true" /> Recent Sherlock activity</h2>
        {recent.length ? <ul className={styles.calendarList}>{recent.slice(0, 5).map(item => <li key={item.id}>
          <Link href={"/founder/pilots?conversation=" + item.id}>{item.title}</Link>
        </li>)}</ul> : <p>Your searches will appear here.</p>}
        <div className={styles.links}><Link className={styles.textLink} href="/founder/pilots">Open Sherlock <ArrowRight size={14} aria-hidden="true" /></Link>
          <Link className={styles.textLink} href="/founder/connections">Connections</Link></div>
      </section>

      <section className={layout.panel} aria-labelledby="founder-saved-heading">
        <h2 id="founder-saved-heading"><Bookmark aria-hidden="true" /> Saved professionals</h2>
        {saved.length ? <ul className={styles.calendarList}>{saved.slice(0, 8).map(({ profile }) =>
          <li key={profile.id}><strong>{profile.name}</strong><span>{[profile.role, profile.organization].filter(Boolean).join(" · ")}</span></li>
        )}</ul> : <p>People you save in Sherlock will appear here.</p>}
      </section>
    </div>
  </>
}

export function FounderNotifications(){
  const [notices,setNotices]=useState<Notice[]|null>(null),[unread,setUnread]=useState(0),[error,setError]=useState("")
  useEffect(()=>{
    let active=true
    sherlockFetch<{items:Notice[];unread:number}>("/notifications").then(result=>{
      if(active){setNotices(result.items);setUnread(result.unread)}
    }).catch(error=>{if(active)setError(errorText(error))})
    return ()=>{active=false}
  },[])
  async function mark(id:string){
    try{await sherlockFetch("/notifications/"+id,{});setNotices(old=>old?.map(item=>item.id===id?{...item,read_at:new Date().toISOString()}:item)??null);setUnread(n=>Math.max(0,n-1))}
    catch(error){setError(errorText(error))}
  }
  return <><strong>Notifications{unread>0?" ("+unread+" unread)":""}</strong>
    {error?<p role="alert">{error}</p>:!notices?<p>Loading…</p>:!notices.length?<p>No notifications yet.</p>:<ul className={styles.calendarList}>
      {notices.map(item=><li key={item.id}><Link href={"/founder#request-"+item.request}>{item.label}</Link>
        <span>{new Date(item.created_at).toLocaleString()}</span>{!item.read_at&&<button onClick={()=>mark(item.id)}>Mark as read</button>}</li>)}
    </ul>}</>
}
