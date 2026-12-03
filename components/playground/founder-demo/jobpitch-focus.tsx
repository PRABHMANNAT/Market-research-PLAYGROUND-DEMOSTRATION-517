"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowRight, ArrowUp, ChartNoAxesColumn, ChevronRight, Compass, MessageSquare, PanelsTopLeft, RotateCcw, Telescope } from "lucide-react"
import { Competitors, MarketBoard, WebsiteBoard } from "./jobpitch-focus-evidence"
import { audiences, audienceFor, type Audience } from "./jobpitch-audiences"
import { scanFinding, specialties } from "./jobpitch-scan-findings"
import desk from "./jobpitch-desk.module.css"
import css from "./jobpitch-focus.module.css"

const Shortlist = dynamic(()=>import("./jobpitch-shortlist").then(m=>m.Shortlist))
const steps = ["Competitors","Market","Website","People"] as const
type Step = typeof steps[number]
type Turn = {text:string;step:Step|null;edge:boolean;findingId?:string}
const questions=["Who competes with JobPitch?","Where do competitors have an edge?"]
const prompts:Record<Step,string>={Competitors:questions[0],Market:"Run market research",Website:"Review my website",People:"Find pilot testers"}
const responses:Record<Step,string>={Competitors:"Three alternatives applicants can try today.",Market:"Compare the existing offers and explore JobPitch’s proposed rehearsal.",Website:"Start the scan to inspect JobPitch’s public privacy, pricing and signup pages.",People:"Screen the Sydney cohort, then choose who to call."}
function intent(text:string):Step|null{
  if(/pilot users?|industry|professionals?|canva|mastercard|deloitte|deepak|testers?|people|participants?|recruit|find.*(?:person|help|fix|specialist|reviewer|designer|engineer)|shortlist|request.*call/i.test(text))return "People"
  if(/website|scan|audit|critical|issues?/i.test(text))return "Website"
  if(/validate|assumption|market research|report|research|market analys/i.test(text))return "Market"
  if(/compet|edge|advantage|alternative|benefit/i.test(text))return "Competitors"
  return null
}
export function JobPitchFocus({optic,onFull,hidden,initialQuestion,onHome}:{initialQuestion?:string;onHome:()=>void;optic:ReactNode;onFull:()=>void;hidden:boolean}){
  const [turns,setTurns]=useState<Turn[]>([])
  const [panel,setPanel]=useState<Step>("Competitors")
  const [mobile,setMobile]=useState<"chat"|"work">("chat")
  const [audience,setAudience]=useState<Audience>("pilot")
  const [findingId,setFindingId]=useState<string>()
  const [draft,setDraft]=useState("")
  const [ready,setReady]=useState(false)
  const activeFinding=useRef("coach-sharing")
  const launched=useRef(false)
  const log=useRef<HTMLDivElement>(null)
  const last=turns.findLast(turn=>turn.step)?.step || "Competitors"
  const next=steps[Math.min(steps.indexOf(last)+1,3)]
  const visited=steps.slice(1).filter(step=>turns.some(turn=>turn.step===step))
  const split=panel!=="Competitors"
  const sessionKey="playground:jobpitch:focus:v1"
  useEffect(()=>{
    try{
      const saved=JSON.parse(sessionStorage.getItem(sessionKey)||"null")
      if(Array.isArray(saved?.turns)){
        const valid:Turn[]=saved.turns.filter((t:Turn)=>t && typeof t.text==="string" && (t.step===null || steps.includes(t.step)))
        setTurns(valid)
        setAudience(Object.hasOwn(audiences,saved.audience)?saved.audience:"pilot")
        setFindingId(scanFinding(saved.findingId)?.item.id)
        if(valid.some(t=>t.step===saved.panel) && steps.includes(saved.panel)){setPanel(saved.panel);setMobile(saved.panel==="Competitors"?"chat":"work")}
      }
    }catch{} finally {setReady(true)}
  },[])
  useEffect(()=>{if(ready)try{sessionStorage.setItem(sessionKey,JSON.stringify({turns,panel,findingId,audience}))}catch{}},[turns,panel,findingId,audience,ready])
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[turns,mobile,hidden])
  function send(text:string,issueId?:string){
    if(!text.trim())return
    const step=intent(text)
    const asksForHelp = /help|fix|reviewer|specialist|designer|engineer/i.test(text)
    const match = step==="People" ? scanFinding(issueId || (last==="Website" && asksForHelp ? activeFinding.current : undefined)) : undefined
    if(step==="People"){setFindingId(match?.item.id);setAudience(audienceFor(text))}
    setTurns(current=>[...current,{step,text:text.trim(),findingId:match?.item.id,edge:/edge|advantage|benefit/i.test(text)}])
    setDraft("")
    if(step){setPanel(step);setMobile(step==="Competitors"?"chat":"work")}
  }
  useEffect(()=>{
    if(!ready || launched.current || !initialQuestion)return
    launched.current=true
    send(initialQuestion.replace(/our product/gi,"JobPitch").replace(/our website/gi,"JobPitch website"))
  },[ready,initialQuestion])
  function findHelp(id:string){
    const finding=scanFinding(id)
    if(finding)send("Find "+specialties[finding.specialty]+" for this finding",id)
  }
  function open(step:Step,id?:string,text=""){if(step==="People"){setFindingId(id);setAudience(audienceFor(text))}setPanel(step);setMobile(step==="Competitors"?"chat":"work")}
  function reset(){setTurns([]);setDraft("");setFindingId(undefined);open("Competitors")}
  return <section className={desk.desk} hidden={hidden} data-split={split||undefined} data-view={mobile}>
    <header className={desk.head}><div className={desk.identity}><span><Telescope size={20}/></span><h1>Atlas<span>.</span></h1></div>
      <div className={desk.headActions}>{turns.length>0 && <button onClick={onHome} aria-label="New chat"><RotateCcw size={14}/></button>}<button onClick={onFull}>Full workspace <ArrowRight size={14}/></button></div></header>
    {split && <div className={desk.mobileSwitch}><button aria-pressed={mobile==="chat"} onClick={()=>setMobile("chat")}><MessageSquare size={14}/> Chat</button><button aria-pressed={mobile==="work"} onClick={()=>setMobile("work")}><PanelsTopLeft size={14}/> {panel}</button></div>}
    <div className={desk.workbench}><section className={desk.chat} data-empty={!turns.length||undefined} aria-label="Sherlock conversation">
      {!turns.length?<div className={desk.welcome}><div className={desk.welcomeInner}>{optic}<h2>Who’s competing<br/>with JobPitch?</h2>
        <div className={desk.starters}>{questions.map((q,i)=><button key={q} onClick={()=>send(q)}><span>{i?<ChartNoAxesColumn size={18}/>:<Compass size={18}/>}</span><b>{q}</b><ChevronRight size={14}/></button>)}</div></div></div>:
      <div ref={log} role="log" aria-label="Conversation" className={desk.transcript}>{turns.map((turn,i)=><div key={i} className={desk.turn}><p className={desk.bubble}>{turn.text}</p>
        <div className={desk.speaker}><Telescope size={15}/> Sherlock</div><p>{turn.edge && turn.step==="Competitors"?"Each has a different reason to buy.":turn.findingId && scanFinding(turn.findingId)?"Search the demo network for help with this finding: "+scanFinding(turn.findingId)!.item.title+".":turn.step==="People"?audiences[audienceFor(turn.text)].detail:turn.step?responses[turn.step]:"Ask about competitors, the market, the website or pilot testers."}</p>
        {turn.step==="Competitors" && <><Competitors edge={turn.edge}/>{turn.edge && <p className={css.edge}>JobPitch’s opening: practise the exact claim an employer has already read.</p>}</>}
        {turn.step && turn.step!=="Competitors" && <button className={desk.artifact} onClick={()=>open(turn.step!,turn.findingId,turn.text)}>Open {turn.step.toLowerCase()} <ArrowRight size={13}/></button>}
      </div>)}</div>}
      <div className={desk.composerWrap}>
        {turns.length>0 && <div className={css.suggestions}>{last==="Competitors" && !turns.some(t=>t.edge) && <button onClick={()=>send(questions[1])}>Where’s their edge?</button>}
          {last!=="People" && last!=="Website" && <button onClick={()=>send(prompts[next])}>{prompts[next]} <ArrowRight size={13}/></button>}</div>}
        <form className={css.input} onSubmit={e=>{e.preventDefault();send(draft)}}><input aria-label="Message Sherlock" placeholder="Ask about JobPitch…" value={draft} onChange={e=>setDraft(e.target.value)}
          onKeyDown={e=>{if(e.key==="Tab"&&!e.shiftKey&&!draft){e.preventDefault();setDraft(turns.length?(last==="Website"?"Find people to help with this finding":prompts[next]):questions[0])}}}/>
          <button aria-label="Send message" disabled={!draft.trim()}><ArrowUp size={16}/></button></form></div>
    </section>
    {visited.length>0 && <section hidden={!split} className={desk.work} aria-label="Research workspace">
      {visited.map(step=><div key={step} className={desk.canvas} hidden={step!==panel}>
        {step==="Market"?<MarketBoard onScan={()=>send(prompts.Website)}/>:step==="Website"?<WebsiteBoard visible={!hidden && panel===step && mobile==="work"} onPeople={findHelp} onRecruit={key=>send(audiences[key].label)} onInspect={id=>{activeFinding.current=id}}/>:<Shortlist key={findingId || audience} audience={audience} onAudience={key=>send(audiences[key].label)} findingId={findingId} visible={!hidden && panel===step && mobile==="work"}/>}
      </div>)}</section>}</div></section>
}
