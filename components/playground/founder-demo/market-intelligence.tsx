"use client"

import { Suspense, useState } from "react"
import { Bell, BellOff, Radio, RefreshCw } from "lucide-react"
import { benchmarks, marketSnapshots } from "@/lib/playground/founder-demo-fixtures"
import { EmptyState, FilterButtons, PageHeading, SectionHeading } from "./ui"
import { useFounderDemo } from "./workspace"
import { ResearchDesk } from "./research-desk"
import { WorkspaceViews } from "./workspace-views"
import styles from "./founder-demo.module.css"

const filters = [{ id: "all", label: "All updates" }, { id: "watchlist", label: "Watched only" }] as const

export function MarketIntelligence() {
  const { state, product, dispatch } = useFounderDemo()
  const [filter, setFilter] = useState<"all" | "watchlist">("all")
  const snapshotIndex = marketSnapshots[state.snapshot] ? state.snapshot : 0
  const snapshot = marketSnapshots[snapshotIndex]
  const updates = snapshot.updates.filter(({ source }) => filter === "all" || (source !== "market" && state.watchlist.includes(source)))

  return (
    <>
      <PageHeading
        title="Startup and market intelligence"
        description={product.audience === "career" ? "Compare career tools, pricing and historical cases before planning your next customer interview." : product.audience === "hiring" ? "Compare hiring platforms and turn a market observation into your next customer interview." : "Explore the home health market and turn a company observation into your next customer interview."}
      />
      <WorkspaceViews />
      <Suspense fallback={<p>Loading research…</p>}><ResearchDesk /></Suspense>
      {product.audience !== "hiring" && product.audience !== "career" && <details><summary className={styles.textButton}>Sample competitor watchlist</summary>
      <button type="button" className={styles.textButton} onClick={() => dispatch({type:"set-snapshot", snapshot:(snapshotIndex+1)%marketSnapshots.length})}><RefreshCw size={16}/> Refresh sample feed</button>
      <div className={styles.marketLayout}>
        <section className={styles.panel} aria-label="Market feed">
          <SectionHeading title="Market feed" description="Simulated snapshots for the home monitoring market." />
          <div className={styles.feedTools}>
            <FilterButtons options={filters} active={filter} select={setFilter} label="Market update filter" />
            <p className={styles.snapshotLabel} role="status">Snapshot {snapshotIndex + 1} of {marketSnapshots.length} <span aria-hidden="true">·</span> {snapshot.label}</p>
          </div>
          {updates.length ? (
            <ul className={styles.marketFeed}>
              {updates.map((update) => (
                <li key={update.title}>
                  <span className={styles.iconTile}><Radio size={17} aria-hidden="true" /></span>
                  <div><p className={styles.rowMeta}>{update.category}</p><h3>{update.title}</h3><p>{update.detail}</p></div>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No watched updates in this snapshot" description="Watch a competitor or switch to all updates." icon={BellOff} />}
        </section>
        <section className={styles.panel} aria-label="Competitor watchlist">
          <SectionHeading title="Competitor watchlist" description={state.watchlist.length + " watched · Sample companies"} />
          <ul className={styles.watchList}>
            {benchmarks.map((benchmark) => {
              const watched = state.watchlist.includes(benchmark.id)
              return (
                <li key={benchmark.id}>
                  <div className={styles.watchHeader}>
                    <span className={styles.initials} aria-hidden="true">{benchmark.initials}</span>
                    <div><h3>{benchmark.name}</h3><p className={styles.rowMeta}>{benchmark.segment}</p></div>
                    <button className={styles.iconButton} type="button" aria-pressed={watched} aria-label={`Watch ${benchmark.name}`}
                      title={watched ? "Remove from watchlist" : "Add to watchlist"} onClick={() => dispatch({ type: "toggle-watch", id: benchmark.id })}>
                      {watched ? <Bell size={17} fill="currentColor" aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
                    </button>
                  </div>
                  <p><strong>{benchmark.position}</strong> · {benchmark.offer}</p>
                </li>
              )
            })}
          </ul>
        </section>
      </div></details>}
    </>
  )
}
