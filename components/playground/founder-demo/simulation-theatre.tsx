"use client"

import { useEffect, useState } from "react"
import { ArrowRight, Check, FastForward, Flag, Focus, MessageSquareText, Pause, Play, Radio, RotateCcw, SlidersHorizontal } from "lucide-react"
import { benchTests, personas } from "@/lib/playground/founder-demo-fixtures"
import { describeBrief, type DemoProduct, type SimulationBrief, type SimulationRun } from "@/lib/playground/founder-demo"
import { SimulationBoard, participantFor } from "./simulation-board"
import css from "./simulation-theatre.module.css"

type Props = {
  brief: SimulationBrief
  product: DemoProduct
  run?: SimulationRun
  autoPlay: boolean
  participant?: {name:string;avatar:string}
  sceneNotes?: {title:string;assumption:string;observation:string;finding:string;nextTest:string}
  campaignLabel?: string
  hasCampaign: boolean
  onCampaign: () => void
}

export function SimulationTheatre({ brief, product, run, autoPlay, hasCampaign, campaignLabel, sceneNotes, participant, onCampaign }: Props) {
  const [step, setStep] = useState(run && !autoPlay ? 2 : 0)
  const [playing, setPlaying] = useState(autoPlay)
  const [finished, setFinished] = useState(Boolean(run && !autoPlay))
  const bench = brief.mode === "preproduction"
  const result = sceneNotes ?? describeBrief(brief)
  const steps = bench ? ["Inject signal", "Trace response", "Review finding"] : ["Set the scene", "Hear reaction", "Review finding"]
  const value = !run ? (brief.mode === "preproduction" ? benchTests[brief.check].brief : personas[brief.persona].priority) :
    [sceneNotes?.assumption ?? run.assumption, result.observation, result.finding][step]
  const label = !run ? (bench ? "What this bench checks" : "Participant priority") : [
    bench ? "Expected behaviour" : "Assumption",
    brief.mode === "preproduction" ? benchTests[brief.check].signal : (participant ?? participantFor(brief.persona)).name + " · simulated reaction",
    "Finding",
  ][step]

  useEffect(() => {
    if (!playing) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    function finish() { setStep(2); setFinished(true); setPlaying(false) }
    if (reduced.matches) { finish(); return }
    const changed = (event: MediaQueryListEvent) => { if (event.matches) finish() }
    reduced.addEventListener("change", changed)
    const timer = window.setTimeout(() => {
      if (step === 2) finish()
      else setStep(step + 1)
    }, step === 1 ? 2300 : 1450)
    return () => { window.clearTimeout(timer); reduced.removeEventListener("change", changed) }
  }, [playing, step])

  function playback() {
    if (finished) { setStep(0); setFinished(false); setPlaying(true) }
    else setPlaying(!playing)
  }
  return <section className={css.theatre} id="sherlock-stage" aria-label="Simulation theatre">
    <div className={css.artboard} data-bench={bench || undefined}>
      <div className={css.slate}><span><Focus size={15}/> Sherlock theatre</span>
        <span className={css.status} data-playing={playing || undefined}><i/>{!run ? "Standby" : finished ? "Complete" : playing ? "Playing" : "Paused"}</span>
      </div>
      <div className={css.stageTitle}><h2>{bench ? "Prototype bench" : "Observation room"}</h2><p>{product.name} <span>/</span> {result.title}</p></div>
      <SimulationBoard participant={participant} brief={brief} isKit={product.id === "home-monitoring-kit"} step={run ? step : -1} playing={playing}/>
      <div className={css.transport}>
        <ol aria-label="Scene sequence">{steps.map((name,i) => <li key={name} data-active={run && i === step || undefined}>
          <button type="button" aria-current={run && i === step ? "step" : undefined} disabled={!finished} onClick={() => setStep(i)}>
            <b>{run && (i < step || finished) ? <Check size={12}/> : "0" + (i + 1)}</b>{name}</button>
        </li>)}</ol>
        {run && <div className={css.controls}><button type="button" aria-label={finished ? "Replay scene" : playing ? "Pause scene" : "Resume scene"} onClick={playback}>
          {finished ? <RotateCcw size={16}/> : playing ? <Pause size={16}/> : <Play size={16}/>}</button>
          {!finished && <button type="button" aria-label="Skip to finding" onClick={() => { setPlaying(false); setFinished(true); setStep(2) }}><FastForward size={16}/></button>}</div>}
      </div>
    </div>
    {!run && <div className={css.mobileLaunch}>
      <button type="submit" form="simulation-brief"><Play size={14} fill="currentColor"/> Play scene</button>
      <a href="#brief-title">Edit brief <ArrowRight size={13}/></a>
    </div>}
    <div className={css.readout} aria-live="polite" aria-atomic="true">
      <div className={css.readIcon}>{!run ? <Radio/> : step === 0 ? <SlidersHorizontal/> : step === 1 ? <MessageSquareText/> : <Flag/>}</div>
      <div><h3>{label}</h3><p>{run && step === 1 && !bench ? "“" + value + "”" : value}</p></div>
    </div>
    {finished && step === 2 && <div className={css.next}>
      <div><strong>Test with people</strong><p>{result.nextTest}</p></div>
      <button type="button" onClick={onCampaign}>{campaignLabel ?? (hasCampaign ? "Open linked campaign" : "Create campaign draft")}<ArrowRight size={15}/></button>
    </div>}
  </section>
}
