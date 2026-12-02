"use client"

import { useCallback, useEffect, useState } from "react"
import { ArrowRight, Check, ClipboardCheck, FileSearch, Search, UserRound, Wrench } from "lucide-react"
import { people } from "@/lib/playground/jobpitch"
import { findings, pilot, specialties, type Specialty } from "@/lib/playground/jobpitch-research"
import { PersonAvatar } from "../person-avatar"
import { ScanPress } from "./scan-press"
import { useReplayClock } from "./use-replay-clock"
import desk from "./jobpitch-desk.module.css"
import css from "./jobpitch-research.module.css"

const matches = [
  { person: people[0], tag: "Direct fit", scenario: "Operations lead moving into AI governance. Panel in five days. Brings a redacted risk review claim.", task: "Can she trace a follow-up to the claim? Can she explain her own contribution and the baseline?" },
  { person: people[1], tag: "Onboarding contrast", scenario: "Returning analyst with a risk reporting interview in eight days. Has a tailored application and a reconciliation story.", task: "Find the sample, then explain what signup would ask for and whether he needs to upload his CV." },
  { person: people[2], tag: "Confidentiality contrast", scenario: "Consultant preparing for a client panel. Her story involves confidential client details.", task: "Test how much she can practise from a redacted claim and where she looks for the data-use explanation." },
]
const checks = [
  "Screen for an interview within ten days.",
  "Look for a tailored CV and one shareable achievement.",
  "Map each participant to a specific website finding.",
]
type Props = {
  tester: string
  roles: Specialty[]
  choose: (id: string)=>void
  toggleRole: (id: Specialty)=>void
  active: boolean
  onReport: ()=>void
  focus: {id:string; request:number} | null
}

export function TesterSheet({tester,roles,choose,toggleRole,active,onReport,focus}:Props) {
  const finding = findings.find(item=>item.id===focus?.id)
  const [mode,setMode] = useState<"participants" | "specialists">("participants")
  const [phase,setPhase] = useState(0)
  const [complete,setComplete] = useState(Boolean(tester))
  const [started,setStarted] = useState(false)
  const [take,setTake] = useState(0)
  function scan() {
    setPhase(0)
    setTake(value=>value+1)
    setStarted(true)
    setComplete(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  }
  const advance = useCallback(()=>{
    if (phase<checks.length-1) setPhase(phase+1)
    else setComplete(true)
  },[phase])
  const meter = useReplayClock(take+":"+phase,1.65,started && active && !complete && mode==="participants",1,advance)

  useEffect(()=>{
    if (!finding) return
    setMode(finding.id==="rehearsal-entry" || finding.id==="cv-context" ? "participants" : "specialists")
  },[finding,focus])


  return <div className={desk.sheet}>
    <header className={css.sectionTitle}>
      <div className={css.eyebrow}><UserRound size={15}/> Pilot & fix team</div>
      <h2>Build the Sydney pilot team.</h2>
      <p>Shortlist applicants for the rehearsal or brief a specialist on a website finding.</p>
    </header>

    {finding && <div className={css.attachedFinding}><FileSearch size={18}/><div><small>From website review</small><strong>{finding.title}</strong></div></div>}

    <div className={css.filters} aria-label="People plan">
      <button aria-pressed={mode==="participants"} onClick={()=>setMode("participants")}><UserRound size={15}/> Pilot participants</button>
      <button aria-pressed={mode==="specialists"} onClick={()=>setMode("specialists")}><Wrench size={15}/> Fix specialists</button>
    </div>
    {mode==="participants" ? <>
      {!complete ? <section className={css.matchConsole} aria-label="Preview matching replay">
        <div className={css.matchMachine}><ScanPress state={started && active?"running":"idle"}/></div>
        <div className={css.matchSteps}><small>Sherlock · Sydney</small><h3>{started?"Screening profiles":"Ready to search"}</h3>
          <ol>{checks.map((check,i)=><li key={check} data-active={i===phase || undefined}>{i<phase?<Check size={13}/>:<Search size={13}/>} {check}</li>)}</ol>
          {started ? <button className={css.softButton} onClick={()=>setComplete(true)}>Skip to matches <ArrowRight size={14}/></button> : <button className={css.nextButton} onClick={scan}><Search size={15}/> Run Sydney search</button>}</div>
        <div className={css.replayMeter} ref={meter} aria-hidden="true"><i/></div>
      </section> : <div className={css.profileList} aria-label="Preview tester matches">
        <div className={css.resultHead}><strong>Sydney shortlist</strong><button className={css.softButton} onClick={scan}>Run again</button></div>
        {matches.map(({person,tag,scenario,task})=><article className={css.matchCard} key={person.id}>
          <PersonAvatar avatar={person.avatar} size={44}/>
          <div><small>Sydney · Demo profile · {tag}</small><h3>{person.name}</h3><p>{scenario}</p><p><strong>Session task.</strong> {task}</p>
            <button className={css.softButton} aria-pressed={tester===person.id} aria-label={tester===person.id ? person.name+" selected" : "Use "+person.name+" as tester"} onClick={()=>choose(person.id)}>
              {tester===person.id?<><Check size={14}/> In the pilot plan</>:<>Use this tester <ArrowRight size={14}/></>}
            </button></div>
        </article>)}
      </div>}
      <div className={css.matchScreen}><strong>Recruiting screen</strong><p>{pilot.screen}</p></div>
    </> : <div className={css.profileList} aria-label="Specialist briefs">
      {(Object.keys(specialties) as Specialty[]).map(id=>{
        const specialty = specialties[id]
        return <article className={css.matchCard} key={id} data-recommended={finding?.owner===id || undefined}>
          <span className={css.roleIcon}><ClipboardCheck size={22}/></span><div><small>{finding?.owner===id?"Suggested for this issue":"Specialist brief"}</small>
            <h3>{specialty.title}</h3><p>{specialty.fit}</p><details className={css.specialistDetails}><summary>View brief &amp; related findings</summary><p>{specialty.brief}</p>
            <ul className={css.roleIssues}>{findings.filter(issue=>issue.owner===id).map(issue=><li key={issue.id}>{issue.title}</li>)}</ul></details>
            <button className={css.softButton} aria-pressed={roles.includes(id)} onClick={()=>toggleRole(id)}>{roles.includes(id)?<><Check size={14}/> Brief in the plan</>:"Add specialist brief"}</button>
          </div>
        </article>
      })}
    </div>}
    <div className={css.inlineActions}><button className={css.nextButton} onClick={onReport}>Open decision & fix report <ArrowRight size={16}/></button></div>
  </div>
}
