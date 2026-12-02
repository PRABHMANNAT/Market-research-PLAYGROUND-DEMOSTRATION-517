"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronLeft, ChevronRight, MapPin, Phone, Search } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { PersonAvatar } from "../person-avatar"
import { filterProfiles, profileById, type NetworkProfile } from "@/lib/playground/sherlock-recruitment"
import { ProfileCall } from "./profile-call"
import css from "./sherlock-recruitment.module.css"

export type DirectoryPanel = { view: "saved" | "matches"; person?: NetworkProfile; call?: boolean }
const colors = [["#d6ece0","#315746"],["#ecdccd","#634832"],["#e3def0","#4e4567"],["#dce8bc","#45532a"],["#dbe8f0","#3b5464"],["#f2dfbd","#604d31"]]
export function ProfileBadge({ person }: { person: NetworkProfile }) {
  if (person.avatar) return <PersonAvatar avatar={person.avatar} size={38}/>
  const initials = person.name.match(/[\p{L}\p{N}]+/gu) ?? ["?"]
  const [background,color] = colors[Array.from(person.id).reduce((sum,c) => sum+c.charCodeAt(0),0)%colors.length]
  return <span aria-hidden="true" className={css.monogram} style={{background, color}}>{(Array.from(initials[0])[0] + (initials.length>1 ? Array.from(initials[initials.length-1])[0] : "")).toUpperCase()}</span>
}
export function ProfileRow({ person, reason, saved, open, call, toggle }: { person: NetworkProfile; reason?: string; saved: boolean; open: () => void; call: () => void; toggle: () => void }) {
  return <li className={css.personRow}><button type="button" className={css.personButton} onClick={open}>
    <ProfileBadge person={person}/><span><strong>{person.name}</strong><small>{[person.role, person.company].filter(Boolean).join(" · ") || "Network contact"}</small>
    {reason && <em>{reason}</em>}</span>
  </button>
    <button type="button" className={css.callAction} aria-label={`Call options for ${person.name}`} onClick={call}><Phone size={14} aria-hidden="true"/> Call</button>
    <button type="button" className={css.bookmark} title={saved ? "Remove from Connections" : "Save to Connections"} aria-label={(saved ? "Remove " : "Save ") + person.name} aria-pressed={saved} onClick={toggle}>
    <Bookmark size={16} fill={saved ? "currentColor" : "none"}/></button></li>
}

const titles = { saved: "Saved profiles", matches: "Matched profiles" }
export function NetworkDirectory({ panel, onChange, saved, toggle, matches }: { panel: DirectoryPanel; onChange: (panel: DirectoryPanel|null)=>void; saved: Set<string>; toggle: (id:string)=>void; matches: NetworkProfile[] }) {
  const [query,setQuery] = useState("")
  const [page,setPage] = useState(0)
  const profiles = useMemo(() => {
    const people = panel.view === "matches" ? matches : [...saved].reverse().flatMap(id => profileById.get(id) ?? [])
    return filterProfiles(people, query)
  }, [query, panel.view, saved, matches])
  const current = Math.min(page, Math.max(0, Math.ceil(profiles.length/12)-1))
  const person = panel.person
  return <Dialog open onOpenChange={open=>{ if (!open) onChange(null) }}><DialogContent className={css.dialog}>
    {person && panel.call ? <ProfileCall key={person.id} person={person} close={() => onChange(null)}/> : person ? <>
      <button type="button" className={css.back} onClick={()=>onChange({view:panel.view})}><ArrowLeft size={14}/>{titles[panel.view]}</button>
      <div className={css.detailHead}><ProfileBadge person={person}/><div><DialogTitle>{person.name}</DialogTitle>
        <DialogDescription>{person.role || "Network contact"}</DialogDescription></div></div>
      <dl className={css.record}>
        {person.company && <div><dt>Organisation</dt><dd>{person.company}</dd></div>}
        {person.city && <div><dt>Location</dt><dd><MapPin size={14}/>{person.city}</dd></div>}
        {person.expertise && <div><dt>Experience</dt><dd>{person.expertise}</dd></div>}
      </dl>
      <div className={css.detailActions}>
        <button type="button" className={css.saveAction} onClick={() => onChange({...panel, call:true})}><Phone size={15}/> Call options</button>
        <button type="button" className={css.saveAction} aria-pressed={saved.has(person.id)} onClick={()=>toggle(person.id)}>
        {saved.has(person.id) ? <Check size={15}/> : <Bookmark size={15}/>} {saved.has(person.id) ? "Saved in Connections" : "Save to Connections"}</button>
        {saved.has(person.id) && panel.view === "matches" && !person.href && <Link href="/founder/connections#saved-profiles">View in Connections <ArrowRight size={14}/></Link>}
        {person.href && person.action !== "Plan a call" && <Link href={person.href}>{person.action}<ArrowRight size={14}/></Link>}</div>
    </> : <>
      <div><DialogTitle>{titles[panel.view]}</DialogTitle><DialogDescription>{profiles.length.toLocaleString("en-AU")} {profiles.length===1?"profile":"profiles"}</DialogDescription></div>
      <label className={css.lookup}><Search size={16}/><input aria-label="Search profiles" placeholder="Search name, role or company" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/></label>
      <ul className={css.directoryRows}>{profiles.slice(current*12,(current+1)*12).map(p=><ProfileRow key={p.id} person={p} saved={saved.has(p.id)} open={()=>onChange({...panel, person:p})} call={()=>onChange({...panel, person:p, call:true})} toggle={()=>toggle(p.id)}/>)}</ul>
      {!profiles.length && <p className={css.empty}>{panel.view==="saved" && !query ? "Save a profile using the bookmark beside its name." : "No profiles match this search."}</p>}
      {profiles.length>12 && <div className={css.pagination}><span>Page {current+1} of {Math.ceil(profiles.length/12)}</span>
        <button aria-label="Previous page" disabled={!current} onClick={()=>setPage(current-1)}><ChevronLeft size={16}/></button>
        <button aria-label="Next page" disabled={(current+1)*12>=profiles.length} onClick={()=>setPage(current+1)}><ChevronRight size={16}/></button></div>}
    </>}
  </DialogContent></Dialog>
}
