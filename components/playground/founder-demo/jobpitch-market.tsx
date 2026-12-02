"use client"

import { useCallback, useEffect, useState } from "react"
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Check, FileCheck2, GitMerge, UsersRound, Pause, Play, RotateCcw, ScanLine } from "lucide-react"
import { alternatives, auditDate, conclusions, marketPhases, pilot, sources } from "@/lib/playground/jobpitch-research"
import { downloadResearch } from "@/lib/playground/jobpitch-report"
import { SourceLinks } from "./jobpitch-research-details"
import { useReplayClock } from "./use-replay-clock"
import desk from "./jobpitch-desk.module.css"
import css from "./jobpitch-research.module.css"

const routes = [
  { name: "Career record", path: "M86 48 H173 Q192 48 201 66 L227 110 Q236 127 260 127 H295", x: 86, y: 48 },
  { name: "Market offers", path: "M86 127 H295", x: 86, y: 127 },
  { name: "Buying context", path: "M86 206 H173 Q192 206 201 189 L227 144 Q236 127 260 127 H295", x: 86, y: 206 },
]
function ResearchMap({phase, playing}: {phase: number; playing: boolean}) {
  return <svg viewBox="0 0 550 252" className={css.researchMap} aria-hidden="true">
    <path className={css.mapGrid} d="M0 48h548M0 88h548M0 127h548M0 167h548M0 206h548M85 0v252M170 0v252M255 0v252M340 0v252M425 0v252M510 0v252"/>
    {routes.map((route,i) => <g key={route.name} data-at={phase===i || undefined} data-checked={phase>i || undefined} data-playing={playing || undefined}>
      <path d={route.path} className={css.mapWire}/>
      <path d={route.path} pathLength="100" className={css.mapPulse}/>
      <rect x={route.x-62} y={route.y-19} width="124" height="38" rx="7" className={css.mapPlate}/>
      <text x={route.x} y={route.y+4} textAnchor="middle">{route.name}</text>
      <circle cx={route.x+62} cy={route.y} r="3" className={css.mapLamp}/>
    </g>)}
    <path d="M295 127 H 474" className={css.mapWire}/>
    <path d="M316 68 L380 127 316 186 252 127 Z" className={css.mapOutline}/>
    <path d="M316 86 L361 127 316 168 271 127 Z" className={css.mapCore} data-ready={phase===3 || undefined}/>
    <path d="M316 110v34m-17-17h34" className={css.mapCross}/>
    <rect x="404" y="109" width="122" height="36" rx="7" className={css.mapPlate} />
    <text x="465" y="131" textAnchor="middle">Decision brief</text>
    {phase===3 && <path className={css.mapOutput} d="M362 127h42"/>}
  </svg>
}

export function MarketSheet({complete, active, onComplete, onReview}:{
  complete: boolean; active: boolean; onComplete:()=>void; onReview:()=>void
}) {
  const [take,setTake] = useState(0)
  const [phase,setPhase] = useState(0)
  const [playing,setPlaying] = useState(!complete)
  const [selected,setSelected] = useState(0)
  const [insight,setInsight] = useState(0)
  const [replaying,setReplaying] = useState(false)
  const scan = !complete || replaying
  const current = marketPhases[phase]
  const advance = useCallback(() => {
    if (phase < marketPhases.length-1) {
      setPhase(phase+1)
      return
    }
    setPlaying(false)
    setReplaying(false)
    onComplete()
  },[onComplete,phase])
  const meter = useReplayClock(take+":"+phase,current.seconds,playing && active,1,advance)

  useEffect(() => {
    if (!active || complete || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setPlaying(false)
    onComplete()
  },[active,complete,onComplete])

  function reveal() {
    setPlaying(false)
    setReplaying(false)
    onComplete()
  }
  function replay() {
    setPhase(0)
    setTake(n=>n+1)
    setReplaying(true)
    setPlaying(true)
  }

  const entry = alternatives[selected]
  return <div className={desk.sheet}>
    <header className={css.sectionTitle}>
      <div className={css.eyebrow}><GitMerge size={15}/> Market research <span aria-hidden="true">/</span> {auditDate}</div>
      <h2>Is interview practice worth charging for?</h2>
      <p>Compare the options an applicant already has before pricing a single rehearsal.</p>
    </header>

    {scan ? <section className={css.researchConsole} aria-label="Market research replay">
      <div className={css.consoleTop}><div><ScanLine size={17}/> Public-source research replay</div><button className={css.consoleSkip} onClick={reveal}>Read report <ArrowRight size={14}/></button></div>
      <ResearchMap phase={phase} playing={playing && active}/>
      <ol className={css.researchPhases}>{marketPhases.map((item,i)=><li key={item.title} data-state={i===phase?"active":i<phase?"done":"pending"}>
        <span>{i<phase?<Check size={14}/>:String(i+1).padStart(2,"0")}</span><div><strong>{item.title}</strong>{i===phase && <p>{item.detail}</p>}</div>
        {i<=phase && <a href={sources[item.source].url} target="_blank" rel="noreferrer" aria-label={sources[item.source].title}><ArrowUpRight size={14}/></a>}</li>)}</ol>
      <div className={css.replayMeter} ref={meter} aria-hidden="true"><i/></div>
      <div className={css.consoleFoot}><span role="status">{current.title}</span><button onClick={()=>setPlaying(value=>!value)} aria-label={playing?"Pause research replay":"Resume research replay"}>{playing?<Pause size={15}/>:<Play size={15}/>}</button></div>
    </section> : <div className={css.reveal}>
      <section className={css.cover}>
        <div className={css.coverPaper} aria-hidden="true"><div className={css.miniWindow}><span>jobpitch.studio</span><img src="/playground/jobpitch/review-prep.webp" alt=""/></div></div>
        <div className={css.coverCopy}>
        <div className={css.verdictKicker}><FileCheck2 size={16}/> Research report</div>
        <h3>Start with the application the panel will read.</h3><p>Test one paid rehearsal with five interview-bound applicants. Each brings a claim they expect to defend.</p>
        <div className={css.verdictActions}>
          <button className={css.nextButton} onClick={onReview}>Run website review <ArrowRight size={16}/></button>
          <button className={css.darkSecondary} onClick={()=>downloadResearch("market")}><ArrowDownToLine size={15}/> Download report</button>
        </div></div>
      </section>
      <section className={css.analysisSection}>
        <h3>Explore the evidence</h3>
        <div className={css.filters} aria-label="Research question">{["Competition","First buyers","Pricing"].map((label,i)=>
          <button key={label} aria-pressed={insight===i} onClick={()=>setInsight(i)}>{label}</button>)}</div>
        <article key={insight} className={css.evidenceCard}>
          <figure><img src={"/playground/jobpitch/review-"+["prep","risk","pricing"][insight]+".webp"} alt={["JobPitch interview preparation page","JobPitch risk management landing page","JobPitch public pricing page"][insight]}/><figcaption>JobPitch Studio · Public page capture</figcaption></figure>
          <div><h4>{conclusions[insight].title}</h4><p>{conclusions[insight].evidence}</p><h5>What to test</h5><p>{conclusions[insight].implication}</p><SourceLinks ids={conclusions[insight].sources}/></div>
        </article>
      </section>
      <section className={css.analysisSection}>
        <h3>Compare the alternatives</h3><p>Compare the work that starts a session, what the visitor gets back and how they would buy it.</p>
        <div className={css.competitorSelect} aria-label="Compare alternatives">
          {alternatives.map((item,i)=><button key={item.name} aria-pressed={selected===i} onClick={()=>setSelected(i)}><span aria-hidden="true">{i===5 ? <UsersRound size={19}/> : <img width={28} height={28} src={"/playground/jobpitch/brand-"+["jobpitch","loop","buddy","round","ps"][i]+".webp"} alt=""/>}</span><div><strong>{item.name}</strong><small>{item.lane}</small></div></button>)}
        </div>
        <article className={css.competitorDetail} key={entry.name} aria-label={entry.name}>
          <div className={css.detailHeadline}><h4>{entry.name}</h4><span>{entry.lane}</span></div>
          <dl><div><dt>Starting point</dt><dd>{entry.start}</dd></div><div><dt>Practice</dt><dd>{entry.practice}</dd></div><div><dt>Offer</dt><dd>{entry.offer}</dd></div></dl>
          <p><strong>Implication for JobPitch.</strong> {entry.implication}</p>
          <SourceLinks ids={entry.sources}/>
        </article>
      </section>
      <section className={css.analysisSection}><h3>First cohort</h3><p>{pilot.screen}</p><p>{pilot.cohort} {pilot.prototype}</p></section>
      <div className={css.inlineActions}>
        <button className={css.softButton} onClick={replay}><RotateCcw size={14}/> Replay research</button>
      </div>
    </div>}
  </div>
}
