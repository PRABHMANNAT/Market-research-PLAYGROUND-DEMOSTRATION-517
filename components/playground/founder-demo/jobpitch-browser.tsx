"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, Check, Crosshair, Globe2, ListChecks, Maximize2, Minimize2, MousePointer2, Pause, Play, RotateCcw, ScanLine } from "lucide-react"
import { auditDate, checkpoints, findings } from "@/lib/playground/jobpitch-research"
import { FindingDetail } from "./jobpitch-research-details"
import { useReplayClock } from "./use-replay-clock"
import desk from "./jobpitch-desk.module.css"
import css from "./jobpitch-research.module.css"

const host = "https://jobpitch.studio"
const captureWidth = 1200
const frameHeight = 630
const lanes = ["All", "Offer & policy", "Discovery", "Onboarding"] as const
const pointImage = (file:string) => "/playground/jobpitch/review-"+file+".webp"

export function cameraStyle(point:(typeof checkpoints)[number]) {
  const zoom = point.file==="home" || point.width>880 ? 1 : Math.max(1,Math.min(1.39, captureWidth/(point.width+185), frameHeight/(point.height+100)))
  const width = captureWidth/zoom
  const height = frameHeight/zoom
  const x = Math.min(captureWidth-width,Math.max(0,point.x+point.width/2-width/2))
  const y = Math.min(Math.max(0, point.heightPage-height), Math.max(0,point.y+point.height/2-height*.48))
  return {
    "--zoom":zoom,
    "--camera-x":(-x/captureWidth*100)+"%",
    "--camera-y":(-y/point.heightPage*100)+"%",
    "--pin-x":((point.x-x)/width*100)+"%",
    "--pin-y":((point.y-y)/height*100)+"%",
    "--pin-width":(point.width/width*100)+"%",
    "--pin-height":(point.height/height*100)+"%",
    "--pointer-x":Math.min(91,(point.x+point.width*.63-x)/width*100)+"%",
    "--pointer-y":Math.min(83,(point.y-y+point.height*.69)/height*100)+"%",
  } as CSSProperties
}

type Props = {
  visible: boolean
  expanded: boolean
  onExpand: ()=>void
  index: number
  complete: boolean
  onIndex: (n:number)=>void
  onComplete: ()=>void
  onPeople: (finding?:string)=>void
  onReport: ()=>void
  openedPin: { id:string; request:number } | null
}
export function BrowserSheet({index, complete, onIndex, onComplete, visible, onPeople, onReport, openedPin, expanded, onExpand}:Props) {
  const [playing,setPlaying] = useState(!complete && !openedPin)
  const [live,setLive] = useState(false)
  const [rate,setRate] = useState(1)
  const [take,setTake] = useState(0)
  const [lane,setLane] = useState<(typeof lanes)[number]>("All")
  const [active,setActive] = useState(findings[0].id)
  const screen = useRef<HTMLDivElement>(null)
  const summary = useRef<HTMLElement>(null)
  const handledPin = useRef<number | null>(null)
  const point = checkpoints[index] ?? checkpoints[0]
  const observed = findings.find(finding=>finding.id===point.issue)
  const last = checkpoints.length-1
  const atEnd = complete && !playing
  const visibleFindings = findings.filter(finding=>lane==="All" || finding.lane===lane)
  const chapters = [
    {label:"Audience",start:0}, {label:"Practice",start:3},
    {label:"Purchase",start:9}, {label:"Policies",start:checkpoints.findIndex(item=>item.file==="terms" || item.file==="privacy")},
  ]
  const chapter = chapters.findLastIndex(item=>index>=item.start)

  const advance = useCallback(() => {
    if (index < last) {
      onIndex(index+1)
      return
    }
    setPlaying(false)
    onComplete()
  },[index,last,onIndex,onComplete])
  const meter = useReplayClock(take+":"+index,point.seconds,visible && playing && !live,rate,advance)
  const nextFile = checkpoints[index+1]?.file

  useEffect(()=>{
    if (!visible || !nextFile || nextFile===point.file) return
    const img = new Image()
    img.src = pointImage(nextFile)
  },[nextFile,point.file,visible])

  const inspect = useCallback((id:string, focus=false)=>{
    const seek = checkpoints.findIndex(p=>p.id===id)
    if (seek < 0) return
    setLive(false)
    setPlaying(false)
    onIndex(seek)
    requestAnimationFrame(()=>{
      screen.current?.scrollIntoView({block:"nearest"})
      if (focus) screen.current?.focus({preventScroll:true})
    })
  },[onIndex])

  useEffect(()=>{
    if (visible && openedPin && openedPin.request!==handledPin.current) {
      handledPin.current=openedPin.request
      inspect(openedPin.id,true)
    }
  },[inspect,openedPin,visible])

  function reveal(findingId?:string) {
    setPlaying(false)
    setLive(false)
    if (findingId) {setLane("All");setActive(findingId)}
    onComplete()
    requestAnimationFrame(()=>summary.current?.focus())
  }

  function seek(index:number) {
    const target = checkpoints[index]
    if (target) inspect(target.id)
  }

  function togglePlayback() {
    if (playing) {
      setPlaying(false)
      return
    }
    if (index===last) {
      onIndex(0)
      setTake(value=>value+1)
    }
    setLive(false)
    setPlaying(true)
  }

  return <div className={`${desk.sheet} ${css.auditSheet}`}>
    <header className={css.sectionTitle}>
      <div className={css.eyebrow}><ScanLine size={15}/> Website review <span aria-hidden="true">/</span> {auditDate}</div>
      <h2>Can a visitor go from practice to purchase?</h2>
      <p>Follow the public journey and inspect the gaps between the offer, signup and terms.</p>
    </header>

    <section className={css.reviewConsole} aria-label="Public website replay">
      <div className={css.reviewTop}>
        <div><Globe2 size={16}/><span>Website replay</span></div>
        
        <div className={css.reviewActions}>
          <button className={css.expandControl} aria-label={playing?"Pause review":"Resume review"} onClick={togglePlayback}>{playing?<Pause size={14}/>:<Play size={14}/>}</button>
          <button title={expanded?"Restore split view":"Focus the browser"} aria-label={expanded?"Restore split view":"Focus the browser"} className={css.expandControl} onClick={onExpand}>{expanded?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>
          <button onClick={()=>reveal()}>{atEnd?"Findings":"Jump to findings"} <ArrowDownToLine size={14}/></button>
        </div>
      </div>
      <div className={css.reviewGrid}>
        <div ref={screen} tabIndex={-1} className={css.capturePanel} aria-label={point.label}>
          <div className={css.address}>
            <button disabled={index===0} onClick={()=>seek(index-1)} aria-label="Previous checkpoint"><ArrowLeft size={15}/></button>
            <button disabled={index===last} onClick={()=>seek(index+1)} aria-label="Next checkpoint"><ArrowRight size={15}/></button>
            <code title={host+point.route}>jobpitch.studio{point.route.split("?")[0]}</code>
            <a href={host+point.route} target="_blank" rel="noreferrer" aria-label="Open public page in new tab"><ArrowUpRight size={16}/></a>
          </div>
          {live ? <iframe className={css.live} title="Live public JobPitch page" src={host+point.route} sandbox="allow-scripts allow-same-origin"/> :
            <div className={css.camera} style={cameraStyle(point)} data-alert={observed?.priority==="Before payment" || undefined} data-moving={playing && visible || undefined}>
              <img key={point.file} src={pointImage(point.file)} width={captureWidth} height={point.heightPage} alt={"Public capture of "+point.label}/>
              <div className={css.aim} aria-hidden="true"><i/><i/><i/><i/><b><Crosshair size={11}/>{String(index+1).padStart(2,"0")}</b></div>
              <div className={css.reviewCursor} aria-hidden="true"><MousePointer2 size={23} fill="currentColor"/><span>Sherlock</span></div>
            </div>}
          <div className={css.replayMeter} ref={meter} aria-hidden="true"><i/></div>

        </div>
        <div className={css.observation} data-alert={observed?.priority==="Before payment" || undefined} key={point.id}>
          <span className={css.observationLabel}>{observed?.priority==="Before payment"?"Before payment":"Checkpoint "+String(index+1).padStart(2,"0")}</span>
          <h3>{point.label}</h3><p className={css.observationAction}>{point.action}</p><p>{point.note}</p>
          {observed?.priority==="Before payment" && <button className={css.observationLink} onClick={()=>reveal(observed.id)}>Read the finding <ArrowRight size={13}/></button>}
        </div>
      </div>
      <nav className={css.chapterRail} aria-label="Website review chapters">
        {chapters.map((item,i)=><button aria-current={chapter===i?"step":undefined} key={item.label} onClick={()=>seek(item.start)}>
          <i/><span>{item.label}</span></button>)}
      </nav>
    </section>

    <details className={css.sequence}>
      <summary>Replay options and all {checkpoints.length} checkpoints</summary>
          <div className={css.transport}>
            <button aria-label={playing?"Pause website replay":index===last?"Replay website":"Play website replay"} onClick={togglePlayback}>{playing?<Pause size={16}/>:index===last?<RotateCcw size={16}/>:<Play size={16}/>}</button>
            <label><span className="sr-only">Playback speed</span><select value={rate} onChange={event=>setRate(Number(event.target.value))}>
              <option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option>
            </select></label>
            <span>{index+1} of {checkpoints.length}</span>
            <button className={css.liveToggle} onClick={()=>{setLive(!live);setPlaying(false)}}>{live?"Return to capture":"View live"}</button>
          </div>
      <ol>{checkpoints.map((scene,i)=><li key={scene.id}><button aria-current={index===i?"step":undefined} onClick={()=>inspect(scene.id,true)}>
        <span>{String(i+1).padStart(2,"0")}</span>{scene.label}<small>{scene.route.split("?")[0]}</small></button></li>)}</ol>
    </details>

    {complete && <section ref={summary} tabIndex={-1} className={css.analysisSection} aria-label="Website findings">
      <div className={css.findingsHead}><div><h3><ListChecks size={18}/> Website findings</h3><p>Two issues to resolve before taking payment. Four changes or checks for the pilot.</p></div></div>
      <div className={css.filters} aria-label="Filter findings">{lanes.map(item=><button key={item} aria-pressed={lane===item} onClick={()=>{setLane(item);setActive(findings.find(f=>item==="All" || f.lane===item)?.id ?? findings[0].id)}}>{item}</button>)}</div>
      <div className={css.issueList}>
        {visibleFindings.map(finding=><article className={css.issue} key={finding.id} data-blocker={finding.priority==="Before payment" || undefined}>
          <button className={css.issueTitle} aria-expanded={active===finding.id} onClick={()=>setActive(active===finding.id?"":finding.id)}><small>{finding.priority}</small><strong>{finding.title}</strong></button>
          {active===finding.id && <div className={css.issueBody}><FindingDetail finding={finding}/>
            <div className={css.pinLinks}>
              {finding.pins.map(id=><button key={id} onClick={()=>inspect(id,true)}><Crosshair size={13}/> {checkpoints.find(p=>p.id===id)?.label ?? id}</button>)}
            </div>
            <button className={css.softButton} onClick={()=>onPeople(finding.id)}>Find help for this issue <ArrowRight size={15}/></button>
          </div>}
        </article>)}
      </div>
      <div className={css.inlineActions}><button className={css.nextButton} onClick={()=>onPeople()}>Build the people plan <ArrowRight size={15}/></button><button className={css.softButton} onClick={onReport}>Open fix report <ArrowRight size={15}/></button></div>
      <p className={css.method}><Check size={15}/> Public pages checked at 390 and 1,200 px. Initial keyboard checks covered the homepage and signup.</p>
    </section>}
  </div>
}
