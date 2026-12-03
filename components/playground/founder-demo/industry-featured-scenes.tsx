import styles from "./industry-scene.module.css"

function HiringScene() {
  return (
    <>
      <path d="m36 137 112-18 56 23-114 18Z" fill="#222330" opacity=".35" />
      <g transform="translate(48 46) rotate(-13 55 46)" stroke="#313a35" strokeWidth="1.55" strokeLinejoin="round">
        <rect x="-6" y="8" width="109" height="87" rx="8" fill="#7c8580" />
        <path d="M-5 27V13a8 8 0 0 1 8-8h35l9 8h53v14Z" fill="#aaac9b" />
        <path d="M3 19h85m-82 5h66" stroke="#d3d2ae" strokeWidth="1.15" strokeLinecap="round" />
      </g>
      <g className={styles.beat} data-beat="candidate">
        <g transform="translate(47 33) rotate(-9 57 57)" stroke="#303c35" strokeWidth="1.7" strokeLinejoin="round">
          <rect x="3" y="4" width="110" height="111" rx="8" fill="#8b9986" />
          <rect width="110" height="111" rx="8" fill="#e7e4c8" />
          <path d="M8 0h94a8 8 0 0 1 8 8v13H0V8a8 8 0 0 1 8-8Z" fill="#52695b" />
          <path d="M10 10h24m61 0h5" stroke="#dce4ba" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="9" y="31" width="37" height="36" rx="6" fill="#bbcab0" stroke="#5c725f" strokeWidth="1.2" />
          <circle cx="27.5" cy="43" r="6.3" fill="#607b65" stroke="none" />
          <path d="M16 62c1-8 5-11 11.5-11S38 54 39 62Z" fill="#607b65" stroke="none" />
          <path d="M55 37h38m-38 9h27m-27 9h34m-76 25h80m-80 9h62m-62 9h44" stroke="#73876e" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M55 64h14m5 0h13" stroke="#a28960" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
      <g transform="translate(135 78) rotate(10 35 36)" stroke="#41382d" strokeWidth="1.45" strokeLinejoin="round">
        <rect x="3" y="4" width="65" height="72" rx="7" fill="#967f60" />
        <rect width="65" height="72" rx="7" fill="#ede0bd" />
        <path d="M20 2v-3a4 4 0 0 1 4-4h17a4 4 0 0 1 4 4v3Z" fill="#b28d57" />
        <path d="M10 17h29m-15 15h29m-29 13h24m-24 13h29" stroke="#897857" strokeWidth="1.55" strokeLinecap="round" />
        <path d="M10 27h8v8h-8Zm0 13h8v8h-8Zm0 13h8v8h-8Z" stroke="#a08e68" strokeWidth="1.05" />
        <path className={styles.beat} data-beat="score" d="m11 31 2 2 5-5m-7 16 2 2 5-5m-7 16 2 2 5-5" pathLength={1}
          stroke="#3c7152" strokeWidth="1.9" strokeLinecap="round" />
      </g>
      <path d="M179 44h13m-6.5-6.5v13m20 13h7m-3.5-3.5v7" stroke="#e1d3aa" strokeWidth="1.3" strokeLinecap="round" opacity=".63" />
    </>
  )
}

function BankingScene() {
  return (
    <>
      <path d="m47 144 96-30 59 23-81 24Z" fill="#132835" opacity=".48" />
      <g stroke="#263b42" strokeWidth="1.6" strokeLinejoin="round">
        <path d="m61 119 65-22 56 20v18l-65 23-56-20Z" fill="#5c7b82" />
        <path d="m61 119 65-22 56 20-65 22Z" fill="#a0b9b0" />
        <path d="M117 140v18m-45-30 36 13m-36-6 36 13" stroke="#425e63" strokeWidth="1.2" />
        <path d="M75 38 109 26l57 20 1 61-34 14-58-21Z" fill="#a3b9ae" />
        <path d="m75 38 34-12 57 20-34 13Z" fill="#ecedd5" />
        <path d="m132 59 34-13 1 61-34 14Z" fill="#678b8c" />
        <path d="M155 58v32m-5-29v32m-5-30v31" stroke="#355b64" opacity=".68" strokeWidth="1.25" />
        <path d="m79 44 47 16v49L79 93Z" fill="#dce5ca" stroke="#627870" strokeWidth="1.15" />
        <path d="m83 50 39 13v23L83 73Z" fill="#254954" stroke="#24434a" strokeWidth="1.3" />
        <path d="M88 60l5 2 4-2 5 6 6-1 7 6" stroke="#648d84" strokeWidth="1.05" strokeLinecap="round" />
        <path className={styles.beat} data-beat="transfer" d="M88 68l6 2 4-3 6 5 4-1 9 6" pathLength={1}
          stroke="#d7efb0" strokeWidth="1.8" strokeLinecap="round" />
        <path d="m83 79 14 5v7l-14-4Zm18 6 20 7v4l-20-7Zm0 7 12 4v3l-12-4Z" fill="#8ca596" stroke="none" />
        <path d="m85 85 4 1m2 1 3 1m-9-6 4 1m2 1 3 1" stroke="#3e685f" strokeWidth=".9" strokeLinecap="round" />
        <path d="m102 103 20 7v4l-20-7Z" fill="#2a4c55" stroke="#a5b49a" strokeWidth="1.1" />
        <path d="m91 112 34 12 17-6m-62 1 37 13" stroke="#7f9e92" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      <g className={styles.beat} data-beat="card">
        <g transform="translate(123 112) rotate(-15 42 14)" stroke="#29434a" strokeWidth="1.4">
          <rect width="81" height="32" rx="5" fill="#52737a" transform="translate(1 3)" />
          <rect width="81" height="32" rx="5" fill="#9dbbb7" />
          <path d="M1 9h79v6H1Z" fill="#446977" stroke="none" />
          <rect x="9" y="19" width="13" height="8" rx="1.5" fill="#dcc488" stroke="#8c805d" strokeWidth=".9" />
          <path d="M13 20v6m5-6v6m40-5h15m-20 4h20" stroke="#557676" strokeWidth=".9" strokeLinecap="round" />
        </g>
      </g>
      <g fill="#d8c392" stroke="#746952" strokeWidth="1.1">
        <path d="M40 135v4c0 3 6 5 13 5s13-2 13-5v-4Z" fill="#a89670" />
        <ellipse cx="53" cy="135" rx="13" ry="4.5" />
        <path d="M34 129v4c0 3 6 5 13 5s13-2 13-5v-4Z" fill="#a89670" />
        <ellipse cx="47" cy="129" rx="13" ry="4.5" />
        <path d="M43 129h8m-4-2v4" strokeLinecap="round" />
      </g>
      <path d="M181 65h17m-9 6h16m-9 6h11" stroke="#b7d0c2" strokeWidth="1.05" strokeLinecap="round" opacity=".65" />
    </>
  )
}

function InsuranceScene() {
  return (
    <>
      <path d="m39 136 121-25 47 27-84 23Z" fill="#182b34" opacity=".39" />
      <g transform="translate(54 32) rotate(-13 43 54)" stroke="#31464a" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M5 4h60l17 17v86H5Z" fill="#91a39b" />
        <path d="M0 0h60l18 18v89H0Z" fill="#e2e8d2" />
        <path d="M60 0v18h18Z" fill="#afc1b0" />
        <path d="M11 22h36m-36 9h43m-43 12h33m-33 35h46m-46 10h40m-40 9h26" stroke="#768e81" strokeWidth="1.35" strokeLinecap="round" />
        <path d="M11 50h43v18H11Z" fill="#becdc0" stroke="#a7b7a8" strokeWidth="1.1" />
        <path d="M17 60h11m7-5h13m-13 8h9" stroke="#789085" strokeWidth="1.25" strokeLinecap="round" />
      </g>
      <g stroke="#30464a" strokeWidth="1.55" strokeLinejoin="round">
        <path d="M151 77l22-14 27 11v37l-21 14-28-11Z" fill="#9cb0a7" />
        <path d="m179 86 21-12v37l-21 14Z" fill="#6c8d87" />
        <path d="m145 81 19-30 30 9 12 16-27 14-16-21Z" fill="#c3d3bd" />
        <path d="m164 51 15 23 27 2-12-16Z" fill="#eef0d5" />
        <path d="m158 92 9 3v10l-9-3Zm4 1v10m-4-6 9 3" fill="#d7ddbe" stroke="#748d80" strokeWidth="1" />
        <path d="m184 100 9-5v15l-9 6Z" fill="#3e6865" stroke="#55736e" strokeWidth="1" />
      </g>
      <g className={styles.beat} data-beat="shield">
        <g strokeLinejoin="round">
          <path d="M130 54c14 9 31 13 45 13v26c0 24-13 39-42 54-21-10-41-28-42-50V75c14-3 26-9 39-21Z" fill="#679486" stroke="#29494a" strokeWidth="1.9" />
          <path d="M124 51c14 9 31 13 45 13v27c0 23-13 38-41 53-24-11-42-28-43-50V72c14-3 26-9 39-21Z" fill="#e4e9cc" stroke="#315453" strokeWidth="1.9" />
          <path d="M124 60c12 7 24 10 37 11v21c0 18-11 32-33 44-19-9-34-24-35-42V78c12-4 22-8 31-18Z" fill="#6a9685" stroke="#4b7569" strokeWidth="1.55" />
          <path d="M124 65c11 6 21 9 32 10m-58 9v8c0 14 8 26 18 33m31-9 4-6" stroke="#b4cdb2" strokeWidth="1.1" strokeLinecap="round" />
          <path className={styles.beat} data-beat="seal" d="m110 96 12 12 23-25" pathLength={1} stroke="#eef4d0" strokeWidth="3.9" strokeLinecap="round" />
        </g>
      </g>
      <path d="M190 47h10m-5-5v10m11 5h7m-3.5-3.5v7" stroke="#b4d1bd" strokeWidth="1.2" strokeLinecap="round" opacity=".64" />
    </>
  )
}

export const featuredIndustryScenes = {
  hiring: HiringScene,
  fintech: BankingScene,
  insurance: InsuranceScene,
}
