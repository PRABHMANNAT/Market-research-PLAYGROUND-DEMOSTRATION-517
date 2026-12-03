import type { ReactNode } from "react"
import styles from "./industry-scene.module.css"

export const ink = "#293c39"
export const paper = "#e5e9d0"
export const light = "#f0eed6"
export const mint = "#b4c8ab"
export const sage = "#789a83"
export const deep = "#426b60"
export const slate = "#77979c"
export const sky = "#bfd5d0"
export const sand = "#ceb483"
export const gold = "#ddc493"

export function Platform() {
  return (
    <g strokeLinejoin="round">
      <path d="m25 145 109-35 90 29-115 32Z" fill="#19292c" opacity=".46" />
      <path d="m26 140 108-34 84 28v5l-110 32-82-26Z" fill="#42595a" stroke="#263c40" strokeWidth="1.3" />
      <path d="m26 140 108-34 84 28-110 32Z" fill="#77908a" fillOpacity=".45" stroke="#aebfa7" strokeWidth="1.1" strokeOpacity=".76" />
      <path d="m39 144 108-34m-90 40 109-34m-90 40 109-34m-90 40 109-34m-159 5 81 27m-62-33 82 26m-62-32 83 26m-64-32 84 26" stroke="#c0d4bb" strokeWidth=".75" opacity=".28" />
    </g>
  )
}

export function Draw({ children }: { children: ReactNode }) {
  return <g stroke={ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{children}</g>
}

type Movement = "place" | "swing" | "rotate" | "light" | "drift"

export function Move({ name, kind = "place", x = 0, y = 0, turn = 0, origin, delay = 220, duration = 920, children }: {
  name: string
  kind?: Movement
  x?: number
  y?: number
  turn?: number
  origin?: string
  delay?: number
  duration?: number
  children: ReactNode
}) {
  return <g className={styles.movement} data-movement={kind} data-part={name} style={{
    "--from-x": `${x}px`, "--from-y": `${y}px`, "--turn": `${turn}deg`,
    "--beat-delay": `${delay}ms`, "--beat-duration": `${duration}ms`, transformOrigin: origin,
  } as React.CSSProperties}>{children}</g>
}

export function Signal({ name, path, color = "#d9efac", width = 1.8, delay = 680 }: {
  name: string
  path: string
  color?: string
  width?: number
  delay?: number
}) {
  return <path className={styles.signal} data-part={name} d={path} pathLength={1} fill="none" stroke={color}
    strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" style={{ animationDelay: `${delay}ms` }} />
}

export function Detail({ path, color = "#65806d" }: { path: string; color?: string }) {
  return <path d={path} stroke={color} strokeWidth="1.15" opacity=".94" />
}
