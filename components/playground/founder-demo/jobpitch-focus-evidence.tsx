"use client"

import { useEffect, useState } from "react"
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Check, ClipboardCheck, FileText, Flag, GitBranch, ListChecks, MessagesSquare, Monitor, MousePointer2, Pause, Play } from "lucide-react"
import { alternatives, auditDate, checkpoints, findings, sources } from "@/lib/playground/jobpitch-research"
import { downloadResearch } from "@/lib/playground/jobpitch-report"
import { cameraStyle } from "./jobpitch-browser"
import review from "./jobpitch-research.module.css"
import css from "./jobpitch-focus.module.css"

const offers = [
  {brand:"loop", edge:"Drills the weak spots in a candidate’s story.",offer:"One scored drill free",focus:"Follow-up drills",source:sources.loop},
  {brand:"buddy", edge:"Lets applicants practise aloud before paying.",offer:"Three free interviews",focus:"Spoken practice",source:sources.buddy},
  {brand:"round", edge:"Sells a single rehearsal with a written report.",offer:"US$2 one-off option",focus:"Session report",source:sources.round},
]
export function Competitors({edge}:{edge:boolean}){
  return <div className={css.competitors}>{offers.map((item,i)=><a key={item.brand} href={item.source.url} target="_blank" rel="noreferrer">
    <img width="32" height="32" src={"/playground/jobpitch/brand-"+item.brand+".webp"} alt=""/>
    <span><b>{alternatives[i+1].name}</b><small>{edge?item.edge:item.focus}</small></span><ArrowUpRight size={13}/></a>)}</div>
}

const chain = [
  {icon:FileText,title:"Submitted CV",desc:"Start with one claim the employer has already read.", source:sources.career},
  {icon:MessagesSquare,title:"Panel follow-up",desc:"Ask what the applicant changed and how they measured it.",source:sources.guide},
  {icon:ClipboardCheck,title:"Second attempt",desc:"Test whether rehearsing that exact claim makes the next answer more specific.",source:sources.prep},
]
export function MarketBoard({onScan}:{onScan:()=>void}){
  const [node,setNode]=useState(0)
  return <div className={css.paper}>
    <div className={css.kicker}><GitBranch size={14}/> Market research · {auditDate}</div>
    <h2>Where JobPitch can win.</h2><p className={css.lede}>A rehearsal built from the application the panel already has.</p>
    <section className={css.flow}><small>Proposed rehearsal</small><div className={css.nodes}>{chain.map(({icon:Icon,title},i)=><button key={title} aria-pressed={node===i} onClick={()=>setNode(i)}><i><Icon size={23}/></i><b>{title}</b></button>)}</div>
      <div className={css.caption} key={node}><span>{chain[node].desc}</span><a href={chain[node].source.url} target="_blank" rel="noreferrer">Source <ArrowUpRight size={12}/></a></div></section>
    <h3 className={css.subhead}>What candidates can buy today</h3>
    <div className={css.table}>{offers.map((item,i)=><a key={item.brand} href={item.source.url} target="_blank" rel="noreferrer"><img src={"/playground/jobpitch/brand-"+item.brand+".webp"} width={30} height={30} alt=""/><span><b>{alternatives[i+1].name}</b><small>{item.focus}</small></span><strong>{item.offer}</strong><ArrowUpRight size={13}/></a>)}</div>
    <div className={css.takeaway}><b>What to test</b><p>Would applicants book one rehearsal, or expect it inside JobPitch’s A$49 pass?</p></div>
    <div className={css.actions}><button className={css.primary} onClick={onScan}>Scan the website <ArrowRight size={15}/></button><button onClick={()=>downloadResearch("market")}><ArrowDownToLine size={14}/> Full report</button></div>
  </div>
}

const pins=["liability","six-month","signup","home-feature","signup","processing"]
const shortTitles=["Paid passes vs free-beta terms","Six-month pass missing from policies","Chosen pass lost at signup","Practice buried on the homepage","Form labels disappear","CV disclosure needs a user test"]
export function WebsiteBoard({visible,onPeople}:{visible:boolean;onPeople:()=>void}){
  const [cursor,setCursor]=useState(0)
  const [playing,setPlaying]=useState(true)
  const [seen,setSeen]=useState(1)
  useEffect(()=>{
    if(!playing || !visible) return
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setPlaying(false);setSeen(findings.length);return}
    const timer=window.setTimeout(()=>{
      if(cursor<findings.length-1){setCursor(cursor+1);setSeen(Math.max(seen,cursor+2))}
      else setPlaying(false)
    },1750)
    return ()=>window.clearTimeout(timer)
  },[playing,cursor,seen,visible])
  const issue=findings[cursor]
  const point=checkpoints.find(item=>item.id===pins[cursor])!
  function inspect(i:number){setCursor(i);setPlaying(false)}
  return <div className={css.paper}><div className={css.kicker}><Monitor size={14}/> Website scan · Captured {auditDate}</div>
    <h2>Where the journey breaks.</h2><p className={css.lede}>Two payment blockers, three usability fixes and one question for testers.</p>
    <section className={css.browser}>
      <header><span>jobpitch.studio{point.route.split("?")[0]}</span><button aria-label={playing?"Pause scan":"Play scan"} onClick={()=>{if(!playing && cursor===findings.length-1)setCursor(0);setPlaying(!playing)}}>{playing?<Pause size={14}/>:<Play size={14}/>}</button><a href={"https://jobpitch.studio"+point.route} target="_blank" rel="noreferrer" aria-label="Open source page"><ArrowUpRight size={14}/></a></header>
      <div className={review.camera} style={cameraStyle(point)} data-moving={playing && visible || undefined} data-alert={cursor<2||undefined}>
        <img src={"/playground/jobpitch/review-"+point.file+".webp"} width={1200} height={point.heightPage} alt={"Recorded JobPitch page: "+point.label}/>
        <div className={review.aim} aria-hidden="true"><i/><i/><i/><i/></div><div className={review.reviewCursor} aria-hidden="true"><MousePointer2 size={18}/><span>Sherlock</span></div>
      </div>
      <div className={css.flag} key={issue.id}><Flag size={15}/><span><small>{issue.priority}</small><b>{shortTitles[cursor]}</b></span></div>
    </section>
    <h3 className={css.subhead}><ListChecks size={16}/> Findings <small>{seen} / {findings.length}</small></h3>
    <div className={css.issues}>{findings.slice(0,seen).map((item,i)=><details key={item.id} onToggle={e=>{if(e.currentTarget.open)inspect(i)}}><summary><i data-critical={i<2}/>{shortTitles[i]}<ArrowRight size={13}/></summary><p>{item.fix}</p></details>)}</div>
    <div className={css.actions}><button className={css.primary} onClick={onPeople}>Find pilot testers <ArrowRight size={15}/></button>
    {seen<6 && <button onClick={()=>{setSeen(6);setPlaying(false)}}>Show findings <Check size={14}/></button>}</div>
  </div>
}
