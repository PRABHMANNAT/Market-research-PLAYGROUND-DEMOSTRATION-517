"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, Check, MapPin, Phone, RotateCcw } from "lucide-react"
import { ScanPress } from "./scan-press"
import css from "./jobpitch-focus.module.css"

const cohort = [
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
const total = 3680
const requestKey = "playground:jobpitch:demo-call-requests:v1"

export function Shortlist({visible}:{visible:boolean}) {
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
      cohort.forEach((person,i)=>entries.splice(Math.floor((i+.5)*entries.length/cohort.length),0,{role:person[1],candidate:i}))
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
        setResults([...found.current].sort((a,b)=>cohort[a][3]-cohort[b][3]))
        setPhase("done")
      }
    }
    const timer=window.setInterval(tick,85)
    return ()=>window.clearInterval(timer)
  },[phase,visible])
  function request(name:string) {
    const next=requests.includes(name)?requests.filter(item=>item!==name):[...requests,name]
    setRequests(next)
    try{sessionStorage.setItem(requestKey,JSON.stringify(next))}catch{}
  }
  const scanning=phase==="scan"
  return <div className={css.paper}>
    <div className={css.kicker}><MapPin size={14}/> Sydney · Pilot recruitment</div>
    <h2>Find the first ten testers.</h2>
    <p className={css.lede}>Interview booked within ten days, with a career story to practise.</p>
    <section className={css.machine} aria-label="Sherlock profile scanner">
      <div className={css.counter}><small>{phase==="done"?"Shortlist ready":scanning?"Checking profiles":"Sherlock network"}</small>
        <strong>{(scanning||phase==="done"?checked:total).toLocaleString("en-AU")}</strong>
        <span>{scanning?"of 3,680 profiles":phase==="done"?"profiles checked":"demo profiles"}</span></div>
      <div className={css.press}><ScanPress capture={scanning && results.length ? String(results.length) : undefined} state={scanning && visible?"running":phase==="done"?"complete":"idle"}/></div>
      {scanning && <div className={css.liveMatches} aria-hidden="true"><span>Matched {results.length} / 10</span><div>{results.map(i=><img key={i} src={"/playground/jobpitch/portraits/"+(i+1)+".webp"} width="24" height="24" alt=""/>)}</div></div>}
      <div className={css.machineFoot}>{scanning?<><span key={checked}>{sample || "Opening directory"}</span><b>{Math.floor(100*checked/total)}%</b></>:phase==="done"?<><span>10 Sydney matches</span><button onClick={start}><RotateCcw size={13}/> Rescan</button></>:
        <><span>{phase==="error"?"Directory unavailable":phase==="loading"?"Opening directory…":"Sydney · Interview prep"}</span><button disabled={phase==="loading"} onClick={start}>Run scan <ArrowRight size={14}/></button></>}</div>
      <div className={css.track}><i style={{width:(checked/total*100)+"%"}}/></div>
    </section>
    {phase==="done" && <section className={css.matches}><header><h3>Top 10 participants</h3><small>Demo profiles · illustrative portraits</small></header>
      <ol>{results.map(i=>{const [name,role,brief,days]=cohort[i];const saved=requests.includes(name)
        return <li key={name}><img width="50" height="50" src={"/playground/jobpitch/portraits/"+(i+1)+".webp"} alt=""/>
        <div><strong>{name}</strong><span>{role} · Sydney</span><small>{brief} in {days} days</small></div>
        <button aria-label={(saved?"Cancel demo call request for ":"Request a call with ")+name} aria-pressed={saved} onClick={()=>request(name)}>{saved?<Check size={14}/>:<Phone size={14}/>} {saved?"Requested":"Request call"}</button></li>})}</ol>
      <p role="status">{requests.length} call {requests.length===1?"request":"requests"} saved in this demo.</p></section>}
  </div>
}
