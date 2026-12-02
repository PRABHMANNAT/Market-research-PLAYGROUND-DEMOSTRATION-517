"use client"

import { useEffect, useState } from "react"
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Check, ClipboardCheck, FileText, Flag, GitBranch, ListChecks, MessagesSquare, Monitor, MousePointer2, Pause, Play } from "lucide-react"
import { alternatives, auditDate, sources } from "@/lib/playground/jobpitch-research"
import { downloadResearch } from "@/lib/playground/jobpitch-report"
import { audiences, type Audience } from "./jobpitch-audiences"
import { scanFindings, specialties } from "./jobpitch-scan-findings"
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
    <div className={css.actions}><button className={css.primary} onClick={onScan}>Review my website <ArrowRight size={15}/></button><button onClick={()=>downloadResearch("market")}><ArrowDownToLine size={14}/> Full report</button></div>
  </div>
}

export function WebsiteBoard({visible,onPeople,onInspect,onRecruit}:{onRecruit:(audience:Audience)=>void;visible:boolean;onPeople:(id:string)=>void;onInspect:(id:string)=>void}){
  const [started,setStarted]=useState(false)
  const [cursor,setCursor]=useState(0)
  const [playing,setPlaying]=useState(false)
  const [seen,setSeen]=useState(1)
  useEffect(()=>{
    if(!playing || !visible) return
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setPlaying(false);setSeen(scanFindings.length);return}
    const timer=window.setTimeout(()=>{
      if(cursor<scanFindings.length-1){setCursor(cursor+1);setSeen(Math.max(seen,cursor+2))}
      else setPlaying(false)
    },1750)
    return ()=>window.clearTimeout(timer)
  },[playing,cursor,seen,visible])
  const {item:issue,point,specialty}=scanFindings[cursor]
  useEffect(()=>{if(visible)onInspect(issue.id)},[visible,issue.id,onInspect])
  function inspect(i:number){setCursor(i);setPlaying(false)}
  return <div className={css.paper}><div className={css.kicker}><Monitor size={14}/> Website scan · Captured {auditDate}</div>
    <h2>{started?"Website findings":"Review JobPitch’s website."}</h2>
    <p className={css.lede}>{started?"Select a finding to inspect the source and find someone to help.":"Check the public journey from sharing a CV to choosing a paid pass."}</p>
    {!started ? <div className={css.scanSetup}><Monitor size={24}/><div><strong>jobpitch.studio</strong><small>Privacy, pricing, terms and signup</small></div>
      <button className={css.primary} onClick={()=>{setStarted(true);setPlaying(true)}}>Scan my website <ArrowRight size={15}/></button></div> : <>
    <section className={css.browser}>
      <header><span>jobpitch.studio{point.route.split("?")[0]}</span><button aria-label={playing?"Pause scan":"Play scan"} onClick={()=>{if(!playing && cursor===scanFindings.length-1)setCursor(0);setPlaying(!playing)}}>{playing?<Pause size={14}/>:<Play size={14}/>}</button><a href={"https://jobpitch.studio"+point.route} target="_blank" rel="noreferrer" aria-label="Open source page"><ArrowUpRight size={14}/></a></header>
      <div className={review.camera} style={cameraStyle(point)} data-moving={playing && visible || undefined} data-alert={issue.priority==="Before payment"||undefined}>
        <img src={"/playground/jobpitch/review-"+point.file+".webp"} width={1200} height={point.heightPage} alt={"Recorded JobPitch page: "+point.label}/>
        <div className={review.aim} aria-hidden="true"><i/><i/><i/><i/></div><div className={review.reviewCursor} aria-hidden="true"><MousePointer2 size={18}/><span>Sherlock</span></div>
      </div>
      <div className={css.flag} key={issue.id}><Flag size={15}/><span><small>{issue.id==="coach-sharing"?"Privacy review":issue.priority}</small><b>{issue.title}</b></span></div>
    </section>
    {seen===scanFindings.length && <section className={css.recruitBox}><h3>Who would you like to speak with?</h3>
      <div className={css.actions}>{(Object.keys(audiences) as Audience[]).map(key=><button key={key} onClick={()=>onRecruit(key)}>{audiences[key].label} <ArrowRight size={14}/></button>)}</div>
    </section>}
    <h3 className={css.subhead}><ListChecks size={16}/> Findings <small>{seen} / {scanFindings.length}</small></h3>
    <div className={css.issues}>{scanFindings.slice(0,seen).map(({item,specialty},i)=><details key={item.id} onToggle={e=>{if(e.currentTarget.open)inspect(i)}}>
      <summary><i data-critical={item.priority==="Before payment"}/>{item.title}<ArrowRight size={13}/></summary>
      <p>{item.observation}</p><p><strong>Suggested fix.</strong> {item.fix}</p>
      <div className={css.findingLinks}>{item.sources.map(id=><a key={id} href={sources[id].url} target="_blank" rel="noreferrer">{sources[id].title} <ArrowUpRight size={12}/></a>)}</div>
      <div className={css.actions}><button onClick={()=>onPeople(item.id)}>Find {specialties[specialty]} <ArrowRight size={14}/></button></div>
    </details>)}</div>
    <div className={css.actions}><button className={css.primary} onClick={()=>onPeople(issue.id)}>Get help with this finding <ArrowRight size={15}/></button>
    {seen<scanFindings.length && <button onClick={()=>{setSeen(scanFindings.length);setPlaying(false)}}>Show all findings <Check size={14}/></button>}</div>
    <p className={css.handoff}>Search for {specialties[specialty]} in Sydney.</p>
    </>}
  </div>
}
