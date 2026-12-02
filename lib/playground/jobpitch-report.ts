import { alternatives, auditDate, conclusions, findings, pilot, sources, specialties, study, type Source, type Specialty } from "./jobpitch-research"

type ReportState = {
  auditReviewed: boolean
  testerName?: string
  roles: Specialty[]
  planned: string[]
}

const methodology = "Public-source review of 11 JobPitch URLs at 390 and 1,200 px, including early keyboard checks on the homepage and signup. No account was created. Competitor descriptions reflect published features and offers. The applicant and pilot outcomes are scenario material."
const links = (ids: readonly Source[]) => ids.map(id => `[${sources[id].title}](${sources[id].url})`).join(" · ")

export function researchMarkdown(kind: "market" | "full", state?: ReportState) {
  const sections = [
    kind === "market" ? "# JobPitch Studio market research" : "# JobPitch Studio decision and remediation brief",
    `Prepared for Krish Mootoosamy · ${auditDate}`,
    "## Decision",
    study.decision,
    study.recommendation,
    `## ${study.title}`,
    study.context,
    `**Application claim** “${study.claim}”`,
    `**Panel follow-up** ${study.probe}`,
    "## Market comparison",
    ...alternatives.map(item=>[
      `### ${item.name} · ${item.lane}`,
      `- **Starting point** ${item.start}`,
      `- **Practice** ${item.practice}`,
      `- **Offer** ${item.offer}`,
      `- **Implication** ${item.implication}`,
      links(item.sources),
    ].join("\n")),
    "## What the evidence changes",
    ...conclusions.map(item=>`### ${item.title}\n\n${item.evidence}\n\n**Test next.** ${item.implication}\n\n${links(item.sources)}`),
  ]

  if (kind === "full") {
    sections.push(
      "## Website findings and fixes",
      state?.auditReviewed ? "Website replay reviewed in this session." : "Findings are drawn from the dated public captures and linked source pages.",
      ...findings.map((finding,i)=>[
        `### ${i+1}. ${finding.title}`,
        `- **Priority** ${finding.priority}`,
        `- **Observation** ${finding.observation}`,
        `- **Impact** ${finding.impact}`,
        `- **Fix** ${finding.fix}`,
        `- **Acceptance** ${finding.acceptance}`,
        `- **Owner profile** ${specialties[finding.owner].title}`,
        `- **In the fix plan** ${state?.planned.includes(finding.id) ? "Yes" : "Proposed"}`,
        links(finding.sources),
      ].join("\n")),
      "## People plan",
      state?.testerName ? `Preview participant selected in the demo: ${state.testerName}.` : "Preview participant selection is pending.",
      ...Object.entries(specialties).map(([id, specialty])=>`- **${specialty.title}** ${specialty.brief} ${state?.roles.includes(id as Specialty)?"Brief selected.":"Suggested role."}`),
    )
  }

  sections.push(
    "## Validation plan",
    `- **Screen** ${pilot.screen}`,
    `- **Cohort** ${pilot.cohort}`,
    `- **Session** ${pilot.prototype}`,
    `- **Proceed when** ${pilot.success}`,
    `- **Then test pricing** ${pilot.payment}`,
    "**Human feedback pending.** Record first-click time, the candidate’s explanation of the source claim, changes in their second answer and a later booking decision separately.",
    "## Method and limits",
    methodology,
  )
  return sections.join("\n\n") + "\n"
}

export function downloadResearch(kind: "market" | "full", state?: ReportState) {
  const file = new Blob([researchMarkdown(kind,state)], {type:"text/markdown;charset=utf-8"})
  const href = URL.createObjectURL(file)
  const link = document.createElement("a")
  link.href = href
  link.download = kind==="market" ? "jobpitch-market-research.md" : "jobpitch-decision-brief.md"
  link.click()
  window.setTimeout(()=>URL.revokeObjectURL(href),5000)
}
