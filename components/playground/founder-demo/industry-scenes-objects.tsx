import { Draw, Move, Signal, Detail, ink, paper, mint, sage, deep, slate, sky, sand, gold } from "./industry-scene-art"

export function GamingScene() {
  return <Draw>
    <g transform="translate(104 30) rotate(8 47 36)">
      <rect x="5" y="4" width="92" height="68" rx="7" fill={slate} />
      <rect width="92" height="68" rx="7" fill={sky} />
      <rect x="7" y="8" width="78" height="47" rx="3" fill="#37515e" />
      <path d="M12 48h66M20 18h29m-29 6h19m19 18v-9h6v9m4 0V28h6v14" stroke="#77998f" strokeWidth="1.2" />
      <Signal name="gameplay-trajectory" path="M16 44l12-8 10 2 9-10 12 2 15-12" delay={780} />
      <path d="M38 62h16" stroke={deep} strokeWidth="2" />
    </g>
    <path d="M68 84h56c16 0 24 13 29 29l6 21c3 10-6 16-14 10l-21-17H67l-22 17c-10 7-17 1-15-8l7-23c5-17 14-29 31-29Z" fill={slate} transform="translate(2 4)" />
    <path d="M68 84h56c16 0 24 13 29 29l6 21c3 10-6 16-14 10l-21-17H67l-22 17c-10 7-17 1-15-8l7-23c5-17 14-29 31-29Z" fill={paper} />
    <path d="M50 106h8v-8h8v8h8v7h-8v8h-8v-8h-8Z" fill={deep} />
    <ellipse cx="86" cy="116" rx="7" ry="6" fill={sage} />
    <ellipse cx="106" cy="116" rx="7" ry="6" fill={sage} />
    <Detail path="m42 125-4 10m103-9 10 8m-68-36h16" />
    <Move name="controller-buttons" kind="light" origin="126px 109px" delay={510} duration={780}>
      <circle cx="126" cy="100" r="4" fill={gold} />
      <circle cx="135" cy="108" r="4" fill={sage} />
      <circle cx="117" cy="108" r="4" fill={slate} />
      <circle cx="126" cy="116" r="4" fill={sand} />
    </Move>
  </Draw>
}

export function ManufacturingScene() {
  return <Draw>
    <path d="m36 108 114-30 50 19v22l-112 37-52-20Z" fill={slate} />
    <path d="m36 108 114-30 50 19-112 37Z" fill={sage} />
    <path d="m88 134 112-37v22L88 156Z" fill={deep} />
    <path d="m44 108 107-28 41 16-103 32Z" fill={mint} />
    <Detail path="m61 104 44 18m-27-22 43 17m-22-23 41 17m-22-23 42 17m-23-22 43 15" />
    <Move name="conveyor-part" x={-18} y={5} delay={360} duration={1200}>
      <path d="m93 100 21-8 26 10-21 8Zm0 0 26 10v16l-26-10Z" fill={sand} />
      <path d="m119 110 21-8v16l-21 8Z" fill={gold} />
      <path d="m101 97 26 10v7l-6 2v-7l-26-10Z" fill={paper} stroke="none" />
    </Move>
    <path d="m54 103 18-8 19 5-18 8Z" fill={slate} />
    <path d="m68 101 3-41 11-8 7 10-7 38Z" fill={gold} />
    <circle cx="79" cy="59" r="9" fill={sand} />
    <Move name="assembly-arm" kind="swing" turn={-32} origin="79px 59px" delay={250} duration={1260}>
      <path d="m77 53 43-12 17 10-5 11-13-7-39 10Z" fill={paper} />
      <circle cx="120" cy="50" r="5" fill={sage} />
      <path d="m136 57 6 17-5 3-7-16Z" fill={slate} />
      <path d="m136 76 2 7-6 3m11-11 5 6-5 4" stroke={ink} strokeWidth="2" />
    </Move>
    <Move name="assembly-sparks" kind="drift" y={-8} delay={1070} duration={780}>
      <path d="m138 88 4 7m3-11 6 5m-11-8 1-5m-10 12-4 4" stroke="#e8dbaa" strokeWidth="1.5" />
    </Move>
  </Draw>
}

export function ScienceScene() {
  return <Draw>
    <path d="m49 119 84-21 63 25-81 27Z" fill={sage} />
    <path d="m49 119 66 31 81-27v6l-81 28-66-30Z" fill={deep} />
    <path d="m61 102 24-7 37 14-24 9Zm0 0 37 16v17l-37-15Z" fill={sand} />
    <path d="m98 118 24-9v16l-24 10Z" fill={gold} />
    <path d="M70 99V59h12v42m12 8V63h12v50" fill={sky} />
    <path d="M67 56h18v6H67Zm24 4h18v6H91Z" fill={paper} />
    <Detail path="M73 76h6m-6 7h6m18-4h6m-6 9h6" />
    <path d="M134 41h19v32l24 41c6 10-1 18-11 18h-45c-10 0-16-9-11-18l24-41Z" fill={sky} />
    <path d="M130 37h27v9h-27Z" fill={paper} />
    <path d="M115 114c13-8 22-3 34-3 10 0 17-5 24 1 7 8 3 14-6 14h-46c-6 0-10-6-6-12Z" fill={sage} stroke="#6c9988" />
    <Detail path="M137 51h10m-10 8h10m-10 8h10m-16 16h9m-13 8h13" />
    <Move name="reagent-bubbles" kind="drift" y={-22} delay={600} duration={1450}>
      <circle cx="136" cy="104" r="4" fill={gold} />
      <circle cx="151" cy="95" r="3" fill={paper} />
      <circle cx="143" cy="84" r="2.7" fill={paper} />
    </Move>
    <Signal name="sample-benchmark" path="M164 55h23m-14 7h15m-13 7h14" color="#c5d9bc" delay={950} />
  </Draw>
}

export function PublicScene() {
  return <Draw>
    <path d="m38 125 98-24 52 19-99 30Z" fill={slate} />
    <path d="m51 120 85-22 48 18-86 24Z" fill={paper} />
    <path d="m54 113 82-21 42 16-81 23Z" fill={mint} />
    <path d="m67 62 82-18v63l-82 22Z" fill={sage} />
    <path d="m149 44 30 15v58l-30-10Z" fill={slate} />
    <path d="m57 67 30-34 70 12-25 32Z" fill={paper} />
    <path d="m87 33 69 12 23 14-47 18Z" fill={sky} />
    <path d="m62 68 70 9v9l-70-9Z" fill={mint} />
    <path d="M75 80l9 1v40l-9 2Zm18 3 9 2v30l-9 3Zm18 3 9 2v21l-9 3Zm18-5 9-4v28l-9 2Z" fill={paper} stroke="#829b89" strokeWidth="1.15" />
    <path d="m99 91 9 1v21l-9 3Z" fill={deep} />
    <path d="m64 62 24-23 60 11" stroke="#9eae95" strokeWidth="1.35" />
    <g transform="translate(146 100) rotate(13 27 21)">
      <path d="M3 4h49v44H3Z" fill={slate} />
      <path d="M0 0h38l11 11v33H0Z" fill={paper} />
      <path d="M38 0v11h11" fill={mint} />
      <Detail path="M8 11h23m-23 7h23m-23 7h14m-14 8h22" />
      <Move name="civic-approval-stamp" kind="light" origin="37px 31px" delay={860} duration={870}>
        <circle cx="36" cy="31" r="9" fill={sand} />
        <path d="m32 31 3 3 5-6" stroke={deep} />
      </Move>
    </g>
    <Signal name="civic-steps" path="m43 134 43 17 46-14" color="#cdddc1" delay={550} />
  </Draw>
}

export function ConsumerScene() {
  return <Draw>
    <path d="m46 84 66-23 78 27-69 28Z" fill={deep} />
    <path d="m46 84 75 32v37l-75-32Z" fill={sand} />
    <path d="m121 116 69-28v37l-69 28Z" fill={gold} />
    <path d="m72 100 20 9v16l-20-9Z" fill={paper} stroke="#a78d62" strokeWidth="1.1" />
    <Detail path="m75 105 14 6m-14-2 14 6m-14-2 10 5m61 16 31-13m-31 9 22-9" color="#8d755b" />
    <Move name="product-reveal" x={0} y={12} delay={710} duration={1000}>
      <path d="M109 58c0-4 3-7 7-7h17c4 0 7 3 7 7v35c0 4-3 7-7 7h-17c-4 0-7-3-7-7Z" fill={mint} />
      <path d="M114 44h21v9h-21Z" fill={deep} />
      <path d="M110 67h29v17h-29Z" fill={paper} />
      <Detail path="M116 72h16m-16 6h12m9-21v8" />
    </Move>
    <Move name="package-flap" kind="swing" turn={12} y={7} origin="121px 114px" delay={260} duration={880}>
      <path d="m46 84-13 15 76 32 12-15Zm75 32 16 10 67-29-14-9Z" fill={paper} />
      <path d="m36 96 74 31m29-4 56-24" stroke="#b99d70" strokeWidth="1.15" />
    </Move>
    <Signal name="unboxing-glint" path="M166 55h13m-6.5-6.5v13m17 7h7m-3.5-3.5v7" color="#ead7a1" delay={1100} />
  </Draw>
}
