"use client"
import { useEffect, useRef, useState } from "react"
import { ArrowUp, ArrowUpRight, ChartNoAxesColumn, ClipboardCheck, FileText, History, Plus, Save, Search, UsersRound, X } from "lucide-react"
import { useFounderDemo } from "./workspace"
import "./crm-socrates.css"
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
 const [historyOpen,setHistoryOpen]=useState(false)
 const [history,setHistory]=useState<string[]>([])
 const [include,setInclude]=useState(true)
 const input=useRef<HTMLTextAreaElement>(null)
 const historyButton=useRef<HTMLButtonElement>(null)
 useEffect(()=>{try{setDraft(sessionStorage.getItem("socrates:draft:"+product.id)||"");setHistory(JSON.parse(sessionStorage.getItem("socrates:history:"+product.id)||"[]"))}catch{}setSaved(false)},[product.id])
 function save(){try{sessionStorage.setItem("socrates:draft:"+product.id,draft);setSaved(true)}catch{}}
 function send(){if(!draft.trim())return;const next=[draft.trim(),...history].slice(0,8);setHistory(next);try{sessionStorage.setItem("socrates:history:"+product.id,JSON.stringify(next))}catch{}onSubmit(draft.trim())}
 function closeHistory() {
   setHistoryOpen(false)
   historyButton.current?.focus()
 }

 function startNewChat() {
   setDraft("")
   setSaved(false)
   setHistoryOpen(false)
   input.current?.focus()
 }

 return <section className="pg-socrates">
   <div className="pg-socrates-body pg-atlas-panel">
     <header className="pg-atlas-toolbar">
       <button type="button" className="pg-socrates-new" onClick={startNewChat}>
         <Plus size={17} aria-hidden="true" /> New chat
       </button>
       <button
         ref={historyButton}
         type="button"
         className="pg-atlas-history-toggle"
         aria-expanded={historyOpen}
         aria-controls="atlas-history"
         onClick={() => setHistoryOpen(open => !open)}
       >
         <History size={16} aria-hidden="true" /> History
       </button>
     </header>

     <div className="pg-atlas-layout">
       <aside
         hidden={!historyOpen}
         id="atlas-history"
         className="pg-atlas-history"
         aria-labelledby="atlas-history-title"
         onKeyDown={event => { if (event.key === "Escape") closeHistory() }}
       >
         <header>
           <h2 id="atlas-history-title">Recent conversations</h2>
           <button type="button" className="pg-socrates-icon" aria-label="Close history" onClick={closeHistory}>
             <X size={16} aria-hidden="true" />
           </button>
         </header>
         {history.length > 0 ? (
           <ul>
             {history.map((text, index) => (
               <li key={index}>
                 <button type="button" onClick={() => {
                   setDraft(text)
                   setSaved(false)
                   setHistoryOpen(false)
                   input.current?.focus()
                 }}>
                   {text}
                   <ArrowUpRight size={14} aria-hidden="true" />
                 </button>
               </li>
             ))}
           </ul>
         ) : <p>Your conversations will appear here.</p>}
       </aside>

       <div className="pg-socrates-chat has-welcome">
         <div className="pg-socrates-scroll is-empty">
           <div className="pg-socrates-welcome">
             <div className="pg-atlas-identity">
               <SocratesWelcomeMark />
               <h1>Atlas<span>.</span></h1>
             </div>
             <h2>What are we building next?</h2>
             <p>Your product, market and next customers.</p>
 <div className="pg-socrates-prompts">{prompts.map(({title,description,icon:Icon,prompt},i)=><button key={title} aria-pressed={draft===(include?prompt.replace("our product",product.name).replace("our website",product.name+"’s website"):prompt)} onClick={()=>{setDraft(include?prompt.replace("our product",product.name).replace("our website",product.name+"’s website"):prompt);setSaved(false);input.current?.focus()}}>
 <span className={["is-lime","is-sand","is-sage","is-blue"][i]}><Icon size={19} strokeWidth={1.6}/></span><div className="pg-socrates-prompt-copy"><strong>{title}</strong><small>{description}</small></div><ArrowUpRight size={15}/></button>)}</div></div></div>
 <div className="pg-socrates-composer-area"><form className="pg-socrates-composer" onSubmit={e=>{e.preventDefault();send()}}><textarea ref={input} rows={2} value={draft} aria-label="Message Atlas" placeholder={"Ask Atlas anything about "+product.name+"..."} onChange={e=>{setDraft(e.target.value);setSaved(false)}} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}}/>
 <footer><div className="pg-socrates-composer-context"><button className="pg-socrates-save pg-product-context" type="button" aria-pressed={include} onClick={()=>setInclude(value=>!value)}><FileText size={15} strokeWidth={1.7}/> Product context</button></div><div><button className="pg-socrates-save" type="button" disabled={!draft.trim()} onClick={save}><Save size={15}/> {saved?"Draft saved":"Save draft"}</button><button className="pg-socrates-send" type="submit" disabled={!draft.trim()} aria-label="Send to Atlas"><ArrowUp size={19}/></button></div></footer></form>
 </div></div></div></div></section>
}