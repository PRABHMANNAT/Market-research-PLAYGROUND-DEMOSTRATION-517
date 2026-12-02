"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, Check, FileText, Play } from "lucide-react"
import { auditDate, checkpoints, sources, study } from "@/lib/playground/jobpitch-research"
import { downloadResearch } from "@/lib/playground/jobpitch-report"
import { cameraStyle } from "./jobpitch-browser"
import desk from "./jobpitch-desk.module.css"
import review from "./jobpitch-research.module.css"
import css from "./jobpitch-pitch.module.css"

const steps = ["Opportunity", "Website", "Rehearsal", "Pilot"]
const nextLabels = ["Start walkthrough", "See the website evidence", "Try the rehearsal", "See the pilot plan"]
const clips = ["prep","six-month","billing","liability"].map(id=>checkpoints.find(point=>point.id===id)!)

function EvidenceClip() {
  const [index,setIndex] = useState(0)
  const [playing,setPlaying] = useState(()=>typeof window!=="undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  const point = clips[index]
  useEffect(()=>{
    if (!playing) return
    const timer = window.setTimeout(()=>{
      if (index===clips.length-1) setPlaying(false)
      else setIndex(index+1)
    }, 4400)
    return ()=>window.clearTimeout(timer)
  },[index,playing])

  return <div className={css.evidence}>
    <div className={css.browserBar}><span>jobpitch.studio{point.route}</span>
      <a aria-label={"Open source for "+point.label} href={"https://jobpitch.studio"+point.route} target="_blank" rel="noreferrer"><ArrowUpRight size={16}/></a></div>
    <div className={review.camera} style={cameraStyle(point)} data-alert={index>1 || undefined}>
      <img key={point.file} src={"/playground/jobpitch/review-"+point.file+".webp"} width={1200} height={point.heightPage} alt={"Public JobPitch capture of "+point.label}/>
      <div className={review.aim} aria-hidden="true"><i/><i/><i/><i/></div>
    </div>
    <div className={css.caption} aria-live="polite"><strong>{point.label}</strong><p>{point.note}</p></div>
    <div className={css.clipControls}>
      <button onClick={()=>{if(!playing&&index===clips.length-1)setIndex(0);setPlaying(!playing)}}>{playing?"Pause":"Play"}</button>
      {clips.map((clip,i)=><button key={clip.id} aria-label={clip.label} aria-pressed={i===index} onClick={()=>{setIndex(i);setPlaying(false)}}>{i+1}</button>)}
      <small>Public capture · {auditDate}</small>
    </div>
  </div>
}

function Rehearsal() {
  const [beat,setBeat] = useState(0)
  const [running,setRunning] = useState(false)
  useEffect(()=>{
    if (!running) return
    const timer=window.setTimeout(()=>{
      if (beat===1) setBeat(2)
      else setRunning(false)
    }, 3300)
    return ()=>window.clearTimeout(timer)
  },[beat,running])

  function play() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    setBeat(reduced?2:1)
    setRunning(!reduced)
  }
  return <div className={css.rehearsal} aria-label="Scripted rehearsal">
    <div className={css.rehearsalTop}><span>Practice preview</span><span>Illustrative answers</span></div>
    <div className={css.original}><small>From Mina’s application</small><p>{study.claim}</p></div>
    <div className={css.thread} aria-live="polite">
      {beat>=1 && <article><small>Follow-up drawn from the claim</small><p>{study.probe}</p></article>}
      {beat>=2 && <article data-answer><small>A more specific second attempt</small>
        <p>“I set who approved each handoff. I compared four weekly cycles before and four after using the review log. The lead checked the dates.”</p>
        <div className={css.criteria}><span><Check size={13}/> Own action</span><span><Check size={13}/> Baseline</span><span><Check size={13}/> Who checked</span></div>
      </article>}
    </div>
    <div className={css.rehearsalEnd}><button className={css.secondary} onClick={play} disabled={running}><Play size={14}/>{beat>0?"Replay rehearsal":"Play rehearsal"}</button>
      {beat===1 && <button className={css.textButton} onClick={()=>{setBeat(2);setRunning(false)}}>Show answer</button>}</div>
  </div>
}

export function JobPitchPitch({step,onStep,onWorkspace}: {step:number;onStep:(n:number)=>void;onWorkspace:()=>void}) {
  const heading=useRef<HTMLHeadingElement>(null)
  const pane=useRef<HTMLDivElement>(null)
  function go(next:number) {
    onStep(next)
    requestAnimationFrame(()=>{
      if (pane.current) pane.current.scrollTop=0
      heading.current?.focus({preventScroll:true})
    })
  }

  return <section className={`${desk.desk} ${css.pitch}`} data-jobpitch-desk="">
    <header className={css.bar}><div><strong>Sherlock</strong><span> / </span>JobPitch Studio</div><button className={css.secondary} onClick={onWorkspace}><FileText size={14}/> Back to workspace</button></header>
    {step>=0 && <nav className={css.steps} aria-label="Walkthrough">{steps.map((label,i)=><button key={label} aria-current={i===step?"step":undefined} onClick={()=>go(i)}>{label}</button>)}</nav>}
    <div className={css.scroll} ref={pane}>
      <div key={step} className={css.scene}>
        {step===-1 && <div className={css.opening}>
          <div><p className={css.context}>A product decision for JobPitch Studio</p>
          <h1 tabIndex={-1} ref={heading}>Should JobPitch offer paid interview practice?</h1>
          <p className={css.lede}>Mina has an interview in five days. Her CV says she cut a weekly risk review from five days to three. Can JobPitch help her defend that claim when the panel asks how?</p></div>
          <div className={css.caseCard}><small>One line from the application</small><blockquote>“{study.claim}”</blockquote><div className={css.caseRule}/><p>See how Playground turns that claim into a feature to test and a plan for deciding whether to charge.</p></div>
        </div>}
        {step===0 && <div className={css.split}>
          <div><p className={css.context}>The opportunity</p><h1 tabIndex={-1} ref={heading}>Start with the submitted CV.</h1>
            <p className={css.lede}>Buyers can already practise interview follow-ups. JobPitch can test whether it’s worth paying to rehearse the exact story the employer has read.</p>
            <a className={css.source} href={sources.loop.url} target="_blank" rel="noreferrer">See GetInterviewLoop’s story and drill features <ArrowUpRight size={14}/></a></div>
          <div className={css.decisionCard}>
            <div><small>JobPitch today</small><strong>Match a question to a confirmed career story.</strong></div>
            <div className={css.flowLine} aria-hidden="true"><i/></div>
            <div><small>Feature to test</small><strong>Rehearse one submitted claim and practise a follow-up.</strong></div>
          </div>
        </div>}
        {step===1 && <div className={css.split}>
          <div><p className={css.context}>Evidence from the public site</p><h1 tabIndex={-1} ref={heading}>Show a practice example before signup.</h1>
            <p className={css.lede}>JobPitch’s interview-prep page already explains story matching. Add a short rehearsal example people can try before opening an account.</p>
            <div className={css.warning}><strong>Before taking payment</strong><p>Align the published 180-day offer with Terms and Refunds. The Terms still refer to a free beta with no fees paid.</p></div></div>
          <EvidenceClip/>
        </div>}
        {step===2 && <div className={css.split}>
          <div><p className={css.context}>What the candidate gets</p><h1 tabIndex={-1} ref={heading}>Practise the follow-up.</h1>
            <p className={css.lede}>Sherlock asks Mina about the two days she saved. Play the example to see what makes her second answer easier to verify.</p></div>
          <Rehearsal/>
        </div>}
        {step===3 && <div className={css.split}>
          <div><p className={css.context}>The next decision</p><h1 tabIndex={-1} ref={heading}>Test one rehearsal with five people.</h1>
            <p className={css.lede}>Recruit risk or compliance professionals with an interview in the next ten days. Ask each to bring one redacted achievement from a real application.</p>
            <p className={css.gate}>Move to a price test after four of five find the example unaided and three improve their second answer with a verifiable detail.</p></div>
          <ol className={css.todo}>
            <li><span>01</span><div><strong>Build a short practice example</strong><p>Product designer · Take one CV claim through a follow-up.</p></div></li>
            <li><span>02</span><div><strong>Run five observed sessions</strong><p>Researcher · Track first click, source recall and the second answer.</p></div></li>
            <li><span>03</span><div><strong>Align the paid offer</strong><p>Commercial reviewer · Reconcile pricing, Terms and Refunds before charging.</p></div></li>
          </ol>
        </div>}
      </div>
    </div>
    <footer className={css.bottom}>
      {step>=0 ? <button className={css.textButton} onClick={()=>go(step-1)}><ArrowLeft size={15}/> Back</button> : <span>JobPitch walkthrough</span>}
      {step<3 ? <button className={css.primary} onClick={()=>go(step+1)}>{nextLabels[step+1]} <ArrowRight size={16}/></button> :
        <button className={css.primary} onClick={()=>downloadResearch("full")}><ArrowDownToLine size={15}/> Download pilot & fix brief</button>}
    </footer>
  </section>
}
