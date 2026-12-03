"use client"
import { useEffect, useRef, useState } from "react"
import { ArrowUp, ArrowUpRight, ChartNoAxesColumn, ClipboardCheck, FileText, History, PanelRight, Plus, Save, Search, UsersRound } from "lucide-react"
import { useFounderDemo } from "./workspace"
import "./crm-socrates.css"
import { SocratesLogo } from "./crm-socrates-logo"
import { SocratesWelcomeMark } from "./crm-socrates-welcome"

const prompts=[
 {title:"Explore the market",description:"Competitors, pricing & opportunities",icon:ChartNoAxesColumn,prompt:"Who competes with our product, and where is the opportunity?"},
 {title:"Validate an idea",description:"Assumptions worth testing first",icon:ClipboardCheck,prompt:"Which assumption should we test before building the next feature?"},
 {title:"Find pilot users",description:"People who could become customers",icon:UsersRound,prompt:"Find pilot users who would try our product in their daily work."},
 {title:"Review the website",description:"First impressions, trust & usability",icon:Search,prompt:"Scan our website for usability and privacy issues."},
]
export function SocratesHome({onSubmit}:{onSubmit:(text:string)=>void}){
 const {product}=useFounderDemo()
 const [draft,setDraft]=useState("")
 const [saved,setSaved]=useState(false)
 const [tray,setTray]=useState<"history"|null>(null)
 const [history,setHistory]=useState<string[]>([])
 const [include,setInclude]=useState(true)
 const [statusOpen,setStatusOpen]=useState(false)
 const input=useRef<HTMLTextAreaElement>(null)
 useEffect(()=>{try{setDraft(sessionStorage.getItem("socrates:draft:"+product.id)||"");setHistory(JSON.parse(sessionStorage.getItem("socrates:history:"+product.id)||"[]"))}catch{}setSaved(false)},[product.id])
 function save(){try{sessionStorage.setItem("socrates:draft:"+product.id,draft);setSaved(true)}catch{}}
 function send(){if(!draft.trim())return;const next=[draft.trim(),...history].slice(0,8);setHistory(next);try{sessionStorage.setItem("socrates:history:"+product.id,JSON.stringify(next))}catch{}onSubmit(draft.trim())}
 return <section className="pg-socrates">
 <header className="pg-socrates-header"><div className="pg-socrates-brand"><span className="pg-socrates-brand-icon"><span className="compass-header-motion"><SocratesLogo size={18}/></span></span><h1>Atlas<span>.</span></h1></div><div className="pg-socrates-header-actions">
 <div className="pg-socrates-status-wrap"><button type="button" className="pg-socrates-status" aria-expanded={statusOpen} onClick={()=>setStatusOpen(!statusOpen)}><span/> Preview</button>{statusOpen && <div className="pg-socrates-status-detail"><strong>Workspace preview</strong><p>Explore scripted founder workflows and save drafts in this browser.</p><button onClick={()=>setStatusOpen(false)}>Close</button></div>}</div>
 <button className="pg-socrates-icon" aria-label="Conversation history" aria-expanded={tray==="history"} onClick={()=>setTray(tray==="history"?null:"history")}><History size={19}/></button>
 <button className="pg-socrates-icon" aria-label="Workspace sources" aria-pressed={include} onClick={()=>{setInclude(value=>!value);input.current?.focus()}}><PanelRight size={19}/></button>
 <button className="pg-socrates-new" onClick={()=>{setDraft("");setTray(null);setSaved(false);input.current?.focus()}}><Plus size={18}/> New chat</button></div></header>
 {tray==="history" && <aside className="pg-socrates-tray"><strong>Recent conversations</strong>{history.length?history.map((text,i)=><button key={i} onClick={()=>{setDraft(text);setTray(null)}}>{text}<ArrowUpRight size={14}/></button>):<p>Your conversations will appear here.</p>}</aside>}
 <div className="pg-socrates-body"><div className="pg-socrates-chat has-welcome"><div className="pg-socrates-scroll is-empty">
 <div className="pg-socrates-welcome"><SocratesWelcomeMark/><h2>What are we building next?</h2><p>Your product, market and next customers.</p>
 <div className="pg-socrates-prompts">{prompts.map(({title,description,icon:Icon,prompt},i)=><button key={title} aria-pressed={draft===(include?prompt.replace("our product",product.name).replace("our website",product.name+"’s website"):prompt)} onClick={()=>{setDraft(include?prompt.replace("our product",product.name).replace("our website",product.name+"’s website"):prompt);setSaved(false);input.current?.focus()}}>
 <span className={["is-lime","is-sand","is-sage","is-blue"][i]}><Icon size={19} strokeWidth={1.6}/></span><div className="pg-socrates-prompt-copy"><strong>{title}</strong><small>{description}</small></div><ArrowUpRight size={15}/></button>)}</div></div></div>
 <div className="pg-socrates-composer-area"><form className="pg-socrates-composer" onSubmit={e=>{e.preventDefault();send()}}><textarea ref={input} rows={2} value={draft} aria-label="Message Atlas" placeholder={"Ask Atlas anything about "+product.name+"..."} onChange={e=>{setDraft(e.target.value);setSaved(false)}} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}}/>
 <footer><div className="pg-socrates-composer-context"><button className="pg-socrates-save pg-product-context" type="button" aria-pressed={include} onClick={()=>setInclude(value=>!value)}><FileText size={14}/> Product context</button></div><div><button className="pg-socrates-save" type="button" disabled={!draft.trim()} onClick={save}><Save size={15}/> {saved?"Draft saved":"Save draft"}</button><button className="pg-socrates-send" type="submit" disabled={!draft.trim()} aria-label="Send to Atlas"><ArrowUp size={19}/></button></div></footer></form>
 <p className="pg-socrates-composer-note">Start with a question. Turn the evidence into your next product decision.</p>
 </div></div></div></section>
}