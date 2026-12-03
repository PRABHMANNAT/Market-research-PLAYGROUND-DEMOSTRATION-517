"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, List, Video } from "lucide-react"
import { PersonAvatar } from "@/components/playground/person-avatar"
import { callParticipant } from "@/lib/playground/founder-demo"
import { candidates, demoScanTesters, specialists } from "@/lib/playground/founder-demo-fixtures"
import { founderDemoRoutes } from "@/lib/playground/routes"
import { useFounderDemo } from "./workspace"
import board from "./overview.module.css"

const todayFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" })
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" })
const dayFormat = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
const shortDayFormat = new Intl.DateTimeFormat("en-AU", { weekday: "short", month: "short", day: "numeric" })
const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" })
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const
const meetUrl = "https://playground-meet.vercel.app/"

const sampleMeetings = [
  { time: "09:00", title: "Prototype setup review", ...demoScanTesters[0], role: demoScanTesters[0].background },
  { time: "15:00", title: "Pilot readiness call", ...candidates[0] },
] as const

function dayKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-")
}

function useToday() {
  const [today, setToday] = useState<Date | null>(null)
  useEffect(() => setToday(new Date()), [])
  return today
}

export function DashboardDate() {
  const today = useToday()
  return <p className={board.date}>{today && <time dateTime={dayKey(today)}>{todayFormat.format(today)}</time>}</p>
}

type CalendarPreview = {
  meeting: { date: string; time: string; title: string; name: string; role: string; avatar?: string }
  pending: Array<{ id: string; name: string; role: string }>
}

export function DashboardCalendar({ preview }: { preview?: CalendarPreview } = {}) {
  const { state, product } = useFounderDemo()
  const today = useToday()
  const [selected, setSelected] = useState<Date | null>(null)
  const [view, setView] = useState<"agenda" | "month">("agenda")
  const [monthStart, setMonthStart] = useState<Date | null>(null)
  const date = monthStart ?? (preview ? new Date(preview.meeting.date + "T00:00") : today)
  if (!date || !today) {
    return <section className={board.card} aria-label="Calendar">
      <header className={board.head}><h2>Calendar</h2></header>
    </section>
  }

  const year = date.getFullYear()
  const month = date.getMonth()
  const first = new Date(year, month, 1)
  const pad = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const gridDays = Array.from({ length: Math.ceil((pad + daysInMonth) / 7) * 7 }, (_, index) =>
    new Date(year, month, 1 - pad + index))
  const selectedKey = dayKey(selected ?? today)
  const todayKey = dayKey(today)
  const tomorrow = dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1))
  const planned = state.calls.map((call) => {
    const participant = callParticipant(call)
    const specialist = specialists.find(({ avatar }) => avatar === participant.id)
    return {
      date: call.date, time: call.time, title: specialist?.topic ?? "Expert introduction",
      name: participant.name, avatar: participant.avatar, role: call.specialistRole,
    }
  })
  const agenda = product.audience === "career" ? [
    {time:"09:30", title:"Career story rehearsal", name:"Mina Patel",role:"Operations lead",avatar:"vibrent_1"},
    {time:"14:00", title:"Interview pack pilot review", name:"Ada Chen",role:"Independent consultant",avatar:"vibrent_9"}
  ] : product.audience === "hiring" ? [
    {time:"09:30", title:"Interview scorecard walkthrough", name:"Nia Ellis", role:"Talent operations lead", avatar:"vibrent_4"},
    {time:"14:30", title:"Panel debrief review", name:"Ari Cole", role:"Hiring manager", avatar:"vibrent_9"}
  ] : sampleMeetings
  const meetings = preview ? [preview.meeting] : [...agenda.map((meeting) => ({ ...meeting, date: tomorrow })), ...planned]
  const entries = meetings
    .filter((meeting) => selected ? meeting.date === selectedKey : Boolean(preview) || new Date(`${meeting.date}T${meeting.time}`) >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const pending = !selected ? preview?.pending ?? [] : []
  const callHref = founderDemoRoutes.connections + (preview ? "" : product.audience === "hiring" ? "#calls" : "#experts")

  function moveMonth(amount: number) {
    setMonthStart(new Date(year, month + amount, 1))
  }

  return (
    <section className={board.card} aria-label="Calendar">
      <header className={board.head}>
        <h2>Calendar</h2>
        <div className={board.switcher} role="group" aria-label="Calendar view">
          <button type="button" aria-pressed={view === "agenda"} onClick={() => setView("agenda")}><List size={14} />Agenda</button>
          <button type="button" aria-pressed={view === "month"} onClick={() => setView("month")}><CalendarDays size={14} />Month</button>
        </div>
      </header>
      {view === "month" ? <div className={board.month}>
        <div className={board.monthNav}>
          <h3 aria-live="polite">{monthFormat.format(date)}</h3>
          <button type="button" onClick={() => { setMonthStart(preview ? today : null); setSelected(today) }}>Today</button>
          <button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month"><ChevronLeft size={16} /></button>
          <button type="button" onClick={() => moveMonth(1)} aria-label="Next month"><ChevronRight size={16} /></button>
        </div>
        <div className={board.days}>
          {weekdays.map(day => <span key={day}>{day}</span>)}
          {gridDays.map(day => {
            const key = dayKey(day)
            const hasEvent = meetings.some(meeting => meeting.date === key)
            return <button key={key} type="button" data-outside={day.getMonth() !== month} data-events={hasEvent}
              aria-label={dayFormat.format(day) + (hasEvent ? ", agenda items" : "")} aria-current={key === todayKey ? "date" : undefined}
              aria-pressed={key === selectedKey} onClick={() => { setSelected(day); setMonthStart(day); setView("agenda") }}>{day.getDate()}</button>
          })}
        </div>
      </div> : <div className={board.agenda}>
        <div className={board.agendaTitle}>
          <h3 aria-live="polite">{selected ? shortDayFormat.format(selected) : "Upcoming meetings"}</h3>
          {selected && <button type="button" onClick={() => setSelected(null)}>Show upcoming</button>}
        </div>
        {entries.length || pending.length ? <ul className={board.meetings}>
          {entries.map(({ date: day, time, title, name, role, avatar }, index) => {
            const dateTime = day + "T" + time
            const start = new Date(dateTime)
            return <li key={dateTime + title}>
              {!selected && day !== entries[index - 1]?.date && <p className={board.meetingDate}>{shortDayFormat.format(start)}</p>}
              <Link href={preview ? callHref : meetUrl}>
                <time dateTime={dateTime}>{timeFormat.format(start)}</time>
                <div><strong>{title}</strong><small>{name} · {role}</small></div>
                <PersonAvatar avatar={avatar} size={32} /><ArrowUpRight size={14} aria-hidden="true" />
                <span className="sr-only">{preview ? "Open demo connections" : "Open in Playground Meet"}</span>
              </Link>
            </li>
          })}
          {pending.map(person => <li key={person.id}>
            <Link href={callHref}>
              <span aria-hidden="true" />
              <div><strong>{person.name}</strong><small>{person.role} · Call request pending</small></div>
              <PersonAvatar size={32} /><ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </li>)}
        </ul> : <p className={board.noMeetings}>{selected ? "No meetings scheduled for this day." : "No upcoming meetings."}</p>}
      </div>}
      <footer className={board.calendarFoot}>
        <span><Video size={15} />{preview ? "Demo calendar" : "Playground Meet"}</span>
        <Link href={callHref}>{preview ? "Open connections" : "Plan a call"} <ArrowRight size={14} /></Link>
      </footer>
    </section>
  )
}
