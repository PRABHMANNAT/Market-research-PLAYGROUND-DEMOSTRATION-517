"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { people, offers, signal, decision } from "@/lib/playground/jobpitch"
import { campaignHref } from "@/lib/playground/founder-demo"
import { SectionHeading } from "./ui"
import styles from "./founder-demo.module.css"

export function JobPitchOffer() {
  const [price,setPrice] = useState<number>(19)
  const responses = people.map(person=>({...person, outcome:signal(person.limit,price)}))
  const accepted = responses.filter(item=>item.outcome==="Join pilot").length
  const verdict = decision(responses.length,accepted,responses.filter(item=>item.outcome==="Change offer").length)
  return <section className={styles.panel} aria-label="Interview pack pricing">
    <SectionHeading title="Interview pack pricing" description="Compare scripted responses to a one-off offer. The saved interview campaign tested $19."/>
    <label className={styles.field}>Sample offer<select value={price} onChange={event=>setPrice(Number(event.target.value))}>
      {offers.map(value=><option key={value} value={value}>${value} per pack</option>)}
    </select></label>
    <ul className={styles.watchList}>{responses.map(person=><li key={person.id}><div className={styles.watchHeader}>
      <div><h3>{person.name}</h3><p>{person.role} · {person.outcome}</p></div>
    </div></li>)}</ul>
    <div aria-live="polite"><h3>{verdict.title}</h3><p>{accepted} of 3 accepted. {verdict.next}</p></div>
    <Link className={styles.textButton} href={campaignHref("jp-offer")}>Review interview campaign <ArrowRight size={15}/></Link>
  </section>
}
