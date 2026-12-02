"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight, Bookmark } from "lucide-react"
import { profileById } from "@/lib/playground/sherlock-recruitment"
import { founderDemoRoutes } from "@/lib/playground/routes"
import { useFounderDemo } from "./workspace"
import { NetworkDirectory, ProfileRow, type DirectoryPanel } from "./network-directory"
import { useSavedProfiles } from "./use-saved-profiles"
import css from "../medtech-dashboard.module.css"

export function SavedConnections() {
  const { product } = useFounderDemo()
  const { saved, toggle } = useSavedProfiles(product.id)
  const [panel, setPanel] = useState<DirectoryPanel | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const profiles = [...saved].reverse().flatMap(id => profileById.get(id) ?? [])
  function open(next: DirectoryPanel) {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setPanel(next)
  }
  function change(next: DirectoryPanel | null) {
    setPanel(next)
    if (!next) requestAnimationFrame(() => (opener.current?.isConnected ? opener.current : heading.current)?.focus())
  }
  return <section className={css.savedSection} id="saved-profiles" aria-labelledby="saved-profiles-title">
    <div className={css.savedHeader}>
      <span className={css.panelIcon}><Bookmark aria-hidden="true"/></span>
      <div><h2 id="saved-profiles-title" tabIndex={-1} ref={heading}>Saved profiles</h2>
        <p>{saved.size} saved for {product.name}</p></div>
      {profiles.length > 4 && <button type="button" onClick={() => open({view:"saved"})}>View all <ArrowRight size={14}/></button>}
    </div>
    {profiles.length ? <ul className={css.savedGrid}>{profiles.slice(0, 4).map(person =>
      <ProfileRow key={person.id} person={person} saved open={() => open({view:"saved", person})} call={() => open({view:"saved", person, call:true})} toggle={() => toggle(person.id)}/>
    )}</ul> : <div className={css.savedEmpty}><p>Bookmark a profile in Sherlock to keep it here.</p>
      <Link href={founderDemoRoutes.pilots}>Find people <ArrowRight size={14}/></Link></div>}
    {panel && <NetworkDirectory panel={panel} onChange={change} saved={saved} toggle={toggle} matches={[]}/>}
  </section>
}
