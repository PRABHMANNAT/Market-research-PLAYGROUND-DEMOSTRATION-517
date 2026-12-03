import { Draw, Move, Signal, Detail, ink, paper, light, mint, sage, deep, slate, sky, sand, gold } from "./industry-scene-art"

export function MedtechScene() {
  return <>
    <image href="/playground/overview/field-kit.svg" width="320" height="228" />
    <g transform="matrix(.82,-.39,.69,.25,58,132)">
      <Signal name="heart-rhythm" path="M20 48h15l5-8 5 10 7-4 6 1 7-23 5 37 7-18 5 4h20" width={3.5} delay={520} />
    </g>
    <Move name="sensor-acknowledgement" kind="light" origin="258px 54px" delay={1100}>
      <path d="M261 40c8-3 15-1 21 3m-18-8c9-3 18-2 25 3M267 29c10-3 20-2 28 4" stroke="#d9efac" strokeWidth="1.45" strokeLinecap="round" opacity=".7" />
      <path d="M32 109h17v-13m244 46h-13v14" stroke="#b7c6a5" strokeWidth="1.2" opacity=".56" />
    </Move>
  </>
}

export function CareersScene() {
  return <Draw>
    <g transform="translate(54 53) rotate(-13 67 48)">
      <path d="M8 11h32l10 10h77v72H8Z" fill={sand} />
      <path d="M1 6h34l10 10h75v71H1Z" fill={gold} />
      <path d="M10 18h21m-17 58h59m12-53h25" stroke="#ad9162" strokeWidth="1.25" />
    </g>
    <g transform="translate(108 46) rotate(12 35 53)">
      <path d="M4 4h63v89H4Z" fill={sage} />
      <path d="M0 0h50l13 13v76H0Z" fill={paper} />
      <path d="M50 0v13h13" fill={mint} />
      <Detail path="M10 13h26m-26 7h36m-36 36h42m-42 7h35m-35 7h28" />
      <path d="M10 29h42v19H10Z" fill={sky} stroke="#9eb8ac" strokeWidth="1" />
      <path d="M16 40h4v-5h6v9h6v-8h6v4h8" stroke={deep} />
    </g>
    <Move name="portfolio-briefcase" x={-9} y={-6} turn={-5} origin="91px 112px">
      <path d="M69 95V83c0-6 4-10 10-10h22c6 0 10 4 10 10v12m-34 0V83c0-2 1-3 3-3h20c2 0 3 1 3 3v12" fill={deep} />
      <path d="m47 94 66-8 39 18v29l-67 14-38-16Z" fill={sage} />
      <path d="m47 94 66-8 39 18-67 14Z" fill={mint} />
      <path d="M47 103l38 16 67-13m-67 13v27m-28-36 21 10m16 18 51-11" stroke={deep} strokeWidth="1.2" />
      <path d="m103 115 12-2v10l-12 2Z" fill={gold} />
    </Move>
    <Signal name="career-progress" path="m173 72 12-10 9 1 15-18m-10 3 10-3-2 10" color="#d5e6ba" delay={640} />
  </Draw>
}

export function EducationScene() {
  return <Draw>
    <path d="m43 121 100-16 55 25-99 24-56-18Z" fill={sage} />
    <path d="m43 121 100-16 55 25-99 16Z" fill={paper} />
    <path d="m99 146 99-16v6l-99 18Z" fill={mint} />
    <Detail path="m52 127 43 17m12 2 80-15m-80 20 67-14" />
    <path d="M48 52c22-4 48 3 65 18 18-16 44-20 72-16v66c-29-4-55 1-72 15-21-14-44-18-65-15Z" fill={deep} />
    <path d="M52 48c25-3 45 4 61 17 17-14 39-19 67-16v66c-25-4-50 0-67 14-17-13-38-17-61-14Z" fill={paper} />
    <Detail path="M113 65v63m-50-61c13 0 28 4 40 11m-40 0c13 0 28 4 40 11m-40 0c13 0 25 4 34 9m27-20c13-7 25-11 45-11m-45 21c13-7 25-11 45-11m-45 23c13-7 25-11 45-11" />
    <Move name="bookmark" x={0} y={-9} delay={300}>
      <path d="m139 52 10-3v36l-5-4-5 6Z" fill={sand} />
    </Move>
    <Move name="page-turn" kind="swing" turn={-38} x={-4} origin="113px 91px" duration={1250}>
      <path d="M113 66c15-1 28-13 42-21-3 12-6 20-15 27l-27 16Z" fill={light} stroke="#849783" strokeWidth="1.1" />
    </Move>
    <path d="m199 103 14-53 5 2-13 53-7 8Z" fill={gold} />
  </Draw>
}

export function SaasScene() {
  return <Draw>
    <path d="m33 53 111-12 50 24v65l-111 23-50-22Z" fill={sage} />
    <path d="m33 53 111-12 50 24-111 16Z" fill={mint} />
    <path d="m83 80 111-15v65l-111 23Z" fill={deep} />
    <g transform="translate(39 43) rotate(-5 75 38)">
      <rect x="4" y="5" width="136" height="87" rx="7" fill={slate} />
      <rect width="136" height="87" rx="7" fill={paper} />
      <path d="M0 16h136M9 8h3m5 0h3m5 0h3" stroke={deep} />
      <path d="M9 24h23v54H9Zm32 0h84v18H41Zm0 25h47v29H41Z" fill={mint} stroke="#93ae95" strokeWidth="1.05" />
      <Detail path="M15 35h10m-10 8h10m-10 8h9m-9 8h7m34-26h34m-34 29h20m-20 7h12" />
    </g>
    <Move name="dashboard-widget" x={15} y={-11} delay={375} duration={920}>
      <g transform="translate(139 77) rotate(10 30 26)">
        <rect x="3" y="4" width="60" height="52" rx="6" fill={slate} />
        <rect width="60" height="52" rx="6" fill={sky} />
        <Detail path="M11 12h33m-33 6h19M11 38h41" />
        <path d="M13 36v-6h5v6m7 0V23h5v13m7 0v-9h5v9m6 0V20h5v16" fill={deep} stroke={deep} strokeWidth="1" />
      </g>
    </Move>
    <Signal name="panel-synchronization" path="M45 139h22l11 7h18" color="#cfe3b5" />
  </Draw>
}

export function AiScene() {
  return <Draw>
    <path d="m52 105 81-21 59 33-80 23Z" fill={sky} />
    <path d="m52 105 60 35 80-23v11l-80 26-60-35Z" fill={slate} />
    <path d="m72 109 55-15 44 25-54 17Z" fill={deep} />
    <Detail path="m51 113-13 4m24 4-13 5m24 4-13 5m25 2-13 5m25 2-12 4m48 4v-11m15 7v-11m15 6v-11m15 6v-11" color="#bfd3ba" />
    <Move name="inference-core" x={0} y={-14} delay={240} duration={1180}>
      <path d="M72 76c-9-8-6-22 6-27 1-16 19-23 31-12 7-10 22-13 32-4 9-1 21 5 21 17 14 7 16 23 4 31 2 13-14 24-27 19-9 11-27 13-37 1-16 4-30-8-30-25Z" fill={paper} />
      <path d="M109 38v18L95 67v16m14-27 23 12v21m0-21 14-13m-6-13 7 6m-52 19-15-6m52 28 8 8m6-42 13 6" stroke={deep} strokeWidth="1.8" />
      <Signal name="neural-path" path="M80 61l15 6 14-11 23 12 14-13 13 6" color="#91ad62" delay={570} />
      <circle cx="95" cy="67" r="3.7" fill={gold} />
      <circle cx="132" cy="68" r="3.7" fill={gold} />
    </Move>
    <path d="m53 71-15 11v13m132-13 23-11 8 4m-9 20h20" stroke="#b9cdb5" strokeWidth="1.15" opacity=".72" />
  </Draw>
}

export function DeveloperScene() {
  return <Draw>
    <path d="m45 55 114-17 17 11v66L61 136 45 125Z" fill={slate} />
    <path d="m45 55 114-17 1 70-115 17Z" fill={deep} />
    <path d="m51 58 103-15v60l-103 17Z" fill="#274b54" />
    <path d="m45 125 115-17 35 17-118 25Z" fill={mint} />
    <path d="m45 125 32 25 118-25v6L77 157l-32-24Z" fill={slate} />
    <Detail path="m75 128 72-15 19 8-72 16Zm25 11 31-7m-47-4 17 7m-2-10 17 7m-2-10 17 7m-2-10 17 7" />
    <Detail path="m59 69 30-5m-26 12 39-6m-35 13 27-4m-32 13 42-6m-38 13 15-3" color="#b9cab1" />
    <Signal name="terminal-output" path="m105 67 8 5-8 7m18-4 14-2" color="#dcf0b8" delay={820} />
    <Move name="code-review-window" x={11} y={-6} delay={300}>
      <g transform="translate(142 26) rotate(9 30 26)">
        <rect x="3" y="3" width="61" height="53" rx="6" fill={slate} />
        <rect width="61" height="53" rx="6" fill={sky} />
        <path d="M0 12h61m-51-6h2m4 0h2" stroke={deep} strokeWidth="1" />
        <path d="m20 22-8 7 8 7m19-14 8 7-8 7m-6-18-7 22" stroke={deep} />
      </g>
    </Move>
  </Draw>
}

export function SecurityScene() {
  return <Draw>
    <path d="m42 79 54-27 67 26v52l-57 23-64-24Z" fill={slate} />
    <path d="m42 79 54-27 67 26-57 26Z" fill={sky} />
    <path d="m106 104 57-26v52l-57 23Z" fill={sage} />
    <path d="m50 87 49 19v37l-49-19Z" fill={deep} />
    <Detail path="m57 98 33 13m-33-5 33 13m-33-5 33 13m48-37v41m8-47v41" color="#bdd4c0" />
    <Move name="vault-shackle" y={-12} delay={290} duration={760}>
      <path d="M132 81V62c0-19 11-31 29-31s29 12 29 31v19h-10V62c0-13-8-21-19-21s-19 8-19 21v19Z" fill={paper} />
      <path d="M137 67V62c0-15 9-25 24-25" stroke="#9cae95" strokeWidth="1.25" />
    </Move>
    <path d="M125 75h70v42a9 9 0 0 1-9 9h-52a9 9 0 0 1-9-9Z" fill={gold} />
    <path d="M135 75h60v42a9 9 0 0 1-9 9h-51Z" fill={paper} />
    <path d="M154 98a7 7 0 1 1 9 7v11h-5v-11c-2-1-4-3-4-7Z" fill={deep} />
    <Signal name="vault-locked" path="m171 105 5 5 10-12" color="#3f7454" delay={940} />
  </Draw>
}

export function CommerceScene() {
  return <Draw>
    <path d="m47 69 47-29 105 23-45 30Z" fill={gold} />
    <path d="m47 69 107 24v58L47 126Z" fill={sand} />
    <path d="m154 93 45-30v59l-45 29Z" fill={sage} />
    <path d="m57 82 89 20v33l-89-20Z" fill={paper} />
    <path d="m164 95 25-17v36l-25 17Z" fill={deep} />
    <Detail path="m73 86 1 33m26-26 1 32m25-26 1 32m40-28 17-12m-17 25 17-12" />
    <Move name="store-awning" kind="swing" y={-5} turn={-12} origin="47px 68px">
      <path d="m46 67 108 24 7 20-118-26Z" fill={paper} />
      <path d="m60 71 18 4 1 18-19-5Zm34 8 17 4 3 19-19-4Zm34 8 16 3 6 21-19-5Z" fill={deep} stroke="none" />
    </Move>
    <Move name="parcel-pickup" x={-4} y={8} delay={800}>
      <path d="m89 127 23-9 22 9-21 10Zm0 0 24 10v16l-24-11Z" fill={sand} />
      <path d="m113 137 21-10v16l-21 10Z" fill={gold} />
      <path d="m99 123 23 10v8l-5 2v-8l-23-10Z" fill={paper} stroke="none" />
    </Move>
  </Draw>
}

export function LogisticsScene() {
  return <Draw>
    <path d="m32 124 91-30 75 23-95 35Z" fill="#476353" stroke="#a2b89d" />
    <Signal name="delivery-route" path="m45 129 47-17 22 8 38-14 26 7m-9-15 9 15-16 2" color="#d0e6a5" delay={200} />
    <Move name="delivery-truck" x={-13} y={4} delay={520} duration={1120}>
      <path d="m44 59 77-13 52 20-77 17Z" fill={paper} />
      <path d="m44 59 52 24v46l-52-24Z" fill={sage} />
      <path d="m96 83 77-17v43l-77 20Z" fill={mint} />
      <Detail path="m55 71 28 13v31l-28-13Zm64 18 44-11m-44 17 44-11m-44 17 44-11" />
      <path d="m96 111 48-10 29 8 30 4v16l-18 15-89-15Z" fill={slate} />
      <path d="m148 101 25 8 30 4-18 14-37-12Z" fill={paper} />
      <path d="m156 105 17 5 17 3-7 6-27-8Z" fill={deep} />
      <path d="m185 127 18-14v16l-18 15Z" fill={sage} />
      <path d="m192 127 7-5v5l-7 5Z" fill={gold} />
      <ellipse cx="120" cy="129" rx="9" ry="12" fill={ink} transform="rotate(-18 120 129)" />
      <ellipse cx="120" cy="129" rx="4.5" ry="6" fill={sky} />
      <ellipse cx="167" cy="140" rx="9" ry="12" fill={ink} transform="rotate(-18 167 140)" />
      <ellipse cx="167" cy="140" rx="4.5" ry="6" fill={sky} />
    </Move>
  </Draw>
}
