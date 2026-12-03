"use client"

import Link from "next/link"
import { useEffect, useState, type FormEvent } from "react"
import { ArrowRight, ArrowUpRight, Bookmark, CalendarDays, ChevronRight, ClipboardList, FlaskConical, Globe, GraduationCap, MapPin, MessagesSquare, ScanLine } from "lucide-react"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import { sampleStartups, type SampleStartupId } from "@/lib/playground/sample-startups"
import { findIndustry } from "@/lib/playground/product-industries"
import { IndustryProjectCover } from "./industry-scene"
import { DashboardCalendar } from "./dashboard-calendar"
import board from "./overview.module.css"
import { ScanPress } from "./scan-press"
import layout from "./founder-demo.module.css"
import styles from "./sample-startup.module.css"

const sampleFeatures = [
  [routes.dashboard, "Dashboard"], ["/founder/onboarding", "Startup profile"], [routes.pilots, "Sherlock"],
  [routes.research, "Atlas"], [routes.sandbox, "Sandbox"], [routes.market, "Market"],
  [routes.campaigns, "Campaigns"], [routes.evidence, "Evidence"], [routes.connections, "Connections"],
] as const
export function isSampleFeature(path: string) {
  return path === routes.agent || sampleFeatures.some(([href]) => href === path)
}
type State = { round: number; simulated: boolean; scanned: boolean; saved: string[]; requests: string[] }
const initial: State = { round: 2, simulated: false, scanned: false, saved: [], requests: [] }

export function SampleStartupLauncher({ onSelect }: { onSelect: (id: SampleStartupId) => void }) {
  return <section className={styles.launchers} aria-labelledby="startup-sample-heading">
    <h2 id="startup-sample-heading">Try a demo startup</h2>
    <div>{(Object.keys(sampleStartups) as SampleStartupId[]).map(id => {
      const sample = sampleStartups[id]
      const Icon = id === "ingen-student" ? GraduationCap : MapPin
      return <button type="button" key={id} onClick={() => onSelect(id)} className={styles.launcher}>
        <span className={styles.launchIcon}><Icon size={19} aria-hidden="true" /></span>
        <span><strong>{sample.name}</strong><small>{sample.product}</small></span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    })}</div>
  </section>
}

export function SampleStartupFeature({ id, path, onExit, accountId }: {
  id: SampleStartupId; path: string; onExit: () => void; accountId?: string
}) {
  const sample = sampleStartups[id]
  const storageKey = "playground:sample-startup:" + id + (accountId ? ":" + accountId : "")
  const [state, setState] = useState<State>(initial)
  const [loaded, setLoaded] = useState(false)
  const [running, setRunning] = useState(false)
  const [simulationRunning, setSimulationRunning] = useState(false)
  const [prompt, setPrompt] = useState("")
  const [conversation, setConversation] = useState<Array<{ prompt: string; answer: string }>>([])
  const [opened, setOpened] = useState<string | null>(null)
  const [notice, setNotice] = useState("")
  const rounds = sample.rounds.slice(0, state.round)
  const reached = rounds.reduce((total, round) => total + round.reached, 0)
  const interested = rounds.reduce((total, round) => total + round.interested, 0)
  const industry = findIndustry(sample.industry)
  const title = path === routes.agent ? "Decision review" : sampleFeatures.find(([href]) => href === path)?.[1]
  const people = path === routes.connections ? sample.people.filter(person => state.saved.includes(person.id) || state.requests.includes(person.id)) : sample.people

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(storageKey) ?? "null")
      if (stored && Array.isArray(stored.saved) && Array.isArray(stored.requests) &&
          Number.isInteger(stored.round) && stored.round >= 2 && stored.round <= 3) setState({ ...initial, ...stored })
    } catch { /* Demo still runs in memory. */ }
    setLoaded(true)
  }, [storageKey])
  useEffect(() => {
    if (!loaded) return
    try { sessionStorage.setItem(storageKey, JSON.stringify(state)) } catch { /* Optional persistence. */ }
  }, [loaded, state, storageKey])
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      setState(value => ({ ...value, scanned: true }))
      setRunning(false)
    }, 1100)
    return () => clearTimeout(timer)
  }, [running])

  useEffect(() => {
    if (!simulationRunning) return
    const timer = setTimeout(() => {
      setState(value => ({ ...value, simulated: true }))
      setSimulationRunning(false)
    }, 700)
    return () => clearTimeout(timer)
  }, [simulationRunning])

  function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const question = prompt.trim()
    if (!question) return
    const replies = sample.atlas
    const answer = /recruit|pilot|people|tester|who/i.test(question) ? replies[1].answer :
      /market|compet|position|stand out|pric/i.test(question) ? replies[2].answer : replies[0].answer
    setConversation(previous => [...previous, { prompt: question, answer }])
    setPrompt("")
  }
  function save(person: string) {
    setState(value => ({
      ...value, saved: value.saved.includes(person) ? value.saved.filter(id => id !== person) : [...value.saved, person],
    }))
  }
  function request(person: string) {
    setState(value => ({ ...value, requests: [...new Set([...value.requests, person])] }))
    setNotice("Demo call request logged. Check Connections or Dashboard to review it.")
  }

  if (id === "ingen-student" && path === routes.dashboard) {
    return <InGenOverview rounds={rounds} reached={reached} interested={interested} state={state} onExit={onExit} />
  }

  return <div className={styles.workspace}>
    <header className={styles.header}>
      <div><p className={styles.label}>Demo workspace</p><h1>{sample.name}<span aria-hidden="true">.</span></h1><p>{sample.product} · {sample.location}</p></div>
      <button type="button" className={styles.secondary} onClick={onExit}>Exit demo</button>
    </header>
    <h2>{title}</h2>
    {notice && (path === routes.pilots || path === routes.connections) && <p className={styles.notice} role="status">{notice}</p>}

    {path === routes.dashboard && <>
      <div className={styles.metrics}>
        <div><span>Campaigns</span><strong>1</strong></div><div><span>People reached</span><strong>{reached}</strong></div>
        <div><span>Showed interest</span><strong>{interested}</strong></div><div><span>Demo call requests</span><strong>{state.requests.length}</strong></div>
      </div>
      <div className={styles.grid}>
        <section className={layout.panel}><h3>Current project</h3>
          {industry && <IndustryProjectCover industry={industry} title={sample.product} description={sample.goal} />}
          <Link className={styles.link} href="/founder/onboarding">View startup profile <ArrowRight size={15} /></Link>
        </section>
        <section className={layout.panel}><h3><CalendarDays size={16} aria-hidden="true" /> Demo calendar</h3>
          <p><strong>{sample.meeting.name}</strong><br />{sample.meeting.date}</p>
          {sample.people.filter(person => state.requests.includes(person.id)).map(person =>
            <p key={person.id}><strong>{person.name}</strong><br />Call request pending</p>)}
          <Link className={styles.link} href={routes.connections}>Open connections <ArrowRight size={15} /></Link>
        </section>
      </div>
    </>}

    {path === "/founder/onboarding" && <section className={layout.panel}>
      <h3>{sample.name} company brief</h3><p>{sample.description}</p>
      <dl className={styles.details}>
        {Object.entries({ Founder: sample.founder, Location: sample.location, Stage: sample.stage,
          Team: sample.team, Industry: sample.industry, Audience: sample.audience, "Business model": sample.business }).map(([key, value]) =>
          <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
      </dl>
      <h3>Validation goal</h3><p>{sample.goal}</p>
    </section>}

    {(path === routes.pilots || path === routes.connections) && <>
      {path === routes.pilots && <section className={styles.scan}>
        <div><h3><ScanLine size={18} aria-hidden="true" /> Demo profile scanner</h3><p>{sample.audience}</p>
          <button type="button" className={styles.action} onClick={() => setRunning(true)} disabled={running}>
            {running ? "Scanning sample profiles…" : state.scanned ? "Replay demo scan" : "Run demo scan"}
          </button>
          <p role="status">{running ? "Reviewing roles and fit" : state.scanned ? sample.people.length + " sample matches" : "Ready to scan"}</p>
        </div>
        <div className={styles.press}><ScanPress state={running ? "running" : state.scanned ? "complete" : "idle"} /></div>
      </section>}
      {(path === routes.connections || (state.scanned && !running)) && <section className={layout.panel}>
        <h3>{path === routes.connections ? "Saved people and call requests" : "Demo shortlist"}</h3>
        {people.length ? <ul className={styles.ledger}>{people.map(person => <li key={person.id}>
          <div className={styles.personRow}>
            <button type="button" className={styles.person} onClick={() => setOpened(opened === person.id ? null : person.id)} aria-expanded={opened === person.id}>
              <span className={styles.initials} aria-hidden="true">{person.name.split(" ").map(part => part[0]).join("")}</span>
              <span><strong>{person.name}</strong><small>{person.role} · {person.location}</small></span>
            </button>
            <div className={styles.actions}>
              <button type="button" className={styles.secondary} aria-pressed={state.saved.includes(person.id)} onClick={() => save(person.id)}>
                <Bookmark size={14} aria-hidden="true" /> {state.saved.includes(person.id) ? "Saved" : "Save"}
              </button>
              <button type="button" className={styles.secondary} disabled={state.requests.includes(person.id)} onClick={() => request(person.id)}>
                {state.requests.includes(person.id) ? "Request pending" : "Request demo call"}
              </button>
            </div>
          </div>
          {opened === person.id && <p>{person.purpose}</p>}
        </li>)}</ul> : <p>Run the Sherlock demo and save a profile or request a call.</p>}
        {path === routes.connections && <Link className={styles.link} href={routes.pilots}>Open demo Sherlock <ArrowRight size={15} /></Link>}
      </section>}
    </>}

    {path === routes.research && <div className={styles.grid}>
      <section className={layout.panel}>
        <h3>Ask Atlas about {sample.name}</h3>
        <div className={styles.actions}>{sample.atlas.map(item => <button type="button" className={styles.secondary} key={item.prompt} onClick={() => setPrompt(item.prompt)}>{item.prompt}</button>)}</div>
        <ul className={styles.ledger} aria-live="polite">{conversation.map((item, index) =>
          <li key={index}><strong>{item.prompt}</strong><p>{item.answer}</p></li>)}</ul>
        <form className={styles.ask} onSubmit={ask}><input value={prompt} onChange={event => setPrompt(event.target.value)} aria-label="Ask demo Atlas" placeholder="Ask about your next test" maxLength={300} />
          <button className={styles.action} disabled={!prompt.trim()}>Send</button></form>
      </section>
      <section className={layout.panel}><h3>Startup context</h3><p>{sample.description}</p>
        <h3>Current decision</h3><p>{sample.goal}</p>
        <Link className={styles.link} href={routes.market}>Open market research <ArrowRight size={15} /></Link>
      </section>
    </div>}

    {path === routes.sandbox && <div className={styles.grid}>
      <section className={layout.panel}><h3>Simulation brief</h3>
        <p><strong>{sample.persona}</strong></p><p>{sample.task}</p>
        <button type="button" className={styles.action} disabled={simulationRunning} onClick={() => setSimulationRunning(true)}>
          {simulationRunning ? "Simulating…" : state.simulated ? "Replay simulation" : "Run demo simulation"}
        </button>
      </section>
      <section className={layout.panel} aria-live="polite"><h3>Observation room</h3>
        {simulationRunning ? <p>Following the participant through the task…</p> : state.simulated ? <><blockquote>{sample.reaction}</blockquote><p>{sample.finding}</p>
          <Link className={styles.link} href={routes.evidence}>Review simulation evidence <ArrowRight size={15} /></Link></> :
          <p>Run the simulation to see the participant’s reaction and the next thing to test.</p>}
      </section>
    </div>}

    {path === routes.market && <section className={layout.panel}><h3><Globe size={16} aria-hidden="true" /> Market alternatives</h3>
      <ul className={styles.ledger}>{sample.market.map(item => <li key={item.name}><strong>{item.name}</strong><p>{item.observation}</p></li>)}</ul>
      <p><strong>Positioning to test</strong> {sample.atlas[2].answer}</p>
      <Link className={styles.link} href={routes.campaigns}>Open validation campaign <ArrowRight size={15} /></Link>
    </section>}

    {path === routes.campaigns && <section className={layout.panel}>
      <h3>{sample.campaign}</h3><p>{sample.goal}</p><p><strong>Success measure</strong> {sample.metric}</p>
      <ul className={styles.ledger}>{rounds.map((round, index) => <li key={round.note}>
        <strong>Round {index + 1} · {round.reached} reached · {round.interested} interested</strong><p>{round.note}</p>
      </li>)}</ul>
      <button type="button" className={styles.action} disabled={state.round >= sample.rounds.length}
        onClick={() => setState(value => ({ ...value, round: Math.min(value.round + 1, sample.rounds.length) }))}>
        {state.round >= sample.rounds.length ? "Demo campaign complete" : "Record next demo round"}
      </button>
    </section>}

    {(path === routes.evidence || path === routes.agent) && <section className={layout.panel}>
      <h3>Evidence from {sample.campaign}</h3>
      <p>{interested} of {reached} participants showed interest in this demo.</p>
      <ul className={styles.ledger}>
        {rounds.map(round => <li key={round.note}><strong>Campaign feedback</strong><p>{round.note}</p></li>)}
        {state.simulated && <li><strong>Simulation observation</strong><p>{sample.finding}</p></li>}
      </ul>
      <h3>Next decision</h3><p>{sample.atlas[0].answer}</p>
      {path === routes.evidence && <Link className={styles.link} href={routes.agent}>Open decision review <ArrowRight size={15} /></Link>}
    </section>}
  </div>
}

function InGenOverview({ rounds, reached, interested, state, onExit }: {
  rounds: ReadonlyArray<{ note: string }>
  reached: number
  interested: number
  state: State
  onExit: () => void
}) {
  const sample = sampleStartups["ingen-student"]
  const industry = findIndustry(sample.industry)
  const [ , adviser ] = sample.people
  const requests = sample.people.filter(person => state.requests.includes(person.id))
  const stats = [
    { name: "Campaigns", value: 1, note: "Validation experiments", href: routes.campaigns, print: "campaign" },
    { name: "People reached", value: reached, note: "Across campaigns", href: routes.evidence, print: "reach" },
    { name: "Showed interest", value: interested, note: Math.round(100 * interested / Math.max(1, reached)) + "% of people reached", href: routes.evidence, print: "interest" },
    { name: "Demo call requests", value: requests.length, note: "In Connections", href: routes.connections, print: "pilot" },
  ]
  const feedback = [
    ...(state.simulated ? [{ label: "Simulation observation", note: sample.finding, detail: sample.task }] : []),
    ...[...rounds].reverse().map(round => ({ label: "Campaign feedback", note: round.note, detail: sample.campaign })),
  ].slice(0, 2)

  return <div className={board.overview}>
    <header className={board.hero}>
      <div>
        <h1>Overview<span aria-hidden="true">.</span></h1>
        <div className={board.context}><strong>{sample.name}</strong><span aria-hidden="true">/</span> Demo workspace</div>
      </div>
      <button type="button" className={board.more} onClick={onExit}>Exit demo</button>
    </header>

    <ul className={board.stats} aria-label="InGen demo metrics">
      {stats.map(({ name, value, note, href, print }) => <li key={name}>
        <Link className={board.stat} data-print={print} href={href}>
          <span className={board.statName}>{name}<ArrowUpRight size={14} aria-hidden="true" /></span>
          <strong>{value.toLocaleString("en-AU")}</strong>
          <small>{note}</small>
          <svg fill="none" aria-hidden="true" focusable="false" className={board.statPrint}>
            <use href={`/playground/overview/prints.svg#${print}`} />
          </svg>
        </Link>
      </li>)}
    </ul>

    <div className={board.grid}>
      <section className={board.card} aria-label="Current project">
        <header className={board.head}>
          <h2>Current project</h2>
          <Link className={board.more} href="/founder/onboarding">View startup profile <ArrowRight size={14} aria-hidden="true" /></Link>
        </header>
        {industry && <IndustryProjectCover industry={industry} title={sample.product} description={sample.goal} />}
        <nav className={board.shortcuts} aria-label="Project tools">
          <Link href={routes.sandbox}><span className={board.toolIcon}><FlaskConical size={17} aria-hidden="true" /></span>Sherlock Sandbox</Link>
          <Link href={routes.campaigns}><span className={board.toolIcon}><ClipboardList size={17} aria-hidden="true" /></span>Validation campaigns</Link>
        </nav>
      </section>

      <DashboardCalendar preview={{
        meeting: { date: sample.meeting.day, time: sample.meeting.time, title: sample.meeting.name, name: adviser.name, role: adviser.role + " · AEDT" },
        pending: requests,
      }} />

      <section className={board.card} aria-label="Latest feedback">
        <header className={board.head}><h2>Latest feedback</h2><Link className={board.more} href={routes.evidence}>View evidence <ArrowRight size={14} aria-hidden="true" /></Link></header>
        <ul className={board.feedback}>{feedback.map(item => <li key={item.note}><Link href={routes.evidence}>
          <span className={board.recordIcon}><MessagesSquare size={16} aria-hidden="true" /></span>
          <div><div className={board.byline}>{item.label}</div><p>{item.note}</p><small>{item.detail}</small></div>
        </Link></li>)}</ul>
      </section>

      <section className={board.card} aria-label="Market research">
        <header className={board.head}><h2>Market research</h2><Link className={board.more} href={routes.market}>Research desk <ArrowRight size={14} aria-hidden="true" /></Link></header>
        <ul className={board.news}>{sample.market.map(item => <li key={item.name}><Link href={routes.market}>
          <svg fill="none" aria-hidden="true" focusable="false" className={board.newsPrint}><use href="/playground/overview/prints.svg#design" /></svg>
          <div><strong>{item.name}</strong><small>{item.observation}</small></div><ArrowUpRight size={14} aria-hidden="true" />
        </Link></li>)}</ul>
      </section>
    </div>
  </div>
}
