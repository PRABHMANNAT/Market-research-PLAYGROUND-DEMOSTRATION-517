"use client"

import { useState } from "react"
import { people } from "@/lib/playground/jobpitch"
import type { DemoProduct, SimulationRun } from "@/lib/playground/founder-demo"
import { SimulationTheatre } from "./simulation-theatre"
import css from "./jobpitch-research.module.css"

const cases = [
  {person:people[1], label:"Returning analyst", title:"Defend a career-break example", question:"Can Theo improve his answer without inventing a saving?", finding:"The checklist and its six users can be traced to his record. A dollar saving cannot.", nextTest:"Give a returning analyst the same draft. Watch whether they remove the unsupported saving before practising.", measure:"Record whether the applicant spots the unsupported number without help."},
  {person:people[2], label:"Consultant", title:"Rehearse a confidential project", question:"Will Ada rehearse if she can leave out her client’s name?", finding:"The three-team rollout gives the panel a concrete example. The client's identity adds no evidence of Ada’s contribution.", nextTest:"Invite a consultant to prepare an example using a redacted client name. Observe where they look for privacy guidance.", measure:"Check whether the participant can complete the example while keeping client details private."},
  {person:people[0], label:"Operations lead", title:"Explain a faster handoff", question:"Can Mina explain what changed in her weekly review?", finding:"Five days to three is a specific claim. Her first answer still needs a baseline and the name of the record that supports it.", nextTest:"Ask for one change she owned and a verifiable detail about the comparison period.", measure:"Compare the two answers for ownership and a source the applicant could show a panel."},
]

export function JobPitchObservation({product,run,tester,onMeet}:{product:DemoProduct;run:SimulationRun;tester:string;onMeet:()=>void}) {
  const [index,setIndex] = useState(Math.max(0,cases.findIndex(item=>item.person.id===tester)))
  const scene = cases[index]
  const notes = {title:scene.title+" · Simulated",assumption:scene.question,observation:scene.person.response,finding:scene.finding,nextTest:scene.nextTest}
  return <>
    <div className={css.filters} aria-label="Rehearsal scenario">{cases.map((item,i)=><button key={item.label} aria-pressed={i===index} onClick={()=>setIndex(i)}>{item.label}</button>)}</div>
    <SimulationTheatre key={scene.person.id} participant={scene.person} product={product} brief={run} run={run} autoPlay hasCampaign campaignLabel="Open interview guide" onCampaign={onMeet} sceneNotes={notes}/>
    <section key={index} className={css.sceneReport}><small>Scripted session report</small><h3>{scene.title}</h3>
      <dl><div><dt>Source fact</dt><dd>{scene.person.fact}</dd></div><div><dt>What to verify</dt><dd>{scene.person.gap}</dd></div>
      <div><dt>Observation</dt><dd>{scene.finding}</dd></div><div><dt>Human test</dt><dd>{scene.measure}</dd></div></dl>
    </section>
  </>
}
