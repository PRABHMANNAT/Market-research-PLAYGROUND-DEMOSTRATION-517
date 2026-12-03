"use client"
import { useEffect,useState,type FormEvent } from "react"
import { errorText,sherlockFetch } from "@/lib/sherlock-beta/http"
import { statusLabel,transitions,type CalendarEntry,type Profile } from "@/lib/sherlock-beta/contracts"
import layout from "../founder-demo/founder-demo.module.css"
import styles from "./workspace.module.css"

type Row=Pick<CalendarEntry,"id"|"purpose"|"status"|"timezone">
type Request=Row & {
  startup:string; mode:string; topics:string; preferences:string; instructions:string; duration:number; alternatives:boolean; assignee:string|null; confirmed_profile:string|null; change_requested_at:string|null; change_preferences:string|null;
  pg_sherlock_call_candidates:Array<{profile:string;alternative:boolean;pg_sherlock_profiles:Profile}>;
  pg_sherlock_audit:Array<{from_status:Row["status"]|null;to_status:Row["status"];note:string;created_at:string}>;
  candidates:Array<{profile:Profile}>;
}
export function SherlockOperations(){
  const [rows,setRows]=useState<Row[]>([]),[selected,setSelected]=useState<Request|null>(null)
  const [id,setId]=useState(""),[status,setStatus]=useState<Row["status"]>("requested")
  const [problem,setProblem]=useState(""),[busy,setBusy]=useState(false)
  useEffect(()=>{sherlockFetch<Row[]>("/ops").then(setRows).catch(e=>setProblem(errorText(e)))},[])
  useEffect(()=>{
    if(!id){setSelected(null);return}
    let ignore=false
    sherlockFetch<Request>("/ops/"+id).then(item=>{if(!ignore){setSelected(item);setStatus(item.status)}})
      .catch(error=>{if(!ignore)setProblem(errorText(error))})
    return ()=>{ignore=true}
  },[id])
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(!selected||busy)return
    const fields=Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true);setProblem("")
    try{
      await sherlockFetch("/ops/"+selected.id,{expected:selected.status,status,note:fields.note,profile:fields.profile||null,
        startsAt:fields.startsAt||null,assignee:fields.assignee||undefined,meetSessionId:fields.meetSessionId||undefined,meetJoinUrl:fields.meetJoinUrl||undefined})
      const [updated,list]=await Promise.all([sherlockFetch<Request>("/ops/"+selected.id),sherlockFetch<Row[]>("/ops")])
      setSelected(updated);setStatus(updated.status);setRows(list)
    }catch(error){setProblem(errorText(error))}
    finally{setBusy(false)}
  }
  const candidates=selected?.pg_sherlock_call_candidates.map(item=>item.pg_sherlock_profiles)??[]
  const choices=new Map([...candidates,...(selected?.candidates.map(item=>item.profile)??[])].map(item=>[item.id,item]))
  return <>
    <div className={layout.pageHeading}><div><h1>Sherlock operations</h1><p>Review and fulfil call requests.</p></div></div>
    {problem&&<p className={styles.error} role="alert">{problem}</p>}
    <div className={layout.twoColumn}>
      <section className={layout.panel}><h2>Call requests</h2>
        {rows.length?<ul className={styles.calendarList}>{rows.map(row=><li key={row.id}>
          <button onClick={()=>{setProblem("");setSelected(null);setId(row.id)}} aria-current={row.id===id?"true":undefined}>{row.purpose}</button>
          <span>{statusLabel[row.status]}</span></li>)}</ul>:<p>No incoming requests.</p>}
      </section>
      {selected&&<section className={layout.panel}>
        <h2>{selected.purpose}</h2>
        <dl className={styles.reviewContext}>
          <div><dt>Startup</dt><dd>{selected.startup||"Workspace "+selected.id.slice(0,8)}</dd></div>
          <div><dt>Topics</dt><dd>{selected.topics}</dd></div>
          <div><dt>Preferences</dt><dd>{selected.preferences} · {selected.timezone} · {selected.duration} min</dd></div>
          <div><dt>Matching</dt><dd>{selected.mode} · {selected.alternatives?"Alternatives accepted":"Only chosen professionals"}</dd></div>
          {selected.instructions&&<div><dt>Instructions</dt><dd>{selected.instructions}</dd></div>}
        </dl>
        {candidates.length>0&&<ul className={styles.calendarList}>{candidates.map(person=><li key={person.id}><strong>{person.name}</strong><span>{person.role} · {person.organization}</span></li>)}</ul>}
        {selected.change_requested_at && <p><strong>Reschedule requested</strong> {selected.change_preferences}</p>}
        <form className={styles.form} key={selected.id+":"+selected.status} onSubmit={save}>
          <label>Status<select value={status} onChange={event=>setStatus(event.target.value as Row["status"])}>
            <option value={selected.status}>{statusLabel[selected.status]}</option>
            {(transitions[selected.status]??[]).filter(item=>item!==selected.status).map(item=><option key={item} value={item}>{statusLabel[item]}</option>)}
          </select></label>
          <label>Assign to operator by user ID<input name="assignee" defaultValue={selected.assignee??""}/></label>
          <label>Professional<select name="profile" defaultValue={selected.confirmed_profile??""}>
            <option value="">Choose a professional</option>
            {[...choices.values()].map(person=><option key={person.id} value={person.id}>{person.name} · {person.role}</option>)}
          </select></label>
          <label>Proposed or confirmed time with offset<input name="startsAt" placeholder="2027-01-15T09:00:00+11:00"/></label>
          {(status==="scheduled"||status==="rescheduled")&&<>
            <label>Playground Meet session ID <input name="meetSessionId"/></label>
            <label>Playground Meet join URL <input name="meetJoinUrl" type="url"/></label>
          </>}
          <label>Internal note<textarea rows={3} name="note" maxLength={2000}/></label>
          <button className={styles.action} disabled={busy}>{busy?"Saving…":"Save update"}</button>
        </form>
        <h3 className={styles.dashboardSubhead}>Request history</h3>
        <ul className={styles.calendarList}>{[...selected.pg_sherlock_audit].sort((a,b)=>b.created_at.localeCompare(a.created_at)).map((event,i)=><li key={event.created_at+i}>
          <strong>{statusLabel[event.to_status]}</strong><span>{new Date(event.created_at).toLocaleString()}</span>{event.note&&<p>{event.note}</p>}
        </li>)}</ul>
      </section>}
    </div>
  </>
}
