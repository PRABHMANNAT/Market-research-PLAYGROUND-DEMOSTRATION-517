"use client"

import { useState } from "react"
import { ArrowDownToLine, ArrowRight, Check, ClipboardList, Crosshair, RotateCcw } from "lucide-react"
import { people } from "@/lib/playground/jobpitch"
import { downloadResearch } from "@/lib/playground/jobpitch-report"
import { auditDate, checkpoints, findings, pilot, specialties, study, type Specialty } from "@/lib/playground/jobpitch-research"
import { FindingDetail } from "./jobpitch-research-details"
import desk from "./jobpitch-desk.module.css"
import css from "./jobpitch-research.module.css"

type Props = {
  tester: string
  roles: Specialty[]
  planned: string[]
  reviewed: boolean
  toggleIssue: (id:string)=>void
  onEvidence: (pin:string)=>void
  onPeople: (id:string)=>void
  restart: ()=>void
}

export function BriefSheet({tester,roles,planned,reviewed,toggleIssue,onEvidence,onPeople,restart}:Props) {
  const [expanded,setExpanded] = useState(findings[0].id)
  const [priority,setPriority] = useState("All")
  const buckets = ["Before payment","Before pilot","Test in pilot"] as const
  const person = people.find(item=>item.id===tester)
  return <div className={desk.sheet}>
    <header className={css.sectionTitle}>
      <div className={css.eyebrow}><ClipboardList size={16}/> Decision & fix report <span aria-hidden="true">/</span> {auditDate}</div>
      <h2>What needs to change before launch?</h2>
      <p>Prepared for Krish Mootoosamy · JobPitch Studio</p>
    </header>
    <section className={css.marketVerdict}><div className={css.verdictKicker}>Recommendation</div><h3>Run a small pilot before charging.</h3><p>{study.recommendation}</p>
      
      <button className={css.nextButton} onClick={()=>downloadResearch("full",{auditReviewed:reviewed,testerName:person?.name,roles,planned})}><ArrowDownToLine size={16}/> Download full report</button>
    </section>

    <section className={css.analysisSection} aria-label="Prioritised fixes">
      <div className={css.resultHead}><h3>Fix plan</h3><span>{planned.length} of {findings.length} added</span></div>
      <div className={css.planTrack} aria-hidden="true">{findings.map(issue=><i key={issue.id} data-added={planned.includes(issue.id) || undefined}/>)}</div>
      <div className={css.filters} aria-label="Fix priority">{["All",...buckets].map(label=><button aria-pressed={priority===label} key={label} onClick={()=>{setPriority(label);setExpanded(findings.find(item=>label==="All" || item.priority===label)!.id)}}>{label} · {findings.filter(issue=>label==="All" || issue.priority===label).length}</button>)}</div>
      <div className={css.issueList}>
        {findings.filter(issue=>priority==="All" || issue.priority===priority).map(issue=><article className={css.issue} key={issue.id} data-blocker={issue.priority==="Before payment" || undefined}>
          <button className={css.issueTitle} aria-expanded={expanded===issue.id} onClick={()=>setExpanded(expanded===issue.id?"":issue.id)}><small>{issue.priority}{planned.includes(issue.id)?" · In plan":""}</small><strong>{issue.title}</strong></button>
          {expanded===issue.id && <div className={css.issueBody}>
            <FindingDetail finding={issue}/>
            <div className={css.pinLinks}>{issue.pins.map(id=><button key={id} onClick={()=>onEvidence(id)}><Crosshair size={13}/> {checkpoints.find(p=>p.id===id)?.label ?? id}</button>)}</div>
            <div className={css.inlineActions}>
              <button className={css.softButton} aria-pressed={planned.includes(issue.id)} onClick={()=>toggleIssue(issue.id)}>
                {planned.includes(issue.id)?<><Check size={14}/> In the fix plan</>:"Add to fix plan"}
              </button>
              <button className={css.softButton} onClick={()=>onPeople(issue.id)}>Find help <ArrowRight size={14}/></button>
            </div>
          </div>}
        </article>)}
      </div>
    </section>

    <section className={css.analysisSection}><h3>Run the five-person pilot</h3>
      <dl className={css.pilotPlan}>
        <div><dt>Recruit</dt><dd>{pilot.cohort} {person ? person.name+" is selected as the preview participant." : "Preview participant pending."}</dd></div>
        <div><dt>Session</dt><dd>{pilot.prototype}</dd></div>
        <div><dt>Success gate</dt><dd>{pilot.success}</dd></div>
        <div><dt>Price test</dt><dd>{pilot.payment}</dd></div>
      </dl>
      <p className={css.researchPending}>Human feedback pending. The public findings and the preview profiles give Krish a runbook for the first sessions.</p>
    </section>
    {roles.length>0 && <section className={css.analysisSection}><h3>Specialist briefs in the plan</h3><ul className={css.briefRoles}>{roles.map(id=><li key={id}><strong>{specialties[id].title}</strong><p>{specialties[id].brief}</p></li>)}</ul></section>}
    <button className={css.softButton} onClick={restart}><RotateCcw size={15}/> Restart demo</button>
  </div>
}
