"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import { ArrowRight, ChevronsRight, Focus, ListFilter, Maximize2, Minimize2, MessagesSquare, Play, RotateCcw, ScanLine } from "lucide-react"
import { directory, matchAt, type NetworkProfile, type ProfileMatch, type ProfileQuery } from "@/lib/playground/sherlock-recruitment"
import { ScanPress } from "./scan-press"
import { ProfileBadge, ProfileRow } from "./network-directory"
import css from "./sherlock-recruitment.module.css"

type Snapshot = { query: ProfileQuery | null; count: number; matches: ProfileMatch[]; hits: number; capture: ProfileMatch | null }
const empty: Snapshot = { query: null, count: 0, matches: [], hits: 0, capture: null }
const duration = 6100
const format = (n: number) => n.toLocaleString("en-AU")

export function useDirectoryScan(query: ProfileQuery | null, animate: boolean, runNumber: number) {
  const [snapshot, setSnapshot] = useState<Snapshot>(empty)
  const cursor = useRef(0)

  useEffect(() => {
    cursor.current = 0
    if (!query) { setSnapshot(empty); return }
    const matches: ProfileMatch[] = []
    let strongest: ProfileMatch | null = null
    let captured: ProfileMatch | null = null
    let capturedAt = 0
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const started = performance.now()
    let visited = 0, frame = 0, lastUpdate = 0

    const advance = (now: number) => {
      const time = animate && !reduced.matches ? Math.max(0, Math.min(1, (now - started) / duration)) : 1
      // Ease into and out of the full directory so the first and last names are legible.
      const fraction = time < .5 ? 4 * time ** 3 : 1 - 4 * (1 - time) ** 3
      cursor.current = directory.length * fraction
      const target = Math.floor(cursor.current)
      for (; visited < target; visited++) {
        const result = matchAt(visited, query)
        if (result) {
          matches.push(result)
          if (!strongest || result.score > strongest.score) strongest = result
        }
      }
      const done = visited === directory.length
      if (done) matches.sort((a, b) => b.score - a.score || a.person.name.localeCompare(b.person.name))
      if (done || now - lastUpdate >= 90) {
        if (strongest && (!captured || now - capturedAt >= 850) && strongest !== captured) {
          captured = strongest
          capturedAt = now
        }
        setSnapshot({ query, count: visited, hits: matches.length, matches: done ? matches : [], capture: done ? matches[0] ?? null : captured })
        lastUpdate = now
      }
      if (!done) frame = requestAnimationFrame(advance)
    }
    advance(started)
    return () => cancelAnimationFrame(frame)
  }, [query, animate, runNumber])
  return { ...(snapshot.query === query ? snapshot : empty), cursor }
}

// Only draw the rows inside the lens. The cursor and matcher use the same directory order.
function ProfileReel({ cursor }: { cursor: RefObject<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext("2d")
    if (!element || !ctx) return
    const rowHeight = 54
    const font = getComputedStyle(element).fontFamily
    let width = 0, height = 0, frame = 0, lastOffset = -1
    const resize = () => {
      const box = element.getBoundingClientRect()
      width = Math.round(box.width)
      height = Math.round(box.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      element.width = Math.round(width * dpr)
      element.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      lastOffset = -1
    }
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    resize()
    const draw = () => {
      const offset = Math.min(cursor.current * rowHeight, Math.max(0, directory.length * rowHeight - height))
      if (offset !== lastOffset && width && height) {
        const pen = ctx
        pen.clearRect(0, 0, width, height)
        const first = Math.floor(offset / rowHeight)
        const end = Math.min(directory.length, first + Math.ceil(height / rowHeight) + 1)
        for (let i = first; i < end; i++) {
          const y = i * rowHeight - offset
          const p = directory[i]
          const inGate = Math.abs(y + rowHeight / 2 - height * .45) < rowHeight / 2
          pen.globalAlpha = inGate ? 1 : .72
          pen.fillStyle = inGate ? "#d7efa1" : "#91ab9a"
          pen.font = "11px ui-monospace, Consolas, monospace"
          pen.fillText(String(i + 1).padStart(4, "0"), 4, y + 31)
          pen.fillStyle = inGate ? "#d6eaa6" : "#476052"
          pen.beginPath()
          pen.roundRect(45, y + 12, 29, 29, 6)
          pen.fill()
          pen.fillStyle = inGate ? "#283e2d" : "#d1ddc8"
          pen.font = "600 11px " + font
          const initials = p.name.match(/[\p{L}\p{N}]+/gu) ?? ["?"]
          pen.fillText((initials[0][0] + (initials.length > 1 ? initials[initials.length-1][0] : "")).toUpperCase(), 51, y + 31)
          pen.save()
          pen.beginPath()
          pen.rect(85, y, width - 100, rowHeight)
          pen.clip()
          pen.fillStyle = "#eff3e7"
          pen.font = "600 14px " + font
          pen.fillText(p.name, 85, y + 22)
          pen.fillStyle = "#b9cabe"
          pen.font = "12px " + font
          pen.fillText([p.role, p.company].filter(Boolean).join(" · ") || "Network contact", 85, y + 39)
          pen.restore()
          pen.fillStyle = "#3d5347"
          pen.fillRect(0, Math.round(y + rowHeight - 1), width, 1)
        }
        ctx.globalAlpha = 1
        lastOffset = offset
      }
      frame = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [cursor])
  return <div className={css.reel} aria-hidden="true"><canvas ref={canvas}/><i className={css.scanGate}/></div>
}

type ExplorerProps = {
  scan: ReturnType<typeof useDirectoryScan>; running: boolean; ready: boolean; title: string; city?: string
  skip: () => void; replay: () => void; saved: Set<string>; toggle: (id: string) => void; open: (person?: NetworkProfile, call?: boolean) => void
  back: () => void; example?: () => void; expanded: boolean; expand: () => void
}
export function ProfileExplorer({ scan, running, ready, title, city, skip, replay, saved, toggle, open, back, example, expanded, expand }: ExplorerProps) {
  const percentage = Math.floor(100 * scan.count / directory.length)
  const capture = scan.capture
  const state = ready ? "complete" : running ? "running" : "idle"
  const reviewedCount = format(scan.count)
  const directoryCount = format(directory.length)
  const caption = ready ? format(scan.hits) + (scan.hits === 1 ? " match" : " matches") + (city ? " in " + city : " for your brief") :
    running ? "Checking roles and experience" : "Ready for your brief"
  return <section className={css.preview} aria-label="Profile scanner" data-state={state} data-live={running || undefined}>
    <header className={css.explorerHead}>
      <div className={css.explorerTop}><span><ScanLine size={16}/> Profile scanner</span>
        <div className={css.scannerControls}><span className={css.scanStatus}><i/>{ready ? "Complete" : running ? "Scanning" : "Standby"}</span>
          <button type="button" onClick={expand} aria-pressed={expanded} aria-label={expanded ? "Exit full screen" : "Enter full screen"} title={expanded ? "Exit full screen" : "Enter full screen"}>
            {expanded ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}</button></div></div>
      <div className={css.heroBody}>
        <div className={css.scannerTitle}>
          <h2><strong>{directoryCount}</strong> profiles</h2>
          <p>{running ? "Comparing roles and experience with your brief." : "Search the profile directory against your brief."}</p>
        </div>
        <div className={css.pressArt}><ScanPress state={state} capture={capture?.person.id}/></div>
      </div>
      {!ready && <section className={css.coverage} aria-label="Demo coverage">
        <h3>Demo coverage targets</h3>
        <dl>
          <div><dt>Startups</dt><dd>300,000</dd></div>
          <div><dt>People</dt><dd>10,780</dd></div>
        </dl>
      </section>}
    </header>
    <div className={css.explorerBar}>
      <div><ListFilter size={15}/><h3>{ready ? title : running ? "Scanning profiles" : "Recruitment brief"}</h3></div>
      {running ? <button onClick={skip}>Show results <ChevronsRight size={15}/></button> :
        ready ? <button onClick={()=>open()}>All matches <ArrowRight size={14}/></button> :
        example ? <button onClick={example}><Play size={13}/> Run example</button> : <button onClick={back}>Continue brief <ArrowRight size={14}/></button>}
    </div>
    <div className={css.progress} aria-hidden="true"><i style={{transform:`scaleX(${percentage/100})`}}/></div>
    <p className="sr-only" role="status">{caption}</p>
    {running && <>
      <ProfileReel cursor={scan.cursor}/>
      <div className={css.capture} aria-hidden="true">
        {capture ? <div className={css.captureRow} key={capture.person.id}>
          <ProfileBadge person={capture.person}/><div><small><Focus size={12}/> Match detected</small>
          <strong>{capture.person.name}</strong><span>{capture.person.role || capture.person.company} · {capture.reason}</span></div>
        </div> : <span className={css.listening}><Focus size={17}/> Looking for a match…</span>}
      </div>
    </>}
    {ready && <div className={css.explorerList} key={title}>
      <ul>{scan.matches.slice(0, 8).map(({person, reason}) => <ProfileRow key={person.id} person={person} reason={reason} saved={saved.has(person.id)}
        open={()=>open(person)} call={()=>open(person, true)} toggle={()=>toggle(person.id)}/>)}</ul>
      {!scan.hits && <p className={css.noMatches}>Try a broader role or leave the city out of your next brief.</p>}
    </div>}
    <footer className={css.explorerFoot}>
      <span>{running ? reviewedCount + " / " + directoryCount + " reviewed" : caption}</span>
      {running ? <b>{format(scan.hits)} matched</b> : ready ? <><b className={css.reviewTotal}>{reviewedCount} reviewed</b>
        <button className={css.replayScan} aria-label="Replay scan" title="Replay scan" onClick={replay}><RotateCcw size={14}/><span>Replay</span></button>
        <button className={css.backToBrief} onClick={back}><MessagesSquare size={14}/> Return to brief</button></> : null}
    </footer>
  </section>
}
