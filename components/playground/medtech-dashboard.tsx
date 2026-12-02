"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronRight, CircleCheck, ClipboardList, Newspaper, ScanSearch, UsersRound, Video, X } from "lucide-react"
import { useReducedMotion } from "framer-motion"
import { SherlockOrb } from "@/components/SherlockOrb"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { demoScanTesters as testers, specialists } from "@/lib/playground/founder-demo-fixtures"
import { callParticipant } from "@/lib/playground/founder-demo"
import { profileById, type NetworkProfile } from "@/lib/playground/sherlock-recruitment"
import { ProfileCall } from "./founder-demo/profile-call"
import { PersonAvatar } from "./person-avatar"
import { SavedConnections } from "./founder-demo/saved-connections"
import { PageHeading } from "./founder-demo/ui"
import { useFounderDemo } from "./founder-demo/workspace"
import styles from "./medtech-dashboard.module.css"

const articles = [
  { category: "Industry news", title: "Medical device news and updates", href: "https://www.fda.gov/medical-devices/medical-devices-news-and-events/cdrh-new-news-and-updates" },
  { category: "Supply chain", title: "Medical Device Shortages List", href: "https://www.fda.gov/medical-devices/medical-device-supply-chain-and-shortages/medical-device-shortages-list" },
  { category: "Prototyping", title: "3D Printing of Medical Devices", href: "https://www.fda.gov/medical-devices/products-and-medical-procedures/3d-printing-medical-devices" },
  { category: "Digital health", title: "Digital Health Center of Excellence", href: "https://www.fda.gov/medical-devices/digital-health-center-excellence" },
] as const

type Specialist = (typeof specialists)[number]
type Panel = "scan" | "brief" | { person: NetworkProfile; agenda?: string }

function specialistPanel(expert: Specialist): Panel {
  return { person: profileById.get(expert.avatar)!, agenda: expert.agenda }
}

function PanelHeading({ icon, title, id, detail }: { icon: ReactNode; title: string; id: string; detail: string }) {
  return (
    <header className={styles.panelHeading}>
      <span className={styles.panelIcon} aria-hidden="true">{icon}</span>
      <div><h2 id={id}>{title}</h2><p>{detail}</p></div>
    </header>
  )
}

export function MedTechDashboard({ initialSpecialist }: { initialSpecialist?: Specialist }) {
  const { product, state: { calls, callRequests }, dispatch } = useFounderDemo()
  const career = product.audience === "career"
  const hiring = product.audience === "hiring"
  const requests = callRequests.flatMap(id => profileById.get(id) ?? [])
  const [panel, setPanel] = useState<Panel | null>(() => initialSpecialist ? specialistPanel(initialSpecialist) : null)
  const [tester, setTester] = useState<(typeof testers)[number]>(testers[0])
  const [scan, setScan] = useState<"ready" | "scanning" | "complete">("ready")
  const [announcement, setAnnouncement] = useState("")
  const reducedMotion = useReducedMotion()
  const returnFocus = useRef<HTMLButtonElement | null>(null)
  const testerInput = useRef<HTMLSelectElement | null>(null)
  const scanStatus = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (panel !== "scan" || scan !== "scanning") return
    const timeout = window.setTimeout(() => setScan("complete"), 1500)
    return () => window.clearTimeout(timeout)
  }, [panel, scan])

  useEffect(() => {
    if (panel !== "scan") return
    if (scan === "ready") testerInput.current?.focus()
    else scanStatus.current?.focus()
  }, [panel, scan])

  function openPanel(next: Panel, trigger?: HTMLButtonElement) {
    if (trigger) returnFocus.current = trigger
    if (next === "scan") {
      setTester(testers[0])
      setScan("ready")
    }
    setPanel(next)
  }

  return (
    <>
      <PageHeading title={career ? "JobPitch connections" : hiring ? "Hiring connections" : "MedTech connections"} description="Find a specialist, review a tester or plan your next pilot call." />
      <SavedConnections />
      <div>
        {hiring || career ? <section id="experts" className={styles.panel}>
          <PanelHeading id="panel-experts" icon={<UsersRound/>} title={career ? "Career pilot partners" : "Interview panel partners"} detail={career ? "Career changers, returning analysts and consultants" : "Recruiting operations and hiring managers"}/>
          <p className={styles.panelCopy}>{career ? "Ask a participant to tailor one confirmed career story to a target role and rehearse it in an interview." : "Invite a recruiter to try the scorecard on an open role, then review the handoff with their hiring manager."}</p>
          <Link className={styles.textAction} href="/founder/pilots">{career ? "Find pilot participants" : "Search hiring contacts"} <ArrowRight size={16}/></Link>
        </section> : <div className={styles.overview}>
          <section className={styles.panel} id="experts" aria-labelledby="experts-title">
            <PanelHeading id="experts-title" icon={<UsersRound />} title="Expert connections" detail={specialists.length + " sample specialists"} />
            <ul className={styles.expertList}>
              {specialists.map((expert) => (
                <li key={expert.role}>
                  <button type="button" onClick={(event) => openPanel(specialistPanel(expert), event.currentTarget)}>
                    <PersonAvatar avatar={expert.avatar} size={36} />
                    <span><strong>{expert.name}</strong><small>{expert.role}</small></span>
                    <span className={styles.expertise}>{expert.topic}</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.panel} id="tester-scans" aria-labelledby="scans-title">
            <PanelHeading id="scans-title" icon={<ScanSearch />} title="Tester scans" detail="InGen Sherlock" />
            <div className={styles.scanPreview}>
              <PersonAvatar avatar={testers[0].avatar} size={40} />
              <div><h3>{testers[0].name}</h3><p>{testers[0].focus}</p></div>
            </div>
            <p className={styles.panelCopy}>Review a tester’s experience and sample feedback before inviting them to a study.</p>
            <div className={styles.scanActions}>
              <button type="button" className={styles.primary} onClick={(event) => openPanel("scan", event.currentTarget)}>
                <ScanSearch size={16} aria-hidden="true" /> Scan tester profile
              </button>
              <Link className={styles.textAction} href="/founder/pilots">Open Sherlock <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </section>
        </div>}

        <div className={styles.details}>
          <section className={styles.panel} aria-labelledby="project-title">
            <PanelHeading id="project-title" icon={<ClipboardList />} title="Validation project" detail="1 active demo project" />
            <div className={styles.project}>
              <div className={styles.projectMeta}><span /> {career ? "Interview pack pilot" : hiring ? "Interview scorecard study" : "Prototype setup study"}</div>
              <h3>{product.name}</h3>
              <p>{product.goal}</p>
            </div>
            {hiring || career ? <Link className={styles.textAction} href="/founder/campaigns">Open campaigns <ArrowRight size={16}/></Link> : <button type="button" className={styles.textAction} onClick={(event) => openPanel("brief", event.currentTarget)}>
              Open test brief <ArrowRight size={16} aria-hidden="true" />
            </button>}
          </section>

          <section className={styles.panel} id="calls" tabIndex={-1} aria-labelledby="calls-title">
            <PanelHeading id="calls-title" icon={<CalendarDays />} title="Quick calls" detail={calls.length ? `${calls.length} planned in this demo` : "Your demo agenda"} />
            <p className="sr-only" role="status">{announcement}</p>
            {requests.length > 0 && <div className={styles.requests}>
              <h3>Awaiting a time</h3>
              <ul>{requests.map(person => <li key={person.id}>
                <div><strong>{person.name}</strong><small>{person.role || "Network contact"}</small></div>
                <button type="button" className={styles.requestTime} onClick={event => openPanel({person}, event.currentTarget)}>Set up a call</button>
                <button type="button" className={styles.cancelRequest} aria-label={`Cancel request for ${person.name}`} title="Cancel request" onClick={() => {
                  dispatch({type:"cancel-request", profileId:person.id})
                  setAnnouncement(`Call request removed for ${person.name}.`)
                }}><X size={15}/></button>
              </li>)}</ul>
            </div>}
            {calls.length ? (
              <ul className={styles.callList}>
                {calls.map((call) => {
                  const { name } = callParticipant(call)
                  return (
                    <li key={call.date + call.time}>
                      <time dateTime={`${call.date}T${call.time}`}>
                        {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${call.date}T00:00:00`))}
                        <small>{new Date(call.date + "T" + call.time).toLocaleTimeString("en", {hour:"numeric", minute:"2-digit"})}</small>
                      </time>
                      <div><strong>{name}</strong><small>{call.specialistRole} · 15 min</small></div>
                      <button type="button" aria-label={`Remove call with ${name}`} onClick={() => {
                        dispatch({ type: "remove-call", date: call.date, time: call.time })
                        setAnnouncement(`Demo call removed with ${name}.`)
                      }}>Remove</button>
                    </li>
                  )
                })}
              </ul>
            ) : requests.length === 0 && (
              <div className={styles.emptyAgenda}>
                <Video size={20} aria-hidden="true" />
                <div><h3>No calls planned</h3><p>Choose a specialist to add a 15-minute call to this agenda.</p></div>
              </div>
            )}
            <a className={styles.textAction} href="#experts">View specialists <ArrowRight size={16} aria-hidden="true" /></a>
          </section>

          {hiring || career ? <section className={styles.panel}><PanelHeading id="hiring-market" icon={<Newspaper/>} title={career ? "Career market research" : "Hiring market research"} detail={career ? "Application tools, interview practice and pricing" : "Applicant tracking and interview workflows"}/><Link className={styles.textAction} href="/founder/market">Open research desk <ArrowRight size={16}/></Link></section> : <section className={styles.panel} id="news" aria-labelledby="news-title">
            <PanelHeading id="news-title" icon={<Newspaper />} title="MedTech news & resources" detail="FDA watchlist" />
            <ul className={styles.newsList}>
              {articles.map(({ category, title, href }) => (
                <li key={title}>
                  <a href={href} target="_blank" rel="noreferrer">
                    <span><small>{category} <span aria-hidden="true">·</span> FDA</small><strong>{title}</strong></span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>}
        </div>
      </div>

      <Dialog open={panel !== null} onOpenChange={(open) => { if (!open) setPanel(null) }}>
        {panel !== null && (
          <DialogContent className={`pg-crm ${styles.dialog}`} onCloseAutoFocus={(event) => {
            if (returnFocus.current) {
              event.preventDefault()
              const target = returnFocus.current.isConnected ? returnFocus.current : document.getElementById("calls")
              target?.focus()
            }
          }}>
            {typeof panel === "object" && <ProfileCall key={panel.person.id} person={panel.person} agenda={panel.agenda}
              startWithDate close={() => setPanel(null)} />}

            {panel === "brief" && (
              <>
                <DialogTitle>Home monitoring kit</DialogTitle>
                <DialogDescription>Prototype setup study · Sample test brief</DialogDescription>
                <p className={styles.dialogCopy}>Give testers an unopened prototype kit. Ask them to show how they would set it up without guidance.</p>
                <ol className={styles.briefSteps}>
                  <li>Unbox the kit and find the setup instructions.</li>
                  <li>Connect the device and explain what each status light means.</li>
                  <li>Point out anything that made it hard to tell whether setup was complete.</li>
                </ol>
                <button type="button" className={styles.primary} onClick={() => openPanel("scan")}>Scan a tester profile <ArrowRight size={16} aria-hidden="true" /></button>
              </>
            )}

            {panel === "scan" && (
              <>
                <DialogTitle>Scan a tester profile</DialogTitle>
                <DialogDescription>InGen Sherlock · Sample tester evidence</DialogDescription>
                {scan === "ready" && (
                  <form className={styles.dialogForm} onSubmit={(event) => { event.preventDefault(); setScan("scanning") }}>
                    <div className={styles.field}>
                      <label htmlFor="medtech-scan-tester">Tester</label>
                      <select id="medtech-scan-tester" ref={testerInput} value={tester.name} onChange={(event) => {
                        const selected = testers.find((item) => item.name === event.target.value)
                        if (selected) setTester(selected)
                      }}>
                        {testers.map((item) => <option key={item.name} value={item.name}>{item.name} · {item.focus}</option>)}
                      </select>
                    </div>
                    <button type="submit" className={styles.primary}><ScanSearch size={16} aria-hidden="true" /> Start scan</button>
                  </form>
                )}
                {scan === "scanning" && (
                  <div className={styles.scanProgress} role="status" tabIndex={-1} ref={scanStatus}>
                    <div aria-hidden="true">{reducedMotion ? <ScanSearch size={44} /> : <SherlockOrb status="analysing" />}</div>
                    <p>Scanning {tester.name}’s sample profile…</p>
                  </div>
                )}
                {scan === "complete" && (
                  <>
                    <div className={styles.scanResult} role="status" tabIndex={-1} ref={scanStatus}>
                      <CircleCheck size={20} aria-hidden="true" />
                      <div><h3>{tester.name}</h3><p>{tester.background} · {tester.focus}</p><p>{tester.evidence}</p></div>
                    </div>
                    <button type="button" className={styles.textAction} onClick={() => setScan("ready")}>Scan another tester <ArrowRight size={16} aria-hidden="true" /></button>
                  </>
                )}
              </>
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
