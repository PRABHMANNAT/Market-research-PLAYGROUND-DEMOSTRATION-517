"use client"

import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowRight, ArrowUp, ChartNoAxesColumn, ChevronRight, Columns2, Compass, FileSearch, LayoutDashboard, MessageSquare, Monitor, PanelRightClose, PanelsTopLeft, Pin, Telescope, UsersRound, Video } from "lucide-react"
import { isSurface, nextStage, resolveStage, script, stages, type Stage, type Surface } from "@/lib/playground/jobpitch-conversation"
import { checkpoints, findings, specialties, study, type Specialty } from "@/lib/playground/jobpitch-research"
import { jobPitchProduct } from "@/lib/playground/founder-demo"
import { people } from "@/lib/playground/jobpitch"
import { founderDemoRoutes } from "@/lib/playground/routes"
import { useFounderDemo } from "./workspace"
import { SocratesHome } from "./socrates-home"
import { MarketIntelligence } from "./market-intelligence"
import { JobPitchObservation } from "./jobpitch-observation"
import { BrowserSheet } from "./jobpitch-browser"
import { MarketSheet } from "./jobpitch-market"
import { CreativeSheet, MeetSheet } from "./jobpitch-evidence"
import { BriefSheet } from "./jobpitch-brief"
import { JobPitchFocus } from "./jobpitch-focus"
import { JobPitchPitch } from "./jobpitch-pitch"
import css from "./jobpitch-desk.module.css"

const TesterSheet = dynamic(() => import("./jobpitch-scanner").then(module=>module.TesterSheet), {
  loading: () => <p className={css.sheet} role="status">Opening the people plan…</p>,
})

type Turn = {text:string;stage:Stage|null}
type Session = {
  turns: Turn[]
  panel: Surface | null
  marketReady: boolean
  audited: boolean
  checkpoint: number
  tester: string
  roles: Specialty[]
  planned: string[]
  variant: number
  meet: number
}

const fresh:Session = {
  turns:[], panel:null, marketReady:false, audited:false, checkpoint:0,
  tester:"", roles:[], planned:[], variant:-1, meet:-1,
}
const storageKey = "playground:jobpitch:governance-rehearsal:v1"
const icons = {market:ChartNoAxesColumn,browser:Monitor,testers:UsersRound,theatre:Telescope,creative:PanelsTopLeft,meet:Video,report:FileSearch}
function restore():Session {
  try {
    const raw = JSON.parse(sessionStorage.getItem(storageKey) ?? "null")
    if (!Array.isArray(raw?.turns)) return fresh
    const turns:Turn[] = raw.turns.filter((turn:Turn)=>turn && typeof turn.text==="string" && (turn.stage===null || stages.includes(turn.stage)))
    const bounded = (value:number,min:number,max:number,fallback:number) => Number.isInteger(value) && value>=min && value<=max ? value : fallback
    return {
      turns,
      panel: turns.some(turn=>turn.stage===raw.panel) && raw.panel && isSurface(raw.panel) ? raw.panel : null,
      marketReady:raw.marketReady===true,
      audited:raw.audited===true,
      checkpoint:bounded(raw.checkpoint,0,checkpoints.length-1,0),
      tester:people.find(person=>person.id===raw.tester)?.id ?? "",
      roles:(Object.keys(specialties) as Specialty[]).filter(id=>Array.isArray(raw.roles) && raw.roles.includes(id)),
      planned:findings.map(item=>item.id).filter(id=>Array.isArray(raw.planned) && raw.planned.includes(id)),
      variant:bounded(raw.variant,-1,1,-1),
      meet:bounded(raw.meet,-1,4,-1),
    }
  } catch {
    return fresh
  }
}

function Optic() {
  return <svg className={css.optic} viewBox="0 0 144 106" fill="none" aria-hidden="true">
    <ellipse cx="72" cy="95" rx="37" ry="4" fill="#415347" opacity=".13"/>
    <path d="m46 87 11-6h30l11 6-4 4H49z" fill="#adb9a6" stroke="#38483e"/>
    <path d="m60 80 3-14h17l4 14-8 4H61z" fill="#c8d3b4" stroke="#38483e"/>
    <g transform="translate(71 45)"><circle cx="3" cy="4" r="35" fill="#5f7165" stroke="#263a30" strokeWidth="2"/>
      <circle r="35" fill="#e3e9d8" stroke="#263a30" strokeWidth="2"/><circle r="30" stroke="#53695a" strokeWidth="2" strokeDasharray="1 3"/>
      <circle r="25" fill="#263e34"/><g className={css.iris}>{Array.from({length:7},(_,i)=><path key={i} d="M0-22Q14-23 20-11L4-3-6-7z" transform={"rotate("+i*360/7+")"} fill={i%2?"#afbe97":"#d6dfb6"} stroke="#293d31" strokeWidth=".8"/>)}</g>
      <circle r="6" fill="#162b24"/><circle cx="-1.5" cy="-2" r="1.4" fill="#f6f9dd"/></g>
    <path d="M16 35v-6h7m98 0h7v6M16 62v6h7m98 0h7v-6" stroke="#91a38e"/>
  </svg>
}

export function ResearchWorkspace() {
  const {product} = useFounderDemo()
  const router = useRouter()
  const [question,setQuestion] = useState("")
  const [full,setFull] = useState(false)
  const [pitchOpen,setPitchOpen] = useState(false)
  const [pitchStep,setPitchStep] = useState(-1)
  if (!question) return <SocratesHome onSubmit={setQuestion}/>
  if (product.id!=="jobpitch") return <><button style={{padding:"10px 24px",textAlign:"left"}} onClick={()=>setQuestion("")}>← Atlas · New question</button><p style={{padding:"0 24px 16px",color:"#52644c"}}>{question}</p><MarketIntelligence/></>
  return <>
    <JobPitchFocus initialQuestion={question} onHome={()=>setQuestion("")} optic={<Optic/>} hidden={full} onFull={()=>setFull(true)}/>
    <JobPitchDesk onQuick={()=>{setFull(false);setPitchOpen(false)}} onOverview={()=>router.push(founderDemoRoutes.dashboard)} onPitch={()=>setPitchOpen(true)} hidden={!full || pitchOpen}/>
    {pitchOpen && <JobPitchPitch step={pitchStep} onStep={setPitchStep} onWorkspace={()=>setPitchOpen(false)}/>}
  </>
}

type Selection = {id:string;request:number}

function JobPitchDesk({onOverview,onPitch,onQuick,hidden}:{onQuick:()=>void;onOverview:()=>void;onPitch:()=>void;hidden:boolean}) {
  const {product} = useFounderDemo()
  const [session,setSession] = useState<Session>(fresh)
  const [restored,setRestored] = useState(false)
  const [draft,setDraft] = useState("")
  const [mobilePane,setMobilePane] = useState<"chat"|"work">("chat")
  const [expanded,setExpanded] = useState(false)
  const [focused,setFocused] = useState(false)
  const [dismissed,setDismissed] = useState(false)
  const [peopleFocus,setPeopleFocus] = useState<Selection|null>(null)
  const [openedPin,setOpenedPin] = useState<Selection|null>(null)
  const composer = useRef<HTMLTextAreaElement>(null)
  const nav = useRef<HTMLElement>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const {turns,panel} = session

  const lastStage = turns.findLast(turn=>turn.stage)?.stage
  const next = lastStage ? nextStage(lastStage) : "brief"
  const picking = draft.trim()==="@" && !dismissed
  const suggestedStage = /^@sherlock\b/i.test(draft) ? "browser" : next
  const suggestion = suggestedStage ? script[suggestedStage].prompt : ""
  const canFill = Boolean(suggestion && !dismissed && !picking && draft!==suggestion && suggestion.toLowerCase().startsWith(draft.trimStart().toLowerCase()))
  const visited = stages.filter((stage):stage is Surface=>isSurface(stage) && turns.some(turn=>turn.stage===stage))
  const activeRun = product.runs.find(run=>run.id==="jp-story-run") ?? jobPitchProduct.runs[0]
  const isActive = (surface:Surface) => !hidden && panel===surface && mobilePane==="work"

  useEffect(()=>{
    const breakpoint=window.matchMedia("(min-width:761px)")
    const showWorkspace=()=>{if (breakpoint.matches) setMobilePane("work")}
    breakpoint.addEventListener("change",showWorkspace)
    return ()=>breakpoint.removeEventListener("change",showWorkspace)
  },[])
  useEffect(()=>{
    const saved=restore()
    setSession(saved)
    if (saved.panel) setMobilePane("work")
    setRestored(true)
  },[])
  useEffect(()=>{
    if (!restored) return
    try { sessionStorage.setItem(storageKey,JSON.stringify(session)) }
    catch { /* A browser that blocks storage can still run the walkthrough in memory. */ }
  },[restored,session])
  useEffect(()=>{
    if (transcript.current) transcript.current.scrollTop=transcript.current.scrollHeight
  },[turns,mobilePane])
  useEffect(()=>{
    const row = nav.current
    const selected = row?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')
    if (!row || !selected) return
    function ensureActiveTabVisible() {
      if (!row || !selected || !row.clientWidth) return
      const bounds = row.getBoundingClientRect()
      const tab = selected.getBoundingClientRect()
      if (tab.right > bounds.right) row.scrollLeft += tab.right - bounds.right
      else if (tab.left < bounds.left) row.scrollLeft += tab.left - bounds.left
    }
    ensureActiveTabVisible()
    const observer = new ResizeObserver(ensureActiveTabVisible)
    observer.observe(row)
    return ()=>observer.disconnect()
  },[panel])

  const finishMarket = useCallback(()=>setSession(current=>current.marketReady ? current : {...current,marketReady:true}),[])
  const finishReview = useCallback(()=>setSession(current=>current.audited ? current : {...current,audited:true}),[])
  const setCheckpoint = useCallback((checkpoint:number)=>setSession(current=>current.checkpoint===checkpoint ? current : {...current,checkpoint}),[])

  function open(surface:Surface) {
    setExpanded(false)
    setMobilePane("work")
    setSession(current=>({...current,panel:surface}))
  }
  function send(input:string,chosen?:Stage) {
    const text = input.trim()
    if (!text) return
    const stage = chosen ?? resolveStage(text)
    const surface = stage && isSurface(stage) ? stage : null
    setDraft("")
    setDismissed(false)
    if (surface) {setExpanded(false);setMobilePane("work")}
    setSession(current=>({...current,turns:[...current.turns,{text,stage}],...(surface?{panel:surface}:{})}))
  }
  function fromPanel(surface:Surface) {
    if (visited.includes(surface)) open(surface)
    else send(script[surface].prompt,surface)
  }
  function planPeople(id?:string) {
    setPeopleFocus(current=>id ? {id,request:(current?.request??0)+1} : null)
    fromPanel("testers")
  }
  function showEvidence(id:string) {
    const checkpoint = checkpoints.findIndex(point=>point.id===id)
    if (checkpoint<0) return
    setCheckpoint(checkpoint)
    setOpenedPin(current=>({id,request:(current?.request??0)+1}))
    fromPanel("browser")
  }
  function fill(text=suggestion) {
    setDraft(text)
    setDismissed(true)
    composer.current?.focus()
  }
  function mention() {
    setDraft("@Sherlock ")
    setDismissed(false)
    composer.current?.focus()
  }
  function closePanel() {
    setExpanded(false)
    setSession(current=>({...current,panel:null}))
    setMobilePane("chat")
    requestAnimationFrame(()=>composer.current?.focus())
  }
  function restart() {
    setExpanded(false)
    setSession(fresh)
    setDraft("")
    setDismissed(false)
    setPeopleFocus(null)
    setOpenedPin(null)
    setMobilePane("chat")
    requestAnimationFrame(()=>composer.current?.focus())
  }

  const PanelIcon = panel ? icons[panel] : Columns2
  return <section className={css.desk} hidden={hidden} data-jobpitch-desk="" data-split={panel||undefined} data-view={mobilePane} data-expanded={expanded || undefined}>
    <header className={css.head}>
      <div className={css.identity}><span><Telescope size={21}/></span><h1>Sherlock<span>.</span></h1></div>
      <div className={css.headActions}>
        {turns.length>0 && <button aria-label="New chat" title="New chat" onClick={restart}><MessageSquare size={15}/> <span>New chat</span></button>}
        <button onClick={onQuick}>Quick research</button>
        <button onClick={onPitch}>CEO walkthrough</button>
        <button aria-label="Product overview" onClick={onOverview}><LayoutDashboard size={15}/> <span>Product overview</span></button>
      </div>
    </header>
    {panel && <div className={css.mobileSwitch}>
      <button aria-pressed={mobilePane==="chat"} onClick={()=>setMobilePane("chat")}><MessageSquare size={14}/> Chat</button>
      <button aria-pressed={mobilePane==="work"} onClick={()=>setMobilePane("work")}><PanelIcon size={14}/> Workspace</button>
    </div>}
    <div className={css.workbench}>
      <section className={css.chat} data-empty={!turns.length||undefined} aria-label="Sherlock conversation">
        {turns.length===0 ? <div className={css.welcome}><div className={css.welcomeInner}>
          <Optic/><h2>What would candidates<br/>pay for?</h2><p>Choose the next interview feature to test for JobPitch Studio.</p>
          <div className={css.starters}>
            <button onClick={()=>fill(script.brief.prompt)}><span><Compass size={20}/></span><b>Which feature could we sell?</b><ChevronRight size={15}/></button>
            <button onClick={()=>fill(script.market.prompt)}><span><ChartNoAxesColumn size={20}/></span><b>Why would buyers choose us?</b><ChevronRight size={15}/></button>
          </div>
        </div></div> : <>
          <div className={css.casePin}><Pin size={15}/><div><strong>Paid interview practice</strong><small>JobPitch Studio · Product decision</small></div></div>
          <div ref={transcript} className={css.transcript} role="log" aria-label="Conversation">
            {turns.map((turn,i)=>{
              const stage = turn.stage
              return <div className={css.turn} key={i}><p className={css.bubble}>{turn.text}</p>
                <div className={css.speaker}><Telescope size={15}/> Sherlock</div>
                <p>{stage ? script[stage].reply : "Try asking for market research, a website review, tester matches, a rehearsal or the fix report."}</p>
                {stage==="brief" && <blockquote className={css.claim}>“{study.claim}”<small>Illustrative application claim</small></blockquote>}
                {stage && isSurface(stage) && <button className={css.artifact} onClick={()=>open(stage)}><Columns2 size={15}/>{script[stage].title}<ArrowRight size={14}/></button>}
              </div>
            })}
          </div>
        </>}
        <div className={css.composerWrap}>
          {(turns.length>0||focused) && suggestion && !dismissed && !picking && <button className={css.suggest} onClick={()=>fill()}><span>Suggested question</span>{suggestion}</button>}
          {picking && <button className={css.agentChoice} onClick={mention}><Telescope size={16}/><strong>@Sherlock</strong> Review the website</button>}
          <form className={css.composer} onSubmit={event=>{event.preventDefault();send(draft)}}>
            <textarea rows={2} ref={composer} aria-label="Message Sherlock" value={draft} placeholder="Ask Sherlock about JobPitch…" onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
              onChange={event=>{setDraft(event.target.value);setDismissed(false)}}
              onKeyDown={event=>{
                if (event.nativeEvent.isComposing) return
                if (event.key==="Escape") {setDismissed(true);return}
                if (picking && (event.key==="Enter"||event.key==="Tab") && !event.shiftKey) {event.preventDefault();mention();return}
                if (event.key==="Tab" && !event.shiftKey && canFill) {event.preventDefault();fill()}
                else if (event.key==="Enter" && !event.shiftKey) {event.preventDefault();send(draft)}
              }}/>
            <div>{suggestion && !dismissed ? <button type="button" className={css.autofill} onClick={()=>fill()}><kbd>Tab</kbd> Use this prompt</button> : <span/>}
              <button type="submit" aria-label="Send message" className={css.send} disabled={!draft.trim()}><ArrowUp size={20}/></button></div>
          </form>
        </div>
      </section>
      {visited.length>0 && <section hidden={!panel} className={css.work} aria-label="Research workspace">
        <header className={css.workHead}>
          <nav ref={nav} className={css.dockTabs} aria-label="Research artifacts">{visited.map(id=>{
            const Icon=icons[id]
            return <button key={id} aria-pressed={panel===id} onClick={()=>open(id)}><Icon size={14}/>{script[id].title}</button>
          })}</nav>
          <button aria-label="Close workspace panel" onClick={closePanel}><PanelRightClose size={17}/></button>
        </header>
        {visited.map(id=><div hidden={panel!==id} key={id} className={css.canvas} data-tool={id}>
          {id==="market" && <MarketSheet complete={session.marketReady} active={isActive(id)} onComplete={finishMarket} onReview={()=>fromPanel("browser")}/>}
          {id==="browser" && <BrowserSheet index={session.checkpoint} visible={isActive(id)} complete={session.audited} expanded={expanded} onExpand={()=>setExpanded(value=>!value)} onIndex={setCheckpoint}
            onComplete={finishReview} onPeople={planPeople} onReport={()=>fromPanel("report")} openedPin={openedPin}/>}
          {id==="testers" && <TesterSheet tester={session.tester} roles={session.roles} focus={peopleFocus} active={isActive(id)} onReport={()=>fromPanel("report")}
            choose={tester=>setSession(current=>({...current,tester}))} toggleRole={role=>setSession(current=>({...current,roles:current.roles.includes(role)?current.roles.filter(id=>id!==role):[...current.roles,role]}))}/>}
          {id==="theatre" && <JobPitchObservation product={product} run={activeRun} tester={session.tester} onMeet={()=>fromPanel("meet")}/>}
          {id==="creative" && <CreativeSheet variant={session.variant} select={variant=>setSession(current=>({...current,variant}))}/>}
          {id==="meet" && <MeetSheet tester={session.tester} step={session.meet} setStep={meet=>setSession(current=>({...current,meet}))}/>}
          {id==="report" && <BriefSheet tester={session.tester} roles={session.roles} planned={session.planned} reviewed={session.audited} restart={restart}
            toggleIssue={issue=>setSession(current=>({...current,planned:current.planned.includes(issue)?current.planned.filter(id=>id!==issue):[...current.planned,issue]}))}
            onEvidence={showEvidence} onPeople={planPeople}/>}
        </div>)}
      </section>}
    </div>
  </section>
}
