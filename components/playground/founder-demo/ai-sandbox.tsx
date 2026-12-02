"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowUpRight, AudioLines, BookOpen, ChevronDown, CircuitBoard, FlaskConical, History, Play, RotateCcw, ScanLine, UsersRound } from "lucide-react"
import { audiences, benchTests, personas, scenarios, type BenchTestId, type PersonaId, type ScenarioId } from "@/lib/playground/founder-demo-fixtures"
import { campaignHref, describeBrief, shortDate, simulationHref, type DemoProduct, type SimulationBrief, type SimulationRun } from "@/lib/playground/founder-demo"
import { founderDemoRoutes } from "@/lib/playground/routes"
import { useFounderDemo } from "./workspace"
import { SimulationTheatre } from "./simulation-theatre"
import css from "./simulation-theatre.module.css"

type Mode = "validation" | "preproduction"
const workflows = [
  { id: "validation", label: "Product validation", icon: UsersRound },
  { id: "preproduction", label: "Pre-production testing", icon: CircuitBoard },
] as const

function validationExample(product: DemoProduct, scene: ScenarioId) {
  if (product.audience === "career") return {setup:"A job seeker can confirm the career facts in their application.",demand:product.goal,switching:"A returning applicant can reuse one story for a second role."}[scene]
  if (product.audience === "hiring") return {setup: product.goal, demand:"Recruiters will trial shared scorecards on one open role.", switching:"Hiring teams can adopt the debrief without replacing their ATS."}[scene]
  return product.id === "home-monitoring-kit" ? scenarios[scene].assumption :
    `${audiences[product.audience]} can explain when and why they would use ${product.name}.`
}

function initialBrief(mode: Mode, product: DemoProduct): SimulationBrief {
  if (mode === "preproduction") return { mode, check: "reconnect", assumption: benchTests.reconnect.brief }
  const persona = (Object.keys(personas) as PersonaId[]).find(id => personas[id].audience === product.audience) ?? "operations"
  return { mode, persona, scenario: "setup", assumption: validationExample(product, "setup") }
}

export function AISandbox() {
  const { product } = useFounderDemo()
  const params = useSearchParams()
  const selected = product.runs.find(item => item.id === params.get("run"))
  const mode: Mode = selected?.mode ?? (selected ? "validation" : params.get("mode") === "preproduction" ? "preproduction" : "validation")
  const [playingId, setPlayingId] = useState("")
  function open(href: string) {
    setPlayingId("")
    window.history.pushState(null, "", href)
  }

  return <div className={css.studio} data-compact={product.id === "jobpitch" || undefined}>
    <header className={css.heading}>
      <div><h1>Simulation studio<span>.</span></h1><p>Rehearse a product decision before you put it in front of people.</p></div>
      <Link className={css.review} href={founderDemoRoutes.agent}><BookOpen size={16}/> Decision review <ArrowUpRight size={14}/></Link>
    </header>
    <div className={css.tools}>
      <div className={css.modes} role="group" aria-label="Simulation workflow">
        {workflows.map(({ id, icon: Icon, label }) => <button key={id} type="button" aria-pressed={mode === id}
          onClick={() => { if (mode !== id) open(founderDemoRoutes.sandbox + (id === "preproduction" ? "?mode=preproduction" : "")) }}>
          <Icon size={17} aria-hidden="true"/>{label}
        </button>)}
      </div>
      <label className={css.history}><History size={15}/><span>Run history</span>
        <select aria-label="Run history" disabled={!product.runs.length} value={selected?.id ?? ""}
          onChange={e => { if (e.target.value) open(simulationHref(e.target.value)) }}>
          <option value="">Choose a saved run</option>
          {product.runs.map(item => <option key={item.id} value={item.id}>{shortDate(item.at)} · {describeBrief(item).title} · {describeBrief(item).subject}</option>)}
        </select><ChevronDown size={13}/>
      </label>
    </div>
    <StudioSession key={selected?.id ?? mode} mode={mode} saved={selected} autoPlay={Boolean(selected && selected.id === playingId)} onPlay={setPlayingId}/>
  </div>
}

function StudioSession({ mode, saved, autoPlay, onPlay }: { mode: Mode; saved?: SimulationRun; autoPlay: boolean; onPlay: (id: string) => void }) {
  const { product, dispatch } = useFounderDemo()
  const router = useRouter()
  const [brief, setBrief] = useState<SimulationBrief>(() => saved ?? initialBrief(mode, product))
  const [edited, setEdited] = useState(false)
  const [error, setError] = useState("")
  const bench = brief.mode === "preproduction"
  const run = edited ? undefined : saved
  const draft = run && product.campaigns.find(c => c.sourceRunId === run.id)

  function edit(next: SimulationBrief) {
    setBrief(next)
    setEdited(true)
    setError("")
  }
  function simulate(event: FormEvent) {
    event.preventDefault()
    const assumption = brief.assumption.trim()
    if (!assumption) { setError("Write a short brief to run this scene."); return }
    const entry: SimulationRun = { ...brief, assumption, id: crypto.randomUUID(), at: new Date().toISOString() }
    dispatch({ type: "save-run", productId: product.id, run: entry })
    onPlay(entry.id)
    window.history.replaceState(null, "", simulationHref(entry.id))
    if (window.matchMedia("(max-width: 760px)").matches) {
      requestAnimationFrame(() => document.getElementById("sherlock-stage")?.scrollIntoView({ block: "start" }))
    }
  }
  function createCampaign() {
    if (!run) return
    if (draft) { router.push(campaignHref(draft.id)); return }
    const scene = describeBrief(run)
    const id = crypto.randomUUID()
    dispatch({ type: "save-campaign", productId: product.id, id, sourceRunId: run.id, campaign: {
      name: scene.title + " experiment", assumption: run.assumption, method: scene.method, target: 25,
      audience: run.mode === "preproduction" ? product.audience : personas[run.persona].audience,
    } })
    router.push(campaignHref(id))
  }
  return <div className={css.desk}>
    <section className={css.inspector} aria-labelledby="brief-title">
      <div className={css.inspectorHead}><span className={css.briefIcon}>{bench ? <ScanLine size={20}/> : <AudioLines size={20}/>}</span>
        <h2 id="brief-title">{bench ? "Test brief" : "Session brief"}</h2></div>
      <p className={css.intro}>{bench ? "Put a prototype through a repeatable edge case." : "Choose who tries the product and what you want to learn."}</p>
      <form id="simulation-brief" onSubmit={simulate} className={css.form} data-bench={bench || undefined}>
        {brief.mode === "preproduction" ? <label><span id="studio-case">Test case</span><select aria-labelledby="studio-case" value={brief.check} onChange={e => {
          const check = e.target.value as BenchTestId
          edit({ ...brief, check, assumption: brief.assumption === benchTests[brief.check].brief ? benchTests[check].brief : brief.assumption })
        }}>{Object.entries(benchTests).map(([id,s]) => <option key={id} value={id}>{s.title}</option>)}</select></label> : <>
          <label><span id="studio-participant">Simulated participant</span><select aria-labelledby="studio-participant" value={brief.persona} onChange={e => edit({ ...brief, persona: e.target.value as PersonaId })}>
            {Object.entries(personas).filter(([id]) => product.audience === "career" ? id === "applicant" : product.audience === "hiring" ? id === "recruiter" : id !== "recruiter" && id !== "applicant").map(([id,p]) => <option key={id} value={id}>{p.label}</option>)}</select></label>
          <label><span id="studio-scenario">Scenario</span><select aria-labelledby="studio-scenario" value={brief.scenario} onChange={e => {
            const scenario = e.target.value as ScenarioId
            edit({ ...brief, scenario, assumption: brief.assumption === validationExample(product, brief.scenario) ? validationExample(product, scenario) : brief.assumption })
          }}>{Object.entries(scenarios).map(([id,s]) => <option key={id} value={id}>{s.title}</option>)}</select></label>
        </>}
        <label htmlFor="studio-brief">{bench ? "Expected behaviour" : "Assumption to test"}
          <textarea id="studio-brief" required maxLength={280} value={brief.assumption}
            onChange={e => edit({ ...brief, assumption: e.target.value })}/></label>
        {edited && <button className={css.reset} type="button" onClick={() => {
          setBrief(saved ?? initialBrief(mode, product)); setEdited(false); setError("")
        }}><RotateCcw size={13}/> {saved ? "Restore saved brief" : "Reset brief"}</button>}
        {error && <p role="alert">{error}</p>}
        <button className={css.primary} type="submit"><Play size={15} fill="currentColor"/> Run simulation</button>
      </form>
      <small className={css.script}><FlaskConical size={15}/> Scripted by scenario. Runs save to Evidence.</small>
    </section>
    <SimulationTheatre key={run?.id ?? "preview"} brief={brief} product={product} run={run} autoPlay={Boolean(run && autoPlay)}
      onCampaign={createCampaign} hasCampaign={Boolean(draft)}/>
  </div>
}
