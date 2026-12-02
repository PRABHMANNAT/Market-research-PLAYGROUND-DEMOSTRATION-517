"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, BookOpen, Search } from "lucide-react"
import { marketCases } from "@/lib/playground/market-research"
import { campaignHref } from "@/lib/playground/founder-demo"
import { useFounderDemo } from "./workspace"
import css from "./research-desk.module.css"

export function ResearchDesk() {
  const {product, dispatch} = useFounderDemo()
  const cases = marketCases(product.audience)
  const [compare, setCompare] = useState(false)
  const [query, setQuery] = useState("")
  const params = useSearchParams()
  const [selected, select] = useState(params.get("company") ?? cases[0].name)
  const matches = cases.filter(item => (item.name + " " + item.category + " " + item.observation).toLowerCase().includes(query.trim().toLowerCase()))
  const item = matches.find(item => item.name === selected) ?? matches[0]
  const campaignId = item && product.id + "-research-" + item.name.toLowerCase()
  const draft = product.campaigns.find(c => c.id === campaignId)

  return <section className={css.desk} aria-label="Company research">
    <div className={css.index}>
      <h2>Company index</h2>
      <label className={css.search}><Search size={16}/><input aria-label="Search company research" placeholder="Find a company or topic" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      {item && <label className={css.mobileCompany}>Company<select aria-label="Company" value={item.name} onChange={e=>select(e.target.value)}>
        {matches.map(entry=><option key={entry.name}>{entry.name}</option>)}
      </select></label>}
      {matches.map(entry=><button key={entry.name} type="button" aria-pressed={entry===item} onClick={()=>select(entry.name)}>
        <span><strong>{entry.name}</strong><small>{entry.category}</small></span><ArrowRight size={15}/>
      </button>)}
      {!item && <p>No companies match your search. <button onClick={()=>setQuery("")}>Clear search</button></p>}
    </div>
    {item && <article className={css.sheet}>
      <header><div><small>{item.category}</small><h2>{item.name}</h2></div><BookOpen size={24}/></header>
      <h3>Market observation</h3><p>{item.observation}</p>
      <a href={item.url} target="_blank" rel="noreferrer">Company source <ArrowUpRight size={13}/></a>
      <button type="button" className={css.compare} aria-expanded={compare} onClick={()=>setCompare(!compare)}>{compare ? "Hide comparison" : "Compare market positioning"}</button>
      {compare && <dl className={css.comparison}>{cases.map(entry=><div key={entry.name}>
        <dt>{entry.name}</dt><dd>{entry.observation} <a href={entry.url} target="_blank" rel="noreferrer" aria-label={"Source for " + entry.name}><ArrowUpRight size={14}/></a></dd>
      </div>)}</dl>}
      <div className={css.question}><h3>Question for your pilot</h3><p>{item.question}</p></div>
      {draft ? <Link className={css.action} href={campaignHref(draft.id)}>Open research campaign <ArrowRight size={16}/></Link> :
        <button className={css.action} onClick={()=>dispatch({type:"save-campaign", productId:product.id, id:campaignId,
          campaign:{name:item.name + " research interviews", audience:product.audience, method:"interview", assumption:item.question, target:25}})}>Draft interview campaign <ArrowRight size={16}/></button>}
    </article>}
  </section>
}
