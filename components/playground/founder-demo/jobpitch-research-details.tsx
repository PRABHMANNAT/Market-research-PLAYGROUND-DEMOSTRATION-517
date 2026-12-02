import { ArrowUpRight } from "lucide-react"
import { findings, sources, specialties, type Source } from "@/lib/playground/jobpitch-research"
import css from "./jobpitch-research.module.css"

export function SourceLinks({ids}: {ids: readonly Source[]}) {
  return <ul className={css.sources}>{ids.map(id=><li key={id}>
    <a href={sources[id].url} target="_blank" rel="noreferrer">{sources[id].title}<ArrowUpRight size={12} aria-hidden="true"/></a>
  </li>)}</ul>
}

export function FindingDetail({finding}: {finding: (typeof findings)[number]}) {
  return <div className={css.findingDetail}>
    <p>{finding.observation}</p>
    <dl>
      <div><dt>Why it matters</dt><dd>{finding.impact}</dd></div>
      <div><dt>Proposed fix</dt><dd>{finding.fix}</dd></div>
      <div><dt>Acceptance check</dt><dd>{finding.acceptance}</dd></div>
      <div><dt>Owner to find</dt><dd>{specialties[finding.owner].title}</dd></div>
    </dl>
    <SourceLinks ids={finding.sources}/>
  </div>
}
