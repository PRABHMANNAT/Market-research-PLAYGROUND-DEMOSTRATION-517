"use client"

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { ArrowRight, ArrowUp, Check, ChevronRight, CircleDot, Cpu, MessagesSquare, Minimize2, RotateCcw, Scale, ScanLine, Search, Stethoscope, Telescope } from "lucide-react"
import { directory, focusLabels, makeSearch, questions, readFocus, type SearchFocus } from "@/lib/playground/sherlock-recruitment"
import { ProfileExplorer, useDirectoryScan } from "./network-scan"
import { NetworkDirectory, type DirectoryPanel } from "./network-directory"
import { useSavedProfiles } from "./use-saved-profiles"
import { useFounderDemo } from "./workspace"
import css from "./sherlock-recruitment.module.css"

type Brief = { answers: string[]; followup: string; declined?: boolean }
const blank: Brief = { answers: [], followup: "" }
const medicalStarters = [
  { text: "Find a medical device lawyer", label: "Legal & regulatory", icon: Scale },
  { text: "Find clinic testers", label: "Clinical testers", icon: Stethoscope },
  { text: "Check hardware feasibility", label: "Hardware specialists", icon: Cpu },
]
const firstQuestion = "Who do you need for your pilot?"
function loadBrief(value: unknown): Brief {
  const b = value as Partial<Brief> | null
  return b && Array.isArray(b.answers) && b.answers.length <= 3 && b.answers.every(a=>typeof a==="string") &&
    typeof b.followup==="string" ? { answers:b.answers, followup:b.followup, declined:b.declined===true } : blank
}

export function SherlockRecruitment() {
  const { product } = useFounderDemo()
  const hiring = product.audience === "hiring"
  const career = product.audience === "career"
  const starters = career ? [
    {text:"Find an independent consultant",label:"Independent consultants",icon:Telescope},
    {text:"Find a returning analyst",label:"Returning analysts",icon:MessagesSquare},
    {text:"Find an operations lead",label:"Operations leads",icon:ScanLine},
  ] : hiring ? [
    {text:"Find a hiring manager", label:"Hiring managers", icon:Telescope},
    {text:"Find a recruiter", label:"Recruiters", icon:MessagesSquare},
    {text:"Find talent operations", label:"Talent operations", icon:ScanLine},
  ] : medicalStarters
  const storageKey = "playground:sherlock-brief:" + product.id
  const [brief,setBrief] = useState<Brief>(blank)
  const { saved, toggle } = useSavedProfiles(product.id)
  const [expanded, setExpanded] = useState(false)
  const nativeScreen = useRef(false)
  const [loaded,setLoaded] = useState(false)
  const [animate,setAnimate] = useState(false)
  const [runNumber,setRunNumber] = useState(0)
  const [showFirst,setShowFirst] = useState(false)
  const [mobileView,setMobileView] = useState<"brief"|"scan">("scan")
  const [draft,setDraft] = useState("")
  const [panel,setPanel] = useState<DirectoryPanel|null>(null)
  const input = useRef<HTMLInputElement>(null)
  const transcript = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement|null>(null)
  const { answers,followup } = brief
  const step = answers.length
  const firstFocus = readFocus(answers[0] ?? "")
  const suggestedFocus: SearchFocus = hiring || career ? "network" : firstFocus==="hardware" ? "claims" : "hardware"
  const acceptsSuggestion = /^(ok(?:ay|ie)?|yes|sure|go ahead|please do|check|search|find)(?:[.!\s]*)$/i.test(followup.trim())
  const secondFocus = acceptsSuggestion ? suggestedFocus : readFocus(followup)
  const focus = followup && !showFirst ? secondFocus : firstFocus
  const prompts = career ? {
    artifact:"What should the participant try?", samples:["Rehearse a confirmed career story","Tailor an application to a role"],
    decision:"Which signal matters most?", outcomes:["Join a paid pilot","Reuse a story in a second interview"]
  } : hiring && firstFocus === "network" ? {
    artifact:"Which hiring workflow should they try?", samples:["Complete an interview scorecard","Prepare a panel debrief"],
    decision:"What would justify a pilot?", outcomes:["Feedback arrives before the debrief","One team tries it on a live role"]
  } : questions[firstFocus]
  const allQuestions = [firstQuestion,prompts.artifact,prompts.decision]
  const followupLabel = career ? "Find an independent consultant" : hiring ? "Find talent acquisition leads" : suggestedFocus==="hardware" ? "Check technical experts" : "Find a medical device lawyer"
  const followupQuestion = career ? "Would you like to compare the findings with consultants preparing for a client interview?" : hiring ? "Would you like to compare these matches with talent acquisition leads who could sponsor a pilot?" : suggestedFocus==="hardware" ? "Would an engineer’s view help before the next build? I can run a second search for technical expertise." : "Want a legal perspective on the pilot paperwork? I can run a separate search."
  const query = useMemo(()=>{
    if (step<3) return null
    const second = Boolean(followup && !showFirst)
    const request = second ? (acceptsSuggestion ? followupLabel : followup) : answers[0]
    const scope = second ? (makeSearch(firstFocus,answers[0],answers.slice(1).join(" ")).city ?? "") : ""
    return makeSearch(focus,request,answers.slice(1).join(" ") + " " + scope)
  },[step,answers,followup,showFirst,focus,firstFocus,followupLabel,acceptsSuggestion])
  const scan = useDirectoryScan(query,animate,runNumber)
  const ready = !!query && scan.count===directory.length
  const running = !!query && !ready
  const matchPeople = useMemo(()=>scan.matches.map(m=>m.person),[scan.matches])
  const stopped = !!followup || brief.declined

  useEffect(()=>{
    try {
      setBrief(loadBrief(JSON.parse(sessionStorage.getItem(storageKey) ?? "null")))
    } catch { /* The directory also works in memory. */ }
    setLoaded(true)
  },[storageKey])
  useEffect(()=>{
    if (!loaded) return
    try { sessionStorage.setItem(storageKey,JSON.stringify(brief)) }
    catch { /* Storage is optional for this session. */ }
  },[brief,loaded,storageKey])
  useEffect(()=>{
    const pane = transcript.current
    if (pane) pane.scrollTop = pane.scrollHeight
  },[brief,running,ready,mobileView])

  useEffect(() => {
    const changed = () => {
      if (!document.fullscreenElement && nativeScreen.current) {
        nativeScreen.current = false
        setExpanded(false)
      }
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.fullscreenElement && !document.querySelector('[role="dialog"]')) setExpanded(false)
    }
    document.addEventListener("fullscreenchange", changed)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("fullscreenchange", changed)
      document.removeEventListener("keydown", escape)
      if (nativeScreen.current && document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    }
  }, [])
  async function expand() {
    setExpanded(!expanded)
    if (expanded) {
      if (nativeScreen.current && document.fullscreenElement) await document.exitFullscreen().catch(() => {})
    } else if (document.fullscreenEnabled && !document.fullscreenElement) {
      nativeScreen.current = true
      try { await document.documentElement.requestFullscreen() }
      catch { nativeScreen.current = false } // Embedded previews can still fill their viewport.
    }
  }
  function example() {
    if (!loaded || step) return
    setAnimate(true); setShowFirst(false); setMobileView("scan"); setDraft("")
    setBrief({ answers:[starters[1].text, hiring || career ? prompts.samples[0] : questions.clinic.samples[0], hiring || career ? prompts.outcomes[0] : questions.clinic.outcomes[0]], followup:"" })
  }
  function returnToBrief() {
    setMobileView("brief")
    requestAnimationFrame(()=>input.current?.focus())
  }
  function open(next: DirectoryPanel) {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setPanel(next)
  }
  function changePanel(next:DirectoryPanel|null) {
    setPanel(next)
    if (!next) requestAnimationFrame(()=>opener.current?.focus())
  }
  function reset() {
    setBrief(blank);setDraft("");setAnimate(false);setShowFirst(false);setMobileView("brief")
    requestAnimationFrame(()=>input.current?.focus())
  }
  function send(value:string) {
    const reply = value.trim()
    if (!reply || !loaded || running || stopped) return
    setDraft("")
    if (step===3 && /^(no\b|not now\b|later\b|skip\b|stop\b|cancel\b)/i.test(reply)) {
      setBrief({...brief,declined:true});return
    }
    if (step>=2) {setAnimate(true);setShowFirst(false);setMobileView("scan")}
    setBrief(step<3 ? {answers:[...answers,reply],followup:""} : {answers,followup:reply})
    if (step<2) input.current?.focus()
  }
  function submit(e:FormEvent) { e.preventDefault();send(draft) }

  return <div className={css.workspace} data-sherlock="" data-mobile={mobileView} data-expanded={expanded || undefined}>
    <div className={css.mobileTabs} role="group" aria-label="Recruitment workspace">
      <button aria-pressed={mobileView==="brief"} onClick={()=>setMobileView("brief")}><MessagesSquare size={15}/> Brief</button>
      <button aria-pressed={mobileView==="scan"} onClick={()=>setMobileView("scan")}><ScanLine size={15}/> Scanner</button>
    </div>
    <div className={css.layout}>
      <section className={css.chat} aria-labelledby="sherlock-chat-heading">
        <header className={css.paneHead}><div className={css.chatBrand}><span className={css.logo} data-scanning={running || undefined} aria-hidden="true">
          <span className={css.logoDial}/>
          <Search size={15} strokeWidth={1.7}/>
        </span>
          <div><h2 id="sherlock-chat-heading">Sherlock</h2><small>Search brief</small></div></div>
          {expanded && <button className={css.mobileExit} aria-label="Exit full screen" onClick={expand}><Minimize2 size={16}/></button>}
          {step>0 && <button title="Start a new search" aria-label="Start a new search" onClick={reset}><RotateCcw size={15}/></button>}</header>
        <div className={css.transcript} ref={transcript} role="log" aria-live="polite" aria-label="Sherlock conversation">
          {!step ? <div className={css.welcome}>
            <h3>Who should we look for?</h3><p>Tell Sherlock who you need for <strong>{product.name}</strong>.</p>
            <div className={css.starters}>{starters.map(({text,label,icon:Icon})=><button key={text} disabled={!loaded} onClick={()=>send(text)}><span className={css.starterIcon}><Icon size={15} aria-hidden="true"/></span>{label}<ChevronRight size={13} aria-hidden="true"/></button>)}</div>
          </div> : allQuestions.slice(0,step+1).map((q,i)=><div className={css.turn} key={q}><span className={css.speaker}><CircleDot size={12}/> Sherlock</span>
            <p>{q}</p>{answers[i] && <div className={css.reply}><span className="sr-only">You said. </span>{answers[i]}</div>}</div>)}
          {step===3 && <div className={css.turn}><span className={css.speaker}><CircleDot size={12}/> Sherlock</span>
            <p>{running && !followup ? "I’m checking the directory against your brief." : followupQuestion}</p>
            {followup && <><div className={css.reply}>{followup}</div><p>{running ? "Checking the next specialty…" : "Both searches are ready. Switch between them to compare the results."}</p></>}
            {brief.declined && <p>Your results are ready to review.</p>}
          </div>}
        </div>
        <div className={css.composer}>
          {step>0 && step<3 && <div className={css.suggestions}>{(step===1?prompts.samples:prompts.outcomes).map(a=><button key={a} onClick={()=>send(a)}>{a}</button>)}</div>}
          {ready && !stopped && <div className={css.suggestions}><button onClick={()=>send(followupLabel)}>{followupLabel}</button><button onClick={()=>send("Not now")}>Not now</button></div>}
          {stopped && !running ? <div className={css.completed}><Check size={16}/>{followup ? <button onClick={()=>{setAnimate(false);setShowFirst(!showFirst);setMobileView("scan")}}>{showFirst?"Show second search":"Revisit first search"} <ArrowRight size={14}/></button> : <button onClick={reset}>Start another brief <ArrowRight size={14}/></button>}</div> :
            <form onSubmit={submit}><label className="sr-only" htmlFor="sherlock-reply">Your reply to Sherlock</label>
              <input id="sherlock-reply" ref={input} maxLength={280} value={draft} onChange={e=>setDraft(e.target.value)} disabled={running}
                placeholder={running ? "Scanning the directory…" : step ? "Write a reply…" : "Describe your ideal tester…"}/>
              <button aria-label="Send reply" type="submit" disabled={!draft.trim() || running || !loaded}><ArrowUp size={16} aria-hidden="true"/></button></form>}
          <div className={css.briefProgress}><span>{step===3 ? "Brief complete" : "Brief · " + (step+1) + " of 3"}</span><i>{[0,1,2].map(i=><b key={i} data-done={step>i || undefined}/>)}</i></div>
        </div>
      </section>
      <ProfileExplorer scan={scan} running={running} ready={ready} title={focusLabels[focus]} city={query?.city}
        saved={saved} toggle={toggle} skip={()=>setAnimate(false)} replay={()=>{setAnimate(true);setRunNumber(n=>n+1)}} back={returnToBrief} example={step === 0 && loaded ? example : undefined} expanded={expanded} expand={expand}
        open={(person, call)=>open({view:"matches", person, call})}/>
    </div>
    {panel && <NetworkDirectory panel={panel} onChange={changePanel} saved={saved} toggle={toggle} matches={matchPeople}/>}
  </div>
}
