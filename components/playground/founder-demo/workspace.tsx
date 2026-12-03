"use client"

import { createContext, useContext, useEffect, useReducer, useState, type Dispatch, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { startupName, demoReducer, demoStorageKey, initialDemoState, restoreDemoState, type DemoAction, type DemoProduct, type DemoState, type ProductDraft } from "@/lib/playground/founder-demo"
import { audienceForIndustry, findIndustry, productIndustry, type Industry, type IndustryId } from "@/lib/playground/product-industries"
import { founderDemoRoutes } from "@/lib/playground/routes"
import { isSampleStartup, sampleStartups, type SampleStartupId } from "@/lib/playground/sample-startups"
import { isSampleFeature, SampleStartupFeature } from "./sample-startup"
import { PlaygroundWorkspace } from "../workspace-shell"
import styles from "./founder-demo.module.css"

const FounderDemoContext = createContext<{
  state: DemoState
  product: DemoProduct
  dispatch: Dispatch<DemoAction>
  founderIndustry?: IndustryId
  launchSample: (id: SampleStartupId) => void
} | null>(null)

export function useFounderDemo() {
  const workspace = useContext(FounderDemoContext)
  if (!workspace) throw new Error("Founder demo pages need the founder demo workspace")
  return workspace
}

function ProductMark({ industry }: { industry: Industry }) {
  const { icon: Icon, family } = industry
  return <span className={styles.productMark} data-industry-family={family} aria-hidden="true"><Icon size={15} /></span>
}

export function FounderDemoWorkspace({ children, showStudies, founderIndustry, accountId, startupProject, defaultSample = null }: {
  children: ReactNode
  showStudies: boolean
  founderIndustry?: IndustryId
  accountId?: string
  defaultSample?: SampleStartupId | null
  startupProject?: ProductDraft
}) {
  const pathname = usePathname()
  const dashboard = pathname === founderDemoRoutes.dashboard
  const research = pathname === founderDemoRoutes.research
  const livePage = dashboard || pathname === founderDemoRoutes.connections || pathname === founderDemoRoutes.pilots || pathname === "/founder/onboarding" || pathname.startsWith("/founder/operations/")
  const storageKey = accountId ? demoStorageKey + ":" + accountId : demoStorageKey
  const sampleStorageKey = storageKey + ":active-sample"
  const [sampleId, setSampleId] = useState<SampleStartupId | null>(defaultSample)
  const editingOwnProfile = defaultSample === sampleId && pathname === "/founder/onboarding"
  const activeSample = sampleId && !editingOwnProfile && isSampleFeature(pathname) ? sampleId : null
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
    if (startupProject) {
      dispatch({ type: "save-product", id: "founder-project", product: startupProject })
      if (url.searchParams.get("workspace") === "mine") dispatch({ type: "select-product", id: "founder-project" })
    }
    if (url.searchParams.get("product") === "jobpitch") {
      dispatch({type:"select-product",id:"jobpitch"})
      url.searchParams.delete("product")
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    }
    let savedSample: string | null = null
    try { savedSample = sessionStorage.getItem(sampleStorageKey) } catch { /* Storage is optional. */ }
    if (url.searchParams.get("workspace") === "mine" || url.pathname === "/founder/start") {
      savedSample = null
      try { sessionStorage.removeItem(sampleStorageKey) } catch { /* Storage is optional. */ }
      url.searchParams.delete("workspace")
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    }
    const requestedSample = url.searchParams.get("sample")
    const selectedSample = isSampleStartup(requestedSample) ? requestedSample : isSampleStartup(savedSample) ? savedSample : savedSample === "off" ? null : defaultSample
    setSampleId(selectedSample)
    if (isSampleStartup(requestedSample)) {
      try { sessionStorage.setItem(sampleStorageKey, requestedSample) } catch { /* Storage is optional. */ }
      url.searchParams.delete("sample")
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash)
    }
    setReady(true)
  }, [sampleStorageKey, storageKey, startupProject, defaultSample])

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

  function chooseSample(id: SampleStartupId | null) {
    setSampleId(id)
    try {
      if (id) sessionStorage.setItem(sampleStorageKey, id)
      else sessionStorage.setItem(sampleStorageKey, "off")
    } catch { /* Storage is optional. */ }
  }

  const pickerItems = activeSample
    ? Object.entries(sampleStartups).map(([id, sample]) => ({
      id, name: sample.name, detail: sample.product, industry: findIndustry(sample.industry) ?? productIndustry(product),
    }))
    : state.products.map(entry => ({
      id: entry.id, name: entry.name, detail: productIndustry(entry).label, industry: productIndustry(entry),
    }))
  const pickerId = activeSample ?? product.id
  const pickerItem = pickerItems.find(item => item.id === pickerId) ?? pickerItems[0]
  const pickerLabel = activeSample ? "Switch demo startup" : "Switch product"

  function selectPickerItem(id: string) {
    if (activeSample) {
      if (isSampleStartup(id)) chooseSample(id)
    } else {
      selectProduct(id)
    }
  }

  return (
    <FounderDemoContext.Provider value={{ state, product, dispatch, founderIndustry, launchSample: chooseSample }}>
      <PlaygroundWorkspace workspace="founder" company={livePage || activeSample ? undefined : startupName(product)} demo signedIn={Boolean(accountId)} liveNotifications={Boolean(accountId) && showStudies} showStudies={showStudies} productPicker={livePage && !activeSample ? undefined :
        <Select disabled={!ready} value={pickerId} onValueChange={selectPickerItem}>
          <SelectTrigger className={styles.productTrigger} aria-label={`${activeSample ? "Demo startup" : "Product"}: ${pickerItem.name}`}>
            <ProductMark industry={pickerItem.industry} />
            <SelectValue><span className={styles.productName}>{pickerItem.name}</span></SelectValue>
          </SelectTrigger>
          <SelectContent className={`pg-crm ${styles.productMenu}`} align="end" sideOffset={7} collisionPadding={12} aria-label={pickerLabel}>
            <SelectGroup>
              <SelectLabel className={styles.productMenuLabel}>{pickerLabel}</SelectLabel>
              {pickerItems.map((entry) => (
                <SelectItem className={styles.productItem} key={entry.id} value={entry.id} textValue={entry.name}>
                  <ProductMark industry={entry.industry} />
                  <span className={styles.productItemCopy}>
                    <strong>{entry.name}</strong>
                    <small>{entry.detail}</small>
                  </span>
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      }>
        {activeSample ? <div className={styles.content}>
          <SampleStartupFeature key={activeSample} id={activeSample} accountId={accountId} path={pathname} onExit={() => chooseSample(null)} />
        </div> : <div className={research ? `${styles.compassContent} ${styles.compassPage}` : dashboard ? `${styles.content} ${styles.dashboardContent}` : styles.content} key={product.id}>
          {children}
        </div>}
      </PlaygroundWorkspace>
    </FounderDemoContext.Provider>
  )
}
