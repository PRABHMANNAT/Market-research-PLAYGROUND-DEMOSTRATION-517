"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, Check, MapPin, Phone, RotateCcw } from "lucide-react"
import { ScanPress } from "./scan-press"
import { scanFinding, specialties, type Specialty } from "./jobpitch-scan-findings"
import css from "./jobpitch-focus.module.css"

const testers = [
  ["Mina Patel","Risk operations lead","AI governance panel",5],
  ["Theo Walsh","Reporting analyst","Returning to risk analytics",8],
  ["Ada Chen","Independent consultant","Client delivery interview",6],
  ["Elliot Gray","Internal auditor","Financial controls panel",4],
  ["Nina Brooks","Compliance adviser","First leadership interview",7],
  ["Leon Martin","Credit risk analyst","Banking assessment",9],
  ["Tess Bell","Privacy specialist","Data governance interview",3],
  ["Owen Clarke","Operations manager","Behavioural interview",10],
  ["Rhea Shah","Assurance analyst","Technology risk panel",6],
  ["Max Ellis","Controls consultant","Senior advisory interview",8],
] as const
type Helper = {name:string;role:string;service:string;specialty:Specialty;portrait:number}
const helpers:Helper[] = [
  {name:"Lena West",role:"Privacy product adviser",service:"Coach sharing and consent previews",specialty:"privacy",portrait:1},
  {name:"Joel Park",role:"Privacy UX researcher",service:"CV upload and dictation disclosures",specialty:"privacy",portrait:2},
  {name:"Iris Lane",role:"Data governance lead",service:"Retention and access controls",specialty:"privacy",portrait:3},
  {name:"Evan Bell",role:"Commercial contracts adviser",service:"Paid-pass and beta wording",specialty:"policy",portrait:4},
  {name:"Asha Hart",role:"Customer policy editor",service:"Pricing and refund consistency",specialty:"policy",portrait:5},
  {name:"Sam Reid",role:"Onboarding designer",service:"Offer selection at signup",specialty:"product",portrait:6},
  {name:"Bea Fox",role:"Product researcher",service:"Finding interview practice",specialty:"product",portrait:7},
  {name:"Rowan Hale",role:"Service designer",service:"First-click and purchase journeys",specialty:"product",portrait:8},
  {name:"Nora Reed",role:"Accessibility engineer",service:"Visible labels and autofill",specialty:"frontend",portrait:9},
  {name:"Ben Vale",role:"Frontend accessibility tester",service:"Keyboard and screen-reader testing",specialty:"frontend",portrait:10},
]
const total = 3680
const requestKey = "playground:jobpitch:demo-call-requests:v1"

export function Shortlist({visible,findingId}:{visible:boolean;findingId?:string}) {
  const finding=scanFinding(findingId)
  const cohort=finding
    ? helpers.filter(person=>person.specialty===finding.specialty).map(person=>({...person,detail:person.service}))
    : testers.map(([name,role,brief,days],i)=>({name,role,detail:brief+" in "+days+" days",portrait:i+1}))
  const count=cohort.length
  const [phase,setPhase] = useState<"idle"|"loading"|"scan"|"done"|"error">("idle")
  const [checked,setChecked] = useState(0)
  const [sample,setSample] = useState("")
  const [results,setResults] = useState<number[]>([])
  const [requests,setRequests] = useState<string[]>([])
  const pool = useRef<{role:string; candidate?:number}[]>([])
  const cursor = useRef(0)
  const found = useRef<number[]>([])
  useEffect(()=>{
    try { const saved:unknown=JSON.parse(sessionStorage.getItem(requestKey) || "[]")
      if(Array.isArray(saved)) setRequests(saved.filter((v):v is string=>typeof v==="string"))
    } catch { /* Requests can also be kept in memory. */ }
  },[])
  async function start() {
    setPhase("loading")
    try {
      const [{default:contacts},{default:specialists}] = await Promise.all([import("@/lib/playground/sherlock-data/connections.json"),import("@/lib/playground/sherlock-data/specialists.json")])
      const entries:{role:string;candidate?:number}[] = [...contacts,...specialists].slice(0,total-cohort.length).map(row=>({role:row[2] || "Industry contact"}))
      cohort.forEach((person,i)=>entries.splice(Math.floor((i+.5)*entries.length/cohort.length),0,{role:person.role,candidate:i}))
      pool.current=entries
      cursor.current=0
      found.current=[]
      setChecked(0);setResults([]);setPhase("scan")
    } catch {setPhase("error")}
  }
  useEffect(()=>{
    if(phase!=="scan" || !visible) return
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tick=()=>{
      const end=Math.min(cursor.current+(reduced?total:64),pool.current.length)
      const previousMatches=found.current.length
      for(let i=cursor.current;i<end;i++){
        const record=pool.current[i]
        if(record.candidate!==undefined) found.current.push(record.candidate)
      }
      if(previousMatches!==found.current.length)setResults([...found.current])
      cursor.current=end
      setChecked(end);setSample(pool.current[end-1].role)
      if(end===pool.current.length){
        setResults(finding ? [...found.current] : [...found.current].sort((a,b)=>testers[a][3]-testers[b][3]))
        setPhase("done")
      }
    }
    const timer=window.setInterval(tick,85)
    return ()=>window.clearInterval(timer)
  },[phase,visible,finding])
  function request(name:string) {
    const next=requests.includes(name)?requests.filter(item=>item!==name):[...requests,name]
    setRequests(next)
    try{sessionStorage.setItem(requestKey,JSON.stringify(next))}catch{}
  }
  const scanning=phase==="scan"
  return <div className={css.paper}>
    <div className={css.kicker}><MapPin size={14}/> Sydney · {finding?"Specialist search":"Pilot recruitment"}</div>
    <h2>{finding?"Find "+specialties[finding.specialty]+".":"Find the first ten testers."}</h2>
    <p className={css.lede}>{finding?finding.item.title:"Interview booked within ten days, with a career story to practise."}</p>
    <section className={css.machine} aria-label="Sherlock profile scanner">
      <div className={css.counter}><small>{phase==="done"?"Shortlist ready":scanning?"Checking profiles":"Sherlock network"}</small>
        <strong>{(scanning||phase==="done"?checked:total).toLocaleString("en-AU")}</strong>
        <span>{scanning?"of 3,680 profiles":phase==="done"?"profiles checked":"demo profiles"}</span></div>
      <div className={css.press}><ScanPress capture={scanning && results.length ? String(results.length) : undefined} state={scanning && visible?"running":phase==="done"?"complete":"idle"}/></div>
      {scanning && <div className={css.liveMatches} aria-hidden="true"><span>Matched {results.length} / {count}</span><div>{results.map(i=><img key={i} src={"/playground/jobpitch/portraits/"+cohort[i].portrait+".webp"} width="24" height="24" alt=""/>)}</div></div>}
      <div className={css.machineFoot}>{scanning?<><span key={checked}>{sample || "Opening directory"}</span><b>{Math.floor(100*checked/total)}%</b></>:phase==="done"?<><span>{results.length} Sydney matches</span><button onClick={start}><RotateCcw size={13}/> Rescan</button></>:
        <><span>{phase==="error"?"Directory unavailable":phase==="loading"?"Opening directory…":finding?"Sydney · Specialist directory":"Sydney · Interview prep"}</span><button disabled={phase==="loading"} onClick={start}>{finding?"Scan for specialists":"Run scan"} <ArrowRight size={14}/></button></>}</div>
      <div className={css.track}><i style={{width:(checked/total*100)+"%"}}/></div>
    </section>
    {phase==="done" && <section className={css.matches}><header><h3>{finding?"Matched specialists":"Top 10 participants"}</h3><small>Demo profiles · illustrative portraits</small></header>
      <ol>{results.map(i=>{const {name,role,detail}=cohort[i];const saved=requests.includes(name)
        return <li key={name}><img width="50" height="50" src={"/playground/jobpitch/portraits/"+cohort[i].portrait+".webp"} alt=""/>
        <div><strong>{name}</strong><span>{role} · Sydney</span><small>{detail}</small></div>
        <button aria-label={(saved?"Cancel demo call request for ":"Request a call with ")+name} aria-pressed={saved} onClick={()=>request(name)}>{saved?<Check size={14}/>:<Phone size={14}/>} {saved?"Requested":"Request call"}</button></li>})}</ol>
      <p role="status">{requests.length} call {requests.length===1?"request":"requests"} saved in this demo.</p></section>}
  </div>
}
