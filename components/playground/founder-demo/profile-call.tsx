"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, CalendarDays, Check, ChevronRight, Clock3, PhoneOutgoing } from "lucide-react"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { callParticipant } from "@/lib/playground/founder-demo"
import type { NetworkProfile } from "@/lib/playground/sherlock-recruitment"
import { useFounderDemo } from "./workspace"
import css from "./profile-call.module.css"

const slots = [
  { time: "10:00", label: "10:00 AM" },
  { time: "11:30", label: "11:30 AM" },
  { time: "14:00", label: "2:00 PM" },
  { time: "16:00", label: "4:00 PM" },
]

function localDay(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, "0")).join("-")
}

const dateFormat = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })

interface Props {
  person: NetworkProfile
  startWithDate?: boolean
  agenda?: string
  close: () => void
}

export function ProfileCall({ person, startWithDate = false, agenda, close }: Props) {
  const { state, dispatch } = useFounderDemo()
  const [addedSlot, setAddedSlot] = useState("")
  const upcoming = state.calls.filter(call => callParticipant(call).id === person.id && new Date(call.date + "T" + call.time).getTime() > Date.now())
  const planned = upcoming.find(call => call.date + "T" + call.time === addedSlot) ?? upcoming[0]
  const [scheduling, setScheduling] = useState<boolean>(startWithDate && !planned)
  const [date, setDate] = useState(() => localDay(1))
  const [time, setTime] = useState("")
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const status = useRef<HTMLDivElement>(null)
  const dateInput = useRef<HTMLInputElement>(null)
  const requested = state.callRequests.includes(person.id)

  useEffect(() => {
    if (submitted) status.current?.focus()
    else if (scheduling) dateInput.current?.focus()
  }, [submitted, scheduling])

  function unavailable(slot: string) {
    const start = new Date(date + "T" + slot).getTime()
    return !Number.isFinite(start) || start <= Date.now() || state.calls.some(call => call.date === date && call.time === slot)
  }

  function schedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!time || unavailable(time)) {
      setError("Choose an available time.")
      return
    }
    dispatch({ type: "plan-call", call: { date, time, specialistRole: person.role || "Network contact",
      participant: { id: person.id, name: person.name, avatar: person.avatar } } })
    setAddedSlot(date + "T" + time)
    setScheduling(false)
    setSubmitted(true)
  }

  return <div className={css.planner}>
    <header>
      <DialogTitle>Call with {person.name}</DialogTitle>
      <DialogDescription>{[person.role, person.company].filter(Boolean).join(" · ") || "Network contact"}</DialogDescription>
    </header>
    {agenda && <p className={css.agenda}>{agenda}</p>}
    {(planned || requested) && <div ref={status} role="status" tabIndex={-1} className={css.status}>
      <Check size={17} aria-hidden="true"/><div>
        <strong>{planned ? "Added to your calendar" : "Request saved in Connections"}</strong>
        <span>{planned ? dateFormat.format(new Date(planned.date + "T" + planned.time)) + " · 15 minutes" : "You can choose a time when you’re ready."}</span>
      </div>
    </div>}
    {scheduling ? <form className={css.form} onSubmit={schedule}>
      <label>Call date<input ref={dateInput} required type="date" value={date} min={localDay()} onChange={e => {setDate(e.target.value); setTime(""); setError("")}} /></label>
      <fieldset><legend>Start time <small>· Your local time</small></legend>
        <div className={css.slots}>{slots.map(slot => <label key={slot.time}>
          <input type="radio" name="call-slot" required disabled={unavailable(slot.time)} value={slot.time} checked={time === slot.time} onChange={() => {setTime(slot.time); setError("")}}/>
          <span>{slot.label}</span>
        </label>)}</div>
      </fieldset>
      {date && slots.every(slot => unavailable(slot.time)) && <p role="status">No times available. Choose another day.</p>}
      {error && <p role="alert">{error}</p>}
      <button className={css.primary} type="submit" disabled={!time || unavailable(time)}><CalendarDays size={16}/> Add to calendar</button>
    </form> : <div className={css.choices}>
      {!requested && !planned && <button type="button" onClick={() => {dispatch({type:"request-call", profileId:person.id}); setSubmitted(true)}}>
        <PhoneOutgoing size={19}/><span><strong>Request a call</strong><small>Keep a request in Connections for follow-up.</small></span><ChevronRight size={16}/>
      </button>}
      <button type="button" onClick={() => {setTime(""); setError(""); setScheduling(true); setSubmitted(false)}}>
        <CalendarDays size={19}/><span><strong>{planned ? "Schedule another call" : "Set up a call"}</strong><small>Choose a time for a 15-minute conversation.</small></span><ChevronRight size={16}/>
      </button>
    </div>}
    <footer className={css.footer}><span><Clock3 size={13} aria-hidden="true"/> Demo agenda only</span>
      {(planned || requested) && <Link href="/founder/connections#calls" onClick={close}>View in Connections <ArrowRight size={14}/></Link>}
    </footer>
  </div>
}
