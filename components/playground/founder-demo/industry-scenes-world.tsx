import { Draw, Move, Signal, Detail, ink, paper, mint, sage, deep, slate, sky, sand, gold } from "./industry-scene-art"

export function MobilityScene() {
  return <Draw>
    <path d="m35 126 113-30 60 24-112 32Z" fill="#526e70" stroke="#9ab6a9" />
    <path d="m62 133 107-29m-29 39 53-15" stroke="#d2d7af" strokeWidth="1.2" strokeDasharray="6 5" />
    <path d="m186 55 17 5v49l-17-5Z" fill={sky} />
    <path d="m203 60 9-4v49l-9 4Z" fill={slate} />
    <path d="m189 64 11 4v13l-11-4Z" fill={deep} />
    <Signal name="charging-connection" path="M208 78c12 11 10 28-4 29l-13-4-15 10" color="#dce8a8" delay={910} />
    <Move name="electric-vehicle" x={-17} y={4} delay={200} duration={1050}>
      <path d="m39 94 21-11 23-26 54-4 29 21 19 9 6 15v20l-40 13-74 11-38-18Z" fill={mint} />
      <path d="m60 83 23-26 54-4 29 21-53 13Z" fill={paper} />
      <path d="m83 64 21-3 10 20-44 1Zm28-3 24-3 22 17-38 7Z" fill={deep} />
      <path d="m113 87 53-13 19 9-47 13Zm25 9 47-13 6 15v20l-40 13-13-11Z" fill={slate} />
      <path d="m144 101 19-5-2 6-16 6Z" fill={gold} />
      <Detail path="m52 98 53 4m-50 11 37 5m13-25v12m13-12 12-2" />
      <ellipse cx="64" cy="126" rx="8" ry="12" fill={ink} transform="rotate(-18 64 126)" />
      <ellipse cx="64" cy="126" rx="4" ry="6" fill={sky} />
      <ellipse cx="119" cy="129" rx="8" ry="12" fill={ink} transform="rotate(-18 119 129)" />
      <ellipse cx="119" cy="129" rx="4" ry="6" fill={sky} />
    </Move>
  </Draw>
}

export function PropertyScene() {
  return <Draw>
    <path d="m41 121 91-31 76 25-92 38Z" fill="#628787" />
    <path d="m53 121 78-25 62 20-78 30Zm31 11v-9l72-25m-38 45v-14l56-22" stroke="#bbd2c6" strokeWidth="1.1" />
    <path d="m88 99 30-17 32 12v37l-32 16-30-13Z" fill={sand} />
    <path d="m118 110 32-16v37l-32 16Z" fill={sage} />
    <path d="m130 115 12-6v22l-12 7Z" fill={deep} />
    <path d="m96 113 13 5v11l-13-5Zm6 2v11" fill={sky} stroke="#7b998c" />
    <Move name="roof-installation" y={-15} delay={340} duration={1000}>
      <path d="m76 102 19-26 35 10 27 10-36 21Z" fill={gold} />
      <path d="m95 76 26 30 36-10-27-10Z" fill={paper} />
      <Detail path="m111 83 26 24m-14-20 26 15" />
    </Move>
    <path d="M163 44v73m-10 3 19-5m-9-71 38 13m-38-13-32-10m30 63-15-5m55-35v20" stroke="#cfb482" strokeWidth="2" />
    <path d="m163 47 34 10m-34-10-29-9m26 16v47m-1-13 8 4" stroke="#967e5d" strokeWidth="1" />
    <Signal name="drafting-dimensions" path="M47 139l47 16 52-22m-81 7-4 3m18-1-4 3m58-9 3 4" color="#d7e9be" delay={1080} />
  </Draw>
}

export function ClimateScene() {
  return <Draw>
    <path d="m51 122 91-23 58 20v11l-92 25-57-20Z" fill={deep} />
    <path d="m51 122 91-23 58 20-92 26Z" fill={mint} />
    <path d="m121 137 5-24h15l6 16Z" fill={sage} />
    <ellipse cx="117" cy="73" rx="51" ry="48" fill={sky} />
    <path d="M83 49 92 42l14 3 4 8-9 8 3 6-10 7 1 13-10-8-8-14Zm32-13 15-4 13 6 1 9 13 5-3 8-20 4-5 8-11-2 4-9-8-8Zm18 42 10-5 13 5-3 14-8 11-12 7-7-10 3-10Z" fill={sage} stroke="#799f90" strokeWidth="1.15" />
    <path d="M68 72h97M79 49q38 16 76-3M80 98q36-16 72 0M116 25c-27 20-30 73 0 95m4-95c27 20 30 74 0 95" stroke="#507b79" strokeWidth="1.15" opacity=".66" />
    <Signal name="global-circulation" path="M57 80c-12-9-14-22 5-32 20-12 49-17 78-15 19 1 37 6 48 14m-9-1 9 1-5-8" color="#cee4ad" delay={500} />
    <Move name="renewal-leaf" kind="swing" turn={-20} x={-6} origin="151px 124px" delay={480} duration={1050}>
      <path d="M146 124c7-24 27-35 55-39-1 28-21 47-55 39Z" fill={mint} />
      <path d="M143 129c14-13 30-24 46-34m-24 15 2-12m3 9 13 1" stroke={deep} strokeWidth="1.4" />
    </Move>
  </Draw>
}

export function EnergyScene() {
  return <Draw>
    <path d="m34 123 60-29 45 16-57 31Z" fill={sky} />
    <path d="m39 124 55-26 38 13-51 27Z" fill={deep} />
    <path d="m54 116 41 14m-24-22 40 14m-23-23 40 14m-83 10 53-25m-24 34 52-25" stroke="#96b6a9" strokeWidth="1.1" />
    <path d="m76 139-3 10m7-7 18 3m21-25 9 12" stroke={mint} strokeWidth="2" />
    <path d="M145 70h10l6 63-18 5Z" fill={paper} />
    <path d="m151 72 4-2 6 63-7 2Z" fill={sage} />
    <path d="m139 134 12-5 18 6-13 6Z" fill={mint} />
    <Move name="wind-turbine-rotor" kind="rotate" turn={-255} origin="150px 61px" duration={1900}>
      <path d="m146 60-26-33 8-8 28 36Zm8-3 48 9-2 11-50-8Zm-2 10-28 38-9-7 28-38Z" fill={paper} />
      <circle cx="150" cy="61" r="8" fill={gold} />
    </Move>
    <Signal name="solar-turbine-grid" path="M94 147l13-6 24 5 19-6h26l18-7" width={1.6} color="#e4eab2" delay={1030} />
    <Move name="daylight" kind="light" origin="194px 43px" delay={520}>
      <circle cx="194" cy="43" r="10" fill={gold} />
      <path d="M194 26v-6m0 40v6m-17-23h-6m40 0h6m-34-11-5-5m28 27 5 5m-5-27 5-5" stroke="#e2d5a1" strokeWidth="1.4" />
    </Move>
  </Draw>
}

export function AgricultureScene() {
  return <Draw>
    <path d="m39 106 95-26 61 24-92 34Z" fill="#aa966b" />
    <path d="m39 106 64 32 92-34v23l-92 28-64-28Z" fill="#816e50" />
    <path d="m49 110 86-25 46 18-79 30Z" fill="#637d57" />
    <path d="m61 115 81-24m-66 33 81-27m-67 35 81-30" stroke="#ab9e73" strokeWidth="2.3" />
    <Detail path="m49 125 47 24m12 1 76-24m-74 17 74-24" color="#c5a77c" />
    <g stroke="#4d6346" strokeWidth="1.2" fill={mint}>
      <path d="M86 107c-11-10-12-16-11-21 10 0 16 9 15 18 4-9 9-11 15-11-1 11-7 15-19 14Zm50 1c-7-15-4-24 3-29 5 6 6 17 0 26 7-10 14-12 20-10-4 11-12 16-23 13Zm24 8c-3-11 2-18 8-19 3 6 1 12-5 17 7-5 13-5 17-2-6 7-12 8-20 4Z" />
    </g>
    <Move name="seedling-unfurl" kind="swing" turn={-23} y={4} origin="108px 120px" duration={1300}>
      <path d="M106 121c-6-39 7-63 37-70-1 28-14 44-36 54 2-21-14-38-37-40 2 22 14 41 36 42Z" fill={paper} />
      <path d="M108 121V99c9-18 18-30 28-39m-30 45-23-29" stroke={deep} strokeWidth="1.45" />
    </Move>
    <Signal name="irrigation-line" path="M152 130l34-13 15 6 11-5" color="#b7d7c9" delay={980} />
  </Draw>
}

export function FoodScene() {
  return <Draw>
    <path d="m41 121 101-28 58 26-92 33Z" fill="#a88c70" />
    <path d="m41 121 67 31 92-33v9l-92 33-67-30Z" fill="#7e6850" />
    <Detail path="m59 127 86-25m-71 33 84-24m-66 31 77-25" color="#ddc7a2" />
    <ellipse cx="110" cy="94" rx="46" ry="14" fill={deep} />
    <path d="M65 88v25c1 16 20 25 45 25s45-9 45-26V88Z" fill={sage} />
    <path d="M72 94v19c2 10 14 16 25 18m34-5c9-4 14-9 15-15" stroke={mint} strokeWidth="1.25" />
    <path d="M65 100H51c-7 0-7 9 0 10h14m90-10h14c7 0 7 9 0 10h-14" fill={gold} />
    <Move name="lid-lift" y={-14} x={6} turn={10} origin="110px 87px" delay={280} duration={1100}>
      <path d="M64 90c3-13 22-20 46-20 27 0 45 7 47 20-8 8-28 11-47 11s-37-3-46-11Z" fill={paper} />
      <path d="M99 70v-7h22v7" fill={gold} />
      <Detail path="M74 91c15 6 55 7 72 0" />
    </Move>
    <Move name="rising-steam" kind="drift" y={-12} delay={740} duration={1340}>
      <path d="M89 63c-8-11 10-14 3-26m17 24c9-10-10-17-1-27m18 29c9-10-7-17 1-25" stroke="#dae5bc" strokeWidth="1.5" />
    </Move>
    <path d="m171 96 30-47 5 4-27 49Z" fill={gold} />
  </Draw>
}

export function TravelScene() {
  return <Draw>
    <g transform="translate(112 51) rotate(9 44 44)">
      <path d="M3 8 27 0l24 7 31-8v83l-31 8-24-7-24 8Z" fill={sky} />
      <path d="M27 0v83m24-76v83" stroke="#91ae9e" strokeWidth="1.2" />
      <Detail path="m8 32 11-8 12 3 16-10 12 7 18-11M8 62l13-9 12 5 16-7 10 4 13-13" />
      <Signal name="itinerary-route" path="m13 67 9-21 16-7 18 8 15-17" color="#3c7466" delay={590} />
      <circle cx="13" cy="67" r="3" fill={sand} />
      <circle cx="71" cy="30" r="4" fill={sand} />
    </g>
    <Move name="luggage-roll" x={-15} y={5} turn={-8} origin="91px 128px" delay={250} duration={1060}>
      <path d="M76 64V38h32v26m-24 0V43h17v21" fill={slate} />
      <path d="m58 66 16-12 58 8 4 74-15 12-63-9Z" fill={sage} />
      <path d="m58 66 63 10v72l-63-9Z" fill={paper} />
      <path d="m121 76 11-14 4 74-15 12Z" fill={slate} />
      <Detail path="m67 78 1 52m10-51 1 53m12-51 1 53m10-51 1 51m9-48v47" />
      <path d="M61 141v5m53 0v6" stroke={ink} strokeWidth="4" />
      <path d="m105 82 20 14-8 12-20-14Z" fill={gold} />
    </Move>
  </Draw>
}

export function MediaScene() {
  return <Draw>
    <g transform="translate(142 69) rotate(12 28 27)" fill={sky}>
      <circle cx="30" cy="31" r="30" fill={slate} />
      <circle cx="26" cy="27" r="26" />
      <circle cx="26" cy="27" r="6" fill={deep} />
      <path d="M26 10a5 5 0 1 0 0 10 5 5 0 1 0 0-10Zm13 13a5 5 0 1 0 0 10 5 5 0 1 0 0-10Zm-13 13a5 5 0 1 0 0 10 5 5 0 1 0 0-10ZM13 23a5 5 0 1 0 0 10 5 5 0 1 0 0-10Z" fill={deep} stroke="none" />
    </g>
    <g transform="translate(45 61) rotate(-7 67 42)">
      <path d="M5 6h123v65l-123 5Z" fill={slate} />
      <path d="M0 4h123v66H0Z" fill={paper} />
      <path d="M0 4h123v16H0Z" fill={deep} />
      <path d="M10 6l-6 12m26-12-6 12m26-12-6 12m26-12-6 12m26-12-6 12m26-12-6 12" stroke={sky} strokeWidth="2.5" />
      <Detail path="M12 30h36m-36 8h24m45-8h27m-27 8h27m-96 17h98m-98 7h71" />
      <Move name="clapperboard" kind="swing" turn={-24} origin="5px 5px" delay={260} duration={790}>
        <path d="M0 4h123v-15H0Z" fill={deep} />
        <path d="M12-1 18-10M34-1l6-9m16 9 6-9m16 9 6-9m16 9 6-9" stroke={paper} strokeWidth="2.5" />
      </Move>
      <Move name="playback-indicator" kind="light" delay={1000} origin="59px 42px">
        <path d="m55 27 18 10-18 10Z" fill={gold} />
      </Move>
    </g>
  </Draw>
}
