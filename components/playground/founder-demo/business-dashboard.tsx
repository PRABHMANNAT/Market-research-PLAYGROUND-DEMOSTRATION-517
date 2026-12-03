"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, CheckCheck, ClipboardList, FileSearch, FlaskConical, MessagesSquare, Pencil, Plus, ScanLine } from "lucide-react"
import { IndustryOptions } from "../industry-options"
import { IndustryProjectCover } from "./industry-scene"
import { isIndustryId, productIndustry } from "@/lib/playground/product-industries"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { startupName, evidenceFor, evidenceSources, formatRate, shortDate, productMetrics, type DemoProduct } from "@/lib/playground/founder-demo"
import { audiences, type Audience } from "@/lib/playground/founder-demo-fixtures"
import { marketCases } from "@/lib/playground/market-research"
import { industryNews } from "@/lib/playground/industry-news"
import { founderDemoRoutes as routes } from "@/lib/playground/routes"
import { DashboardCalendar, DashboardDate } from "./dashboard-calendar"
import { EmptyState } from "./ui"
import { useFounderDemo } from "./workspace"
import styles from "./founder-demo.module.css"
import board from "./overview.module.css"


const newsDate = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short", timeZone: "UTC" })

function ProductEditor({ current }: { current?: DemoProduct }) {
  const { dispatch, founderIndustry } = useFounderDemo()
  const dialogId = current ? `edit-product-${current.id}` : "new-product"
  const [open, setOpen] = useState(false)
  const [error, setError] = useState("")

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get("name") ?? "").trim()
    const goal = String(fields.get("goal") ?? "").trim()
    const industry = fields.get("industry")
    if (!name || !goal) {
      setError("Enter a product name and a validation goal.")
      return
    }
    dispatch({
      type: "save-product",
      id: current?.id ?? crypto.randomUUID(),
      product: { name, goal, audience: fields.get("audience") as Audience, industry: isIndustryId(industry) ? industry : undefined },
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { setError(""); setOpen(next) }}>
      <DialogTrigger asChild aria-controls={dialogId}>
        <button type="button" className={current ? board.edit : board.create} aria-label={current ? "Edit product" : "New product"} title={current ? "Edit product" : "New product"}>
          {current ? <><Pencil size={14} aria-hidden="true" /> Edit brief</> : <><Plus size={16} aria-hidden="true" /> New product</>}
        </button>
      </DialogTrigger>
      <DialogContent id={dialogId} className={`pg-crm ${styles.dialog}`}>
        <DialogTitle>{current ? "Edit product" : "New product"}</DialogTitle>
        <DialogDescription>Set the audience and the question you want to answer.</DialogDescription>
        <form className={styles.form} onSubmit={save}>
          <div className={styles.field}>
            <label htmlFor="demo-product-name">Product name</label>
            <input id="demo-product-name" name="name" defaultValue={current?.name} maxLength={64} required />
          </div>
          <div className={styles.field}>
            <label htmlFor="demo-product-audience">Target audience</label>
            <select id="demo-product-audience" name="audience" defaultValue={current?.audience ?? "clinic"}>
              {Object.entries(audiences).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="demo-product-industry">Industry</label>
            <select id="demo-product-industry" name="industry" defaultValue={current ? current.industry : founderIndustry}>
              <IndustryOptions emptyLabel="Use target audience" />
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="demo-product-goal">Validation goal</label>
            <textarea id="demo-product-goal" name="goal" defaultValue={current?.goal} rows={3} maxLength={240} required />
          </div>
          {error && <p className={styles.formError} role="alert">{error}</p>}
          <button type="submit" className={styles.primary}>{current ? "Save changes" : "Create product"}</button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Print({ name, className }: { name: string; className?: string }) {
  return <svg fill="none" aria-hidden="true" focusable="false" className={className}>
    <use href={`/playground/overview/prints.svg#${name}`} />
  </svg>
}

export function BusinessDashboard() {
  const { product } = useFounderDemo()
  const industry = productIndustry(product)
  const metrics = productMetrics(product)
  const evidence = evidenceFor(product)
  const stats = [
    { name: "Campaigns", value: product.campaigns.length, note: "Validation experiments", href: routes.campaigns, print: "campaign" },
    { name: "People reached", value: metrics.reached, note: "Across campaigns", href: routes.evidence, print: "reach" },
    { name: "Showed interest", value: metrics.interested, note: formatRate(metrics.interestRate) + " of people reached", href: routes.evidence, print: "interest" },
    { name: "Confirmed pilots", value: metrics.confirmed, note: metrics.invited + (metrics.invited === 1 ? " invitation" : " invitations"), href: routes.pilots, print: "pilot" },
  ]

  return (
    <div className={board.overview}>
      <header className={board.hero}>
        <div>
          <h1>Overview<span aria-hidden="true">.</span></h1>
          {product.id === "jobpitch" && <Link className={board.edit} href={routes.research}><MessagesSquare size={15}/> Open Sherlock</Link>}
          <div className={board.context}><strong>{startupName(product)}</strong><span aria-hidden="true">/</span><DashboardDate /></div>
        </div>
        <ProductEditor />
      </header>

      <ul className={board.stats} aria-label="Selected product metrics">
        {stats.map(({ name, value, note, href, print }) => (
          <li key={name}>
            <Link className={board.stat} data-print={print} href={href}>
              <span className={board.statName}>{name}<ArrowUpRight size={14} aria-hidden="true" /></span>
              <strong>{value.toLocaleString("en-AU")}</strong>
              <small>{note}</small>
              <Print name={print} className={board.statPrint} />
            </Link>
          </li>
        ))}
      </ul>

      <div className={board.grid}>
        <section className={board.card} aria-label="Current project">
          <header className={board.head}>
            <h2>Current project</h2>
            <ProductEditor current={product} />
          </header>
          <IndustryProjectCover industry={industry} title={product.name} description={product.goal} />
          <nav className={board.shortcuts} aria-label="Project tools">
            <Link href={routes.sandbox}><span className={board.toolIcon}><FlaskConical size={18} /></span><span>Sherlock Sandbox</span><ArrowUpRight size={14} /></Link>
            <Link href={routes.campaigns}><span className={board.toolIcon}><ClipboardList size={18} /></span><span>Validation campaigns</span><ArrowUpRight size={14} /></Link>
          </nav>
        </section>

        <DashboardCalendar />

        <section className={board.card} aria-label="Feedback">
          <header className={board.head}>
            <h2>Latest feedback</h2>
            <Link href={routes.evidence} className={board.more}>View evidence <ArrowRight size={14} /></Link>
          </header>
          {evidence.length ? <ul className={board.feedback}>
            {evidence.slice(0, 2).map(record => {
              const Icon = { campaign: MessagesSquare, simulation: ScanLine, pilot: CheckCheck }[record.source]
              return <li key={record.id}><Link href={record.href}>
                <span className={board.recordIcon}><Icon size={17} aria-hidden="true" /></span>
                <div>
                  <div className={board.byline}><span>{evidenceSources[record.source]}</span><time dateTime={record.at}>{shortDate(record.at)}</time></div>
                  <p>{record.detail || record.title}</p>
                  {record.detail && <small>{record.title}</small>}
                </div>
              </Link></li>
            })}
          </ul> : <div className={board.empty}><EmptyState icon={FileSearch} title="No feedback yet" description="Add a simulation or campaign response to start the record." /></div>}
        </section>

        <section className={board.card} aria-label="Market research">
          <header className={board.head}>
            <h2>{product.audience === "career" ? "Career market research" : product.audience === "hiring" ? "Hiring market research" : "Industry news"}</h2>
            <Link className={board.more} href={routes.market}>Research desk <ArrowRight size={14} /></Link>
          </header>
          <ul className={board.news}>
            {["career","hiring"].includes(product.audience) ? marketCases(product.audience).slice(0,3).map(item => <li key={item.name}>
              <Link href={routes.market + "?company=" + encodeURIComponent(item.name)}>
                <Print name="design" className={board.newsPrint}/><div><strong>{item.name}</strong><small>{item.category}</small></div><ArrowUpRight size={15}/>
              </Link></li>) : industryNews.map(({ title, city, source, date, href, topic }) => <li key={href}>
              <a href={href} target="_blank" rel="noreferrer">
                <Print name={topic} className={board.newsPrint} />
                <div><strong>{title}</strong><small>{city} · {source} · <time dateTime={date}>{newsDate.format(new Date(date))}</time></small></div>
                <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>)}
          </ul>
        </section>
      </div>
    </div>
  )
}
