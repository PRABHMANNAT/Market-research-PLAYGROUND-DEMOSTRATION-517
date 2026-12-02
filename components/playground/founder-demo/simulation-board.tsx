import { benchTests, type PersonaId } from "@/lib/playground/founder-demo-fixtures"
import type { SimulationBrief } from "@/lib/playground/founder-demo"
import css from "./simulation-theatre.module.css"

const cast: Record<PersonaId, { name: string; avatar: string }> = {
  applicant: {name:"Mina Patel",avatar:"vibrent_1"},
  recruiter: { name: "Nia Ellis", avatar: "vibrent_4" },
  operations: { name: "Leah Morgan", avatar: "vibrent_2" },
  patient: { name: "Jules Hart", avatar: "vibrent_10" },
  buyer: { name: "Noor Ellis", avatar: "vibrent_11" },
}
export function participantFor(persona: PersonaId) { return cast[persona] }

function TestBench() {
  return <g stroke="#222e28" strokeWidth="2.2" strokeLinejoin="round">
    <path d="m235 157 77-40 103 31-72 48z" fill="#a1ae97"/>
    <path d="m235 157 108 39v11l-108-40z" fill="#819381"/><path d="m343 196 72-48v10l-72 49z" fill="#485f53"/>
    <path d="m254 82 33-18 106 30-31 24z" fill="#f0dfb3"/>
    <path d="m362 118 31-24v57l-31 22z" fill="#a48d71"/>
    <path d="m254 82 108 36v55l-108-36z" fill="#d5c8a9"/>
    <path d="m265 94 69 23v39l-69-24z" fill="#223c36"/>
    <g stroke="#4b6b59" strokeWidth=".8"><path d="m279 99 0 37m13-33v37m14-32v37m14-32v36m-54-40 67 22m-67-10 67 22"/></g>
    <path className={css.wave} d="m268 116 14 5 5-6 5 19 7-24 7 27 5-11 7 3 4-5 6 8" fill="none" stroke="#ddf497" strokeWidth="2.6"/>
    <g fill="#556951"><ellipse cx="347" cy="133" rx="5" ry="6"/><ellipse cx="347" cy="150" rx="5" ry="6"/></g>
    <path d="m371 123 12-8m-12 14 12-8m-12 14 12-8" stroke="#6d6553"/>
    <path d="m249 160 77 26 10-6-76-25z" fill="#e5dfc0"/>
    <path d="m361 161 12 5q13 4 8 12l-7 9q-3 7 5 10l14 4" stroke="#deaa81" fill="none" strokeWidth="3"/>
  </g>
}

function FieldNotes({ bench }: { bench: boolean }) {
  return <g stroke="#25342e" strokeWidth="2.2" strokeLinejoin="round">
    <path d="m496 135 35-21 58 17-33 26z" fill="#c6beb1"/>
    <path d="m496 135 60 22v15l-60-23z" fill="#877f74"/><path d="m556 157 33-26v15l-33 26z" fill="#a19683"/>
    <path d="m503 126 28-18 62 18-34 23z" fill="#f0d0ac"/>
    <g transform="rotate(8 550 106)">
      <path d="M525 69q27 1 51-3l-2 56-6 2-4-3-5 3-5-2-6 3-5-2-5 3-10-2z" fill={bench ? "#f7d4b6" : "#f3e8bc"}/>
      <path d="M533 82h27" strokeWidth="3.5"/><path d="M533 90h32m-31 6h24" stroke="#9b967e"/>
      {bench ? <path d="m534 113 7-8 6 5 8-10 5 5" fill="none" stroke="#996449"/> :
        <path d="m534 109 5 4 8-11m5 7h11" fill="none" stroke="#70844a"/>}
    </g>
  </g>
}

export function SimulationBoard({ brief, isKit, step, playing, participant }: { participant?: {name:string;avatar:string}; brief: SimulationBrief; isKit: boolean; step: number; playing: boolean }) {
  const bench = brief.mode === "preproduction"
  const person = brief.mode === "preproduction" ? null : participant ?? cast[brief.persona]
  const labels = [brief.mode === "preproduction" ? benchTests[brief.check].instrument : (participant ?? cast[brief.persona]).name, bench ? "Test bench" : "Prototype", bench ? "Test report" : "Field notes"]
  return <svg className={css.scene} data-playing={playing || undefined} data-step={step} viewBox="0 0 660 244" aria-hidden="true">
    <defs>
      <pattern id="studio-floor" width="34" height="16" patternUnits="userSpaceOnUse">
        <path d="M0 8 17 0l17 8-17 8z" fill="none" stroke="#9ebb9c" strokeOpacity=".17" strokeWidth=".65"/>
      </pattern>
      <clipPath id="studio-face"><rect x="86" y="67" width="49" height="51" rx="9"/></clipPath>
    </defs>
    <path d="M20 145 300 26l341 99-270 111z" fill="url(#studio-floor)"/>
    {[{x:112,y:153,rx:61},{x:324,y:178,rx:104},{x:548,y:156,rx:66}].map(({x,y,rx}, i) =>
      <ellipse key={x} cx={x} cy={y} rx={rx} ry={rx*.28} className={css.halo} data-active={step === i || undefined}/>)}
    <g fill="none" strokeLinejoin="round">
      {["M121 152 170 171 242 137 285 151","M376 161 420 177 489 145 535 158"].map((d,i) =>
        <g key={d}><path d={d} stroke="#111f1c" strokeWidth="6"/><path d={d} stroke="#829a7b" strokeWidth="2"/>
          <path d={d} pathLength="100" stroke="#e1ff9b" strokeWidth="4" strokeLinecap="round" className={css.packet}
            data-active={playing && (step === i || step === i + 1) || undefined}/></g>)}
    </g>
    <g stroke="#23342c" strokeWidth="2.2" strokeLinejoin="round">
      <path d="m64 145 42-21 57 17-42 26z" fill="#d9d9af"/><path d="m64 145 57 22v9l-57-22z" fill="#91a07b"/><path d="m121 167 42-26v9l-42 26z" fill="#687f68"/>
      <path d="m103 144 0-20 10-4 1 22z" fill="#c7d4a6"/>
      <g transform="rotate(-6 109 102)">
        <rect x="78" y="56" width="66" height="78" rx="12" fill={bench ? "#b79178" : "#a1ba8b"}/>
        <rect x="75" y="53" width="66" height="78" rx="12" fill={bench ? "#edc4a5" : "#edf1d6"}/>
        {person ? <image href={`/playground/avatars/${person.avatar}.webp`} x="86" y="67" width="49" height="51" clipPath="url(#studio-face)"/> :
          <><rect x="83" y="66" width="50" height="42" rx="5" fill="#253e36"/><path d="M87 94h9V79h10v16h11V79h11" fill="none" stroke="#e5edb4"/><circle cx="91" cy="118" r="3" fill="#f8eaca"/><path d="M102 118h22"/></>}
        <path d="M99 60h17" stroke="#62725e" strokeWidth="2.3"/>
      </g>
    </g>
    {bench ? <TestBench/> : isKit ? <image href="/playground/overview/field-kit.svg" x="209" y="29" width="234" height="167"/> :
      <g fill="#d9e6b8" stroke="#233b30" strokeWidth="2.5"><path d="m264 91 54-25 66 20-56 32z"/><path d="m264 91 64 27v57l-64-26z" fill="#a9bf8e"/><path d="m328 118 56-32v57l-56 32z" fill="#809a77"/><path d="m284 82 65 25v19l13-8V99l-65-22z" fill="#f4e6af"/></g>}
    <FieldNotes bench={bench}/>
    {step >= 0 && <>
      {step === 1 && <g className={css.contact} transform="translate(321 124)">
        <ellipse rx="17" ry="8"/><ellipse rx="9" ry="4"/>
      </g>}
      <g className={css.cursor} transform={["translate(126 125)", "translate(318 119)", "translate(543 104)"][step]}>
        <path d="m0 0 5 21 5-6 7-1z" fill={bench ? "#ffcc9c" : "#dff5a4"} stroke="#22322c" strokeWidth="1.7" strokeLinejoin="round"/>
        <rect x="12" y="16" width={bench ? 76 : 53} height="20" rx="5" fill={bench ? "#ffcc9c" : "#dff5a4"}/>
        <text x="18" y="30" className={css.cursorLabel}>{person ? person.name.split(" ")[0] : "Test probe"}</text>
      </g>
    </>}
    {labels.map((label,i) => <g key={i} transform={`translate(${[108,325,548][i]} ${[202,228,203][i]})`}>
      <circle cx={-label.length*3.4-10} cy="-4" r="3" fill={step === i ? "#e3f89b" : "#9daa9d"}/>
      <text textAnchor="middle" className={css.stationLabel}>{label}</text></g>)}
  </svg>
}
