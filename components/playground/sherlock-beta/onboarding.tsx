"use client"
import { useEffect,useRef,useState } from "react"
import Link from "next/link"
import sheet from "./onboarding.module.css"
import { errorText,sherlockFetch } from "@/lib/sherlock-beta/http"
import { contextSchema,type StartupContext } from "@/lib/sherlock-beta/contracts"
import { findIndustry, industryOptions } from "@/lib/playground/product-industries"
import { useFounderDemo } from "../founder-demo/workspace"
import styles from "./workspace.module.css"

type Field = [Exclude<keyof StartupContext,"connections">,string,("memo"|"url"|"industry"|"stage")?]
const steps:{title:string;fields:Field[]}[]=[
  {title:"About you",fields:[["founderName","Your name"],["role","Professional role"],["country","Country"],["city","City"],["timezone","Timezone"],["background","Professional background","memo"],["experience","Relevant experience","memo"]]},
  {title:"Your startup",fields:[["startupName","Startup name"],["website","Website or product URL","url"],["description","Product description","memo"],["industry","Industry","industry"],["subIndustry","Sub-industry"],["businessModel","Business model"],["customers","Target customers","memo"],["markets","Target markets"],["stage","Startup stage","stage"],["teamSize","Team size"],["maturity","Product maturity"],["competitors","Competitors","memo"]]},
  {title:"Your priorities",fields:[["challenges","Current challenges","memo"],["priorities","Your first research question","memo"],["acquisition","Customer acquisition objectives","memo"],["validation","Product validation needs","memo"],["expansion","Market expansion plans","memo"],["fundraising","Fundraising, if applicable","memo"]]},
  {title:"People you want to meet",fields:[]},
  {title:"Review and save",fields:[]},
]
const connections=["Pilot customers","Product testers","Industry experts","Technical experts","GTM specialists","Potential advisors","Strategic partners","Investors","Other"]
const defaults=contextSchema.parse({...Object.fromEntries(steps.flatMap(step=>step.fields.map(([name])=>[name,""]))),
  country:"Australia",timezone:"Australia/Sydney",connections:[]})

const coreFields = new Set<Field[0]>(["founderName","role","startupName","description","industry","customers","priorities"])
const requiredFields = new Set<Field[0]>(["founderName","startupName","description"])
const questions = ["Who’s building the startup?", "What are you building?", "What do you want to learn first?", "Who would you like to meet?", "Review your startup context"]

export function Onboarding({startupName="", firstQuestion="", founderName="", entry=false}:{
  startupName?:string; firstQuestion?:string; founderName?:string; entry?:boolean
}){
  const { founderIndustry } = useFounderDemo()
  const industryLabel = findIndustry(founderIndustry)?.label ?? ""
  const [value,setValue]=useState(()=>({...defaults,industry:industryLabel})),[step,setStep]=useState(0),[loaded,setLoaded]=useState(false)
  const [saved,setSaved]=useState(""),[problem,setProblem]=useState(""),[busy,setBusy]=useState(false)
  const wasComplete=useRef(false)
  const persisted=useRef(""),pending=useRef<Promise<unknown>>(Promise.resolve())
  const saveGeneration=useRef(0)
  useEffect(()=>{
    let ignore=false
    sherlockFetch<{data:StartupContext;completed:boolean}|null>("/context").then(result=>{
      if(ignore)return
      wasComplete.current = Boolean(result?.completed)
      const initial = result?.data ?? {...defaults,industry:industryLabel,startupName,founderName,priorities:firstQuestion}
      setValue(initial)
      persisted.current=JSON.stringify(initial)
      setLoaded(true)
    }).catch(error=>{if(!ignore)setProblem(errorText(error))})
    return ()=>{ignore=true}
  },[industryLabel,startupName,founderName,firstQuestion])
  useEffect(()=>{
    if(!loaded || busy || wasComplete.current || persisted.current===JSON.stringify(value))return
    const timer=setTimeout(()=>{
      const version=++saveGeneration.current
      setSaved("Saving…")
      pending.current=pending.current.catch(()=>{}).then(()=>sherlockFetch("/context",{data:value,completed:false}))
        .then(()=>{persisted.current=JSON.stringify(value);if(version===saveGeneration.current)setSaved("Draft saved")})
        .catch(error=>{if(version===saveGeneration.current){setSaved("");setProblem(errorText(error))}})
    },650)
    return ()=>clearTimeout(timer)
  },[loaded,value,busy])
  async function finish(){
    setBusy(true);setProblem("");saveGeneration.current++
    try{await pending.current;await sherlockFetch("/context",{data:value,completed:true});persisted.current=JSON.stringify(value);setLoaded(false);window.location.replace("/founder?workspace=mine")}
    catch(error){setProblem(errorText(error));setBusy(false)}
  }
  const current=steps[step]
  const setField=(key:Field[0],text:string)=>setValue(previous=>({...previous,[key]:text}))
  const review=step===steps.length-1
  function field([name,label,kind]:Field) {
    const required=requiredFields.has(name)
    return <label key={name}>{label}
      {kind==="memo"?<textarea value={value[name]} rows={2} required={required} onChange={e=>setField(name,e.target.value)}/>:
        <input list={kind==="industry"?"sherlock-industries":kind==="stage"?"sherlock-stages":name==="timezone"?"sherlock-timezones":undefined}
          value={value[name]} type={kind==="url"?"url":"text"} required={required} onChange={e=>setField(name,e.target.value)}/>}
    </label>
  }
  const optional=current.fields.filter(([name])=>!coreFields.has(name))
  return <section className={sheet.sheet}>
    <div className={sheet.step}><span>Startup context · {step+1} of {steps.length}</span><span role="status">{saved}</span></div>
    <progress aria-label="Startup setup progress" value={step+1} max={steps.length}/>
    <h1>{questions[step]}</h1>
    {problem&&<p className={styles.error} role="alert">{problem}</p>}
    {loaded&&<form className={styles.form} onSubmit={e=>{e.preventDefault();if(review)void finish();else setStep(step+1)}}>
      {current.fields.filter(([name])=>coreFields.has(name)).map(field)}
      {optional.length>0&&<details key={step}><summary>Additional details (optional)</summary>{optional.map(field)}</details>}
      <datalist id="sherlock-industries">{industryOptions.map(({id,label})=><option key={id} value={label}/>)}</datalist>
      <datalist id="sherlock-stages">{["Idea","Prototype","Pre-launch","Early customers","Growth"].map(item=><option key={item} value={item}/>)}</datalist>
      <datalist id="sherlock-timezones">{["Australia/Sydney","Australia/Melbourne","Australia/Brisbane","Australia/Perth","Europe/London","America/New_York","Asia/Kolkata"].map(item=><option key={item} value={item}/>)}</datalist>
      {step===3&&<div className={sheet.choices}>{connections.map(item=><label key={item}>
        <input type="checkbox" checked={value.connections.includes(item)} onChange={e=>setValue(prev=>({...prev,connections:e.target.checked?[...prev.connections,item]:prev.connections.filter(i=>i!==item)}))}/>{item}
      </label>)}</div>}
      {review&&<dl className={styles.reviewContext}>
        {steps.flatMap(group=>group.fields).filter(([name])=>value[name]).map(([name,label])=><div key={name}><dt>{label}</dt><dd>{value[name]}</dd></div>)}
        {value.connections.length>0&&<div><dt>Connection priorities</dt><dd>{value.connections.join(", ")}</dd></div>}
      </dl>}
      <div className={sheet.buttons}>
        {step>0&&<button type="button" onClick={()=>setStep(step-1)}>Back</button>}
        <button type="submit" disabled={busy}>{review?(busy?"Saving…":entry?"Open my workspace":"Save startup context"):"Continue"}</button>
      </div>
      {!entry&&<Link className={styles.textLink} href="/founder">Return to Dashboard</Link>}
    </form>}
  </section>
}
