import { useId } from "react"
import css from "./scan-press.module.css"

type Point = [number, number, number]
function project([x, y, z]: Point) {
  return [30 + x * .95 + y * .56, 144 - x * .27 + y * .55 - z].map(n => n.toFixed(2)).join(",")
}
function face(...points: Point[]) { return points.map(project).join(" ") }

type BlockProps = { x:number; y:number; z:number; w:number; d:number; h:number; palette: readonly [string,string,string] }
function Block({ x,y,z,w,d,h,palette }: BlockProps) {
  const r=x+w, f=y+d, t=z+h
  return <g stroke="#21352e" strokeWidth="1.2" strokeLinejoin="round">
    <polygon points={face([x,f,z],[r,f,z],[r,f,t],[x,f,t])} fill={palette[1]}/>
    <polygon points={face([r,y,z],[r,f,z],[r,f,t],[r,y,t])} fill={palette[2]}/>
    <polygon points={face([x,y,t],[r,y,t],[r,f,t],[x,f,t])} fill={palette[0]}/>
  </g>
}
const alloy = ["#d5d9b9","#8d9b83","#697e6e"] as const
const shell = ["#f2e8c9","#c4b593","#8e947a"] as const
const graphite = ["#5c7060","#354b41","#263c35"] as const

export function ScanPress({ state, capture }: { state: "idle" | "running" | "complete"; capture?: string }) {
  const id=useId().replace(/:/g,"")
  const belt=id+"-belt", card=id+"-card", grid=id+"-grid"
  return <svg className={css.press} viewBox="0 0 386 226" aria-hidden="true" data-mode={state}>
    <defs>
      <clipPath id={belt}><rect x="1" y="7" width="300" height="70" rx="6"/></clipPath>
      <pattern id={grid} width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0v12" fill="none" stroke="#acc39d" strokeOpacity=".28" strokeWidth=".8"/></pattern>
      <g id={card} stroke="#293c33" strokeWidth="1.6" strokeLinejoin="round">
        <rect x="2" y="3" width="73" height="56" rx="5" fill="#75866c"/>
        <rect width="73" height="56" rx="5" fill="#dce3be"/>
        <rect x="6" y="7" width="24" height="26" rx="3" fill="#b0bd92"/>
        <circle cx="18" cy="15" r="4" fill="#5b715a"/><path d="M10 28q1-12 8-8 8-3 9 8z" fill="#72856a"/>
        <path d="M37 12h23m-23 7h17m-17 8h27M8 42h34" fill="none" strokeWidth="2.3"/>
        <path d="M51 40v8m4-8v8m3-8v8m5-8v8" fill="none"/>
      </g>
    </defs>
    <g transform="matrix(.95 -.27 .56 .55 30 144)">
      <rect x="-25" y="-38" width="355" height="171" fill={`url(#${grid})`}/>
      <path d="M-16-12h12m-6-6v12m307 112h12m-6-6v12M-8 103h12m-6-6v12" fill="none" stroke="#809780" strokeWidth="1.5"/>
    </g>
    <Block x={-4} y={-3} z={-7} w={310} d={88} h={10} palette={graphite}/>
    <Block x={-4} y={-3} z={3} w={310} d={88} h={4} palette={alloy}/>
    <g transform="matrix(.95 -.27 .56 .55 30 137)">
      <rect x="1" y="7" width="300" height="70" rx="7" fill="#465c4f" stroke="#283e33" strokeWidth="2"/>
      <g clipPath={`url(#${belt})`}><g className={css.cards}>
        {[-1,0,1,2,3,4].map(i=><use key={i} href={`#${card}`} x={i*89+7} y="14"/>)}
      </g></g>
    </g>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M54 176l30 15q5 2 10 .5l48-14" stroke="#95ad90" strokeWidth="1.2"/>
      <path d="M258 146l30-9q6-2 10-1l14 3q5 2 9-1l30-8" stroke="#293e34" strokeWidth="4"/>
      <path d="M258 145l30-9q6-2 10-1l14 3q5 2 9-1l30-8" stroke="#9b9272" strokeWidth="1.6"/>
    </g>
    <g transform="matrix(.95 -.27 0 1 78 188)" stroke="#6d806c" strokeWidth="1.1">
      {[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M${30+i*5} 0l-2 4`}/>)}
    </g>
    <Block x={132} y={-6} z={7} w={30} d={11} h={53} palette={graphite}/>
    <g className={css.light}>
      <polygon points={face([147,4,58],[147,77,58],[147,77,10],[147,4,10])} fill="#bde9ac" fillOpacity=".24"/>
      <polygon points={face([145,3,10],[150,3,10],[150,78,10],[145,78,10])} fill="#e1fb9c"/>
    </g>
    <Block x={131} y={78} z={7} w={31} d={12} h={55} palette={alloy}/>
    <Block x={123} y={-10} z={60} w={48} d={104} h={13} palette={shell}/>
    <g transform="matrix(.95 -.27 .56 .55 30 71)" fill="#75816c" stroke="#63715e" strokeWidth=".7">
      {[[128,-5],[164,-5],[128,89],[164,89]].map(([x,y])=><g key={x+"-"+y}><circle cx={x} cy={y} r="2.1"/><path d={`m${x-1.2} ${y+1.2} 2.4-2.4`} stroke="#d8d2b2"/></g>)}
    </g>
    <g transform="matrix(.56 .55 0 1 191 28)" stroke="#526853" strokeWidth="1.4">
      {[11,15,19,23,27,31,35,39].map(x=><path key={x} d={`M${x} 2v5`}/>)}
    </g>
    <g transform="matrix(.95 -.27 .56 .55 30 71)">
      <rect x="132" y="-2" width="28" height="69" rx="5" fill="#516052" stroke="#263a31" strokeWidth="1.5"/>
      <rect x="138" y="5" width="16" height="53" rx="2" fill="#243a31"/>
      {[11,20,29,38,47].map(y=><path key={y} d={`M141 ${y}h10`} stroke="#cfe9a5" strokeWidth="3"/>)}
      <circle cx="146" cy="79" r="5" fill="#dba073" stroke="#374b3f" strokeWidth="1.5"/>
    </g>
    <Block x={179} y={77} z={7} w={65} d={13} h={6} palette={graphite}/>
    <g transform="matrix(.95 -.27 .56 .55 30 131)" fill="#c8e49b">
      {[186,193,200,207,214,221,228].map((x,i)=><rect key={x} className={css.led} style={{animationDelay:`${i*80}ms`}} x={x} y="81" width="4" height="5"/>)}
    </g>
    {capture && <g key={capture} className={css.stamp} transform="translate(285 80)">
      <path d="M0 18V0h32" stroke="#cfebaa" fill="none" strokeDasharray="2 3"/>
      <rect x="31" y="-10" width="26" height="19" rx="5" fill="#d7eda5"/>
      <path d="m39 0 4 3 6-7" fill="none" stroke="#314431" strokeWidth="2"/>
    </g>}
  </svg>
}
