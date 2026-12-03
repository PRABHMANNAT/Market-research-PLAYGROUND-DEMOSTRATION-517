"use client"

import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Box, ChevronDown } from "lucide-react"
import { startupName, demoReducer, demoStorageKey, initialDemoState, restoreDemoState, type DemoAction, type DemoProduct, type DemoState } from "@/lib/playground/founder-demo"
import { founderDemoRoutes } from "@/lib/playground/routes"
import { PlaygroundWorkspace } from "../workspace-shell"
import styles from "./founder-demo.module.css"

const FounderDemoContext = createContext<{
  state: DemoState
  product: DemoProduct
  dispatch: Dispatch<DemoAction>
} | null>(null)

export function useFounderDemo() {
  const workspace = useContext(FounderDemoContext)
  if (!workspace) throw new Error("Founder demo pages need the founder demo workspace")
  return workspace
}

export function FounderDemoWorkspace({ children, showStudies }: { children: ReactNode; showStudies: boolean }) {
  const pathname = usePathname()
  const dashboard = pathname === founderDemoRoutes.dashboard
  const research = pathname === founderDemoRoutes.research
  const [state, dispatch] = useReducer(demoReducer, initialDemoState)
  const [ready, setReady] = useState(false)
  const product = state.products.find(({ id }) => id === state.productId) ?? state.products[0]

  useEffect(() => {
    try {
      dispatch({ type: "restore", state: restoreDemoState(sessionStorage.getItem(demoStorageKey)) })
    } catch {
      // The demo can still run in memory if browser storage is unavailable.
    }
    const url = new URL(window.location.href)
    if (url.searchParams.get("product") === "jobpitch") {
      dispatch({type:"select-product",id:"jobpitch"})
      url.searchParams.delete("product")
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      sessionStorage.setItem(demoStorageKey, JSON.stringify(state))
    } catch {
      // A blocked or full store should not interrupt the current visit.
    }
  }, [ready, state])

  return (
    <FounderDemoContext.Provider value={{ state, product, dispatch }}>
      <PlaygroundWorkspace workspace="founder" company={startupName(product)} demo showStudies={showStudies} productPicker={
        <div className={styles.selectWrap}>
          <Box size={16} aria-hidden="true" />
          <select disabled={!ready} aria-label="Product" value={product.id} onChange={event => {
            const url = new URL(window.location.href)
            for (const param of ["run","candidate","campaign","company","expert"]) url.searchParams.delete(param)
            window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
            dispatch({type:"select-product", id:event.target.value})
          }}>
            {state.products.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </div>
      }>
        <div className={research ? `${styles.compassContent} ${styles.compassPage}` : dashboard ? `${styles.content} ${styles.dashboardContent}` : styles.content} key={product.id}>{children}</div>
      </PlaygroundWorkspace>
    </FounderDemoContext.Provider>
  )
}
