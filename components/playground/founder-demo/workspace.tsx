"use client"

import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { startupName, demoReducer, demoStorageKey, initialDemoState, restoreDemoState, type DemoAction, type DemoProduct, type DemoState } from "@/lib/playground/founder-demo"
import { audienceForIndustry, productIndustry, type IndustryId } from "@/lib/playground/product-industries"
import { founderDemoRoutes } from "@/lib/playground/routes"
import { PlaygroundWorkspace } from "../workspace-shell"
import styles from "./founder-demo.module.css"

const FounderDemoContext = createContext<{
  state: DemoState
  product: DemoProduct
  dispatch: Dispatch<DemoAction>
  founderIndustry?: IndustryId
} | null>(null)

export function useFounderDemo() {
  const workspace = useContext(FounderDemoContext)
  if (!workspace) throw new Error("Founder demo pages need the founder demo workspace")
  return workspace
}

function ProductMark({ product }: { product: DemoProduct }) {
  const { icon: Icon, family } = productIndustry(product)
  return <span className={styles.productMark} data-industry-family={family} aria-hidden="true"><Icon size={15} /></span>
}

export function FounderDemoWorkspace({ children, showStudies, founderIndustry, accountId }: {
  children: ReactNode
  showStudies: boolean
  founderIndustry?: IndustryId
  accountId?: string
}) {
  const pathname = usePathname()
  const dashboard = pathname === founderDemoRoutes.dashboard
  const research = pathname === founderDemoRoutes.research
  const storageKey = accountId ? demoStorageKey + ":" + accountId : demoStorageKey
  const [state, dispatch] = useReducer(demoReducer, founderIndustry, industry => industry
    ? demoReducer(initialDemoState, { type: "save-product", id: "founder-project", product: {
      name: "Your project", goal: "Add your product name and the question you want to answer.",
      industry, audience: audienceForIndustry(industry),
    } })
    : initialDemoState)
  const [ready, setReady] = useState(false)
  const product = state.products.find(({ id }) => id === state.productId) ?? state.products[0]

  useEffect(() => {
    try {
      const state = restoreDemoState(sessionStorage.getItem(storageKey))
      if (state !== initialDemoState) dispatch({ type: "restore", state })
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
  }, [storageKey])

  useEffect(() => {
    if (!ready) return
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state))
    } catch {
      // A blocked or full store should not interrupt the current visit.
    }
  }, [ready, state, storageKey])

  function selectProduct(id: string) {
    const url = new URL(window.location.href)
    for (const param of ["run", "candidate", "campaign", "company", "expert"]) url.searchParams.delete(param)
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    dispatch({ type: "select-product", id })
  }

  return (
    <FounderDemoContext.Provider value={{ state, product, dispatch, founderIndustry }}>
      <PlaygroundWorkspace workspace="founder" company={startupName(product)} demo signedIn={Boolean(accountId)} showStudies={showStudies} productPicker={
        <Select disabled={!ready} value={product.id} onValueChange={selectProduct}>
          <SelectTrigger className={styles.productTrigger} aria-label={`Product: ${product.name}`}>
            <ProductMark product={product} />
            <SelectValue><span className={styles.productName}>{product.name}</span></SelectValue>
          </SelectTrigger>
          <SelectContent className={`pg-crm ${styles.productMenu}`} align="end" sideOffset={7} collisionPadding={12} aria-label="Switch product">
            <SelectGroup>
              <SelectLabel className={styles.productMenuLabel}>Switch product</SelectLabel>
              {state.products.map((entry) => (
                <SelectItem className={styles.productItem} key={entry.id} value={entry.id} textValue={entry.name}>
                  <ProductMark product={entry} />
                  <span className={styles.productItemCopy}>
                    <strong>{entry.name}</strong>
                    <small>{productIndustry(entry).label}</small>
                  </span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      }>
        <div className={research ? `${styles.compassContent} ${styles.compassPage}` : dashboard ? `${styles.content} ${styles.dashboardContent}` : styles.content} key={product.id}>{children}</div>
      </PlaygroundWorkspace>
    </FounderDemoContext.Provider>
  )
}
