"use client"

import { useState } from "react"
import studio from "./jobpitch-research.module.css"
import { ArrowUpRight, Focus, Video, MicOff, MonitorPlay } from "lucide-react"
import { people } from "@/lib/playground/jobpitch"
import { guide, variants } from "@/lib/playground/jobpitch-conversation"
import { study } from "@/lib/playground/jobpitch-research"
import { PersonAvatar } from "../person-avatar"
import css from "./jobpitch-desk.module.css"

export function CreativeSheet({variant,select}:{variant:number;select:(n:number)=>void}){
  const [choice,setChoice] = useState(variant<0?0:variant)
  return <div className={css.sheet}><div className={css.sheetIntro}><small>Message test</small><h2>Which promise earns the first click?</h2><p>Show a participant one opening. Ask what they expect the practice session to do.</p></div>
    <div className={studio.filters} aria-label="Headline preview">{["A · Your application","B · The panel"].map((label,i)=><button key={label} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{label}</button>)}</div>
    <article key={choice} className={studio.messageProof} data-edition={choice}>
      <div className={studio.proofBrand}><img width="24" height="24" src="/playground/jobpitch/brand-jobpitch.webp" alt=""/> JobPitch Studio</div>
      <h3>{variants[choice]}</h3><p>Take one claim from the application you sent. Practise the question the panel will ask next.</p>
      <button className={studio.nextButton} onClick={()=>select(choice)}><MonitorPlay size={16}/> Preview a practice session</button>
      {variant===choice && <div className={studio.questionNote}><small>Practice question</small><p>{study.probe}</p></div>}
    </article>
    <div className={css.note}><Focus size={18}/><p>Alternate which headline people see first. Record each first click, then ask them to explain what the practice session uses.</p></div></div>
}

export function MeetSheet({tester,step,setStep}:{tester:string;step:number;setStep:(n:number)=>void}){
  const person=people.find(p=>p.id===tester)
  return <div className={css.sheet}><div className={css.sheetIntro}><small>Playground Meet · Local preview</small><h2>15-minute pilot interview</h2><p>15 minutes with {person?.name ?? "a prospective tester"} · Hosted by Krish Mootoosamy</p></div>
    <a className={studio.meetCapture} href="https://playground-meet.vercel.app/" target="_blank" rel="noreferrer">
      <img src="/playground/jobpitch/meet-home.webp" width={1200} height={760} alt="Playground Meet landing page with options to start, schedule or join a meeting"/>
      <span>playground-meet.vercel.app <ArrowUpRight size={16}/></span></a>
    <div className={css.meetStage}><div><strong>KM</strong><span>Krish · Host</span></div><div>{person?<PersonAvatar avatar={person.avatar} size={48}/>:<strong>?</strong>}<span>{person?.name ?? "Tester seat"} · Preview</span></div><MicOff size={15} aria-label="Microphones off"/></div>
    <div className={css.reviewActions}><span>{step<0?"Pre-join preview":step===4?"Rehearsal complete":"Rehearsing · "+guide[step][0]}</span><button className={css.inkButton} onClick={()=>setStep(step===4?0:step+1)}><Video size={15}/>{step<0?"Rehearse session":step===4?"Replay guide":step===3?"Finish rehearsal":"Next question"}</button></div>
    <div className={css.guide}>{guide.map(([time,title,question],i)=><article key={time} data-current={i===step||undefined}><small>{time}</small><div><h3>{title}</h3><p>{question}</p></div></article>)}</div>
    </div>
}
