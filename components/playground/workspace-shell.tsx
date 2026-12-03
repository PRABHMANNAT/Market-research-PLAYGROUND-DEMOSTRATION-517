"use client"

import { useState, useEffect, type ReactNode } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowLeftRight, ArrowUpRight, Bell, BookOpen, BriefcaseBusiness, ChartColumnIncreasing, ChevronLeft, ChevronRight, ClipboardList, ContactRound, FlaskConical, Handshake, LayoutDashboard, LogIn, LogOut, Menu, MessageCircleQuestion, Moon, Radar, ScanSearch, Search, Settings2, Sun, UserRound, X } from "lucide-react"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useAppTheme } from "@/components/theme/ThemeProvider"
import { signOutOfPlayground } from "@/app/login/actions"
import { founderDemoRoutes as routes, signInHref, workspaceHome, type Workspace } from "@/lib/playground/routes"
import { PlaygroundBrand, PlaygroundMark } from "./brand"
import { SocratesNavIcon } from "./founder-demo/crm-socrates-logo"
import { PersonAvatar } from "./person-avatar"
import { FounderNotifications } from "./sherlock-beta/dashboard"
import styles from "./founder-demo/founder-demo.module.css"
import rail from "./workspace-rail.module.css"

const railPreference = "playground:workspace-rail-expanded"

const founderPages = [
  { title: "Dashboard", href: routes.dashboard, icon: LayoutDashboard, section: routes.dashboard },
  { title: "Simulation", href: routes.sandbox, icon: FlaskConical, section: routes.sandbox },
  { title: "Sherlock", href: routes.pilots, icon: ScanSearch, section: routes.pilots },
  { title: "Connections", href: routes.connections, icon: Handshake, section: routes.connections },
  { title: "Atlas", href: routes.research, icon: SocratesNavIcon, section: routes.research },
  { title: "Validation campaigns", href: routes.campaigns, icon: ClipboardList, section: routes.dashboard },
  { title: "Market intelligence", href: routes.market, icon: Radar, section: routes.dashboard },
  { title: "Product evidence", href: routes.evidence, icon: ChartColumnIncreasing, section: routes.dashboard },
  { title: "Decision review", href: routes.agent, icon: MessageCircleQuestion, section: routes.sandbox },
  { title: "Find testers", href: "/founder/testers", icon: ContactRound, section: routes.connections },
]
const testerPages = [
  { title: "My profile", href: "/tester", icon: UserRound, section: "/tester" },
  { title: "Opportunities", href: "/tester/opportunities", icon: BriefcaseBusiness, section: "/tester/opportunities" },
]

export function ThemeButton({ inAccountMenu = false }: { inAccountMenu?: boolean } = {}) {
  const { theme, toggleTheme } = useAppTheme()
  const dark = theme === "dark"
  const label = dark ? "Switch to light mode" : "Switch to dark mode"
  const Icon = dark ? Sun : Moon
  return <button type="button" className={inAccountMenu ? styles.accountItem : "pg-icon-button"} aria-label={label} title={label} onClick={toggleTheme}>
    <Icon size={inAccountMenu ? 16 : 18} aria-hidden="true" />
    {inAccountMenu && (dark ? "Light mode" : "Dark mode")}
  </button>
}

export function PlaygroundWorkspace({
  children, workspace, company, signedIn = false, liveNotifications = signedIn, showStudies = false, productPicker, demo = false,
}: {
  children: ReactNode
  workspace: Workspace
  signedIn?: boolean
  liveNotifications?: boolean
  showStudies?: boolean
  company?: string
  productPicker?: ReactNode
  demo?: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [searching, setSearching] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [railExpanded, setRailExpanded] = useState(false)
  const founder = workspace === "founder"
  const workspaceLabel = founder ? "Founder workspace" : "Tester workspace"
  const avatar = founder ? "vibrent_6" : "vibrent_2"
  const closeAccount = () => { setAccountOpen(false); setMenuOpen(false) }
  const settings = founder ? "/settings" : "/tester/settings"
  const pages = [
    ...(founder ? founderPages : testerPages),
    ...(showStudies && founder ? [{ title: "Studies", href: "/founder/studies", icon: BookOpen, section: routes.dashboard }] : []),
    { title: "Settings", href: settings, icon: Settings2, section: settings },
  ]
  const current = pages.find(({ href }) => pathname === href)
    ?? (founder && pathname === "/settings/profile" ? { title: "Personal settings", section: settings } : undefined)
    ?? (pathname.startsWith("/founder/testers/") ? { title: "Tester profile", section: routes.connections } : pages[0])
  const primary = founder ? founderPages.filter(({ href, section }) => href === section) : testerPages
  const studio = pathname === routes.sandbox || pathname === routes.pilots
  const [shortcut, setShortcut] = useState("Ctrl K")
  const mainId = demo ? "founder-demo-main" : "playground-main"
  useEffect(() => {
    try { setRailExpanded(localStorage.getItem(railPreference) === "true") }
    catch { /* The rail works without browser storage. */ }
  }, [])
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut("⌘ K")
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearching(open => !open)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  function toggleRail() {
    const next = !railExpanded
    setRailExpanded(next)
    try { localStorage.setItem(railPreference, String(next)) }
    catch { /* The preference lasts for this visit. */ }
  }

  function navigate(href: string) {
    setSearching(false)
    setMenuOpen(false)
    router.push(href)
  }

  return <div className={`pg-app pg-crm ${styles.workspace}`}>
    <a className="pg-skip" href={`#${mainId}`}>Skip to content</a>
    <div className={`${styles.frame} ${rail.frame}`} data-studio={studio || undefined} data-rail-expanded={railExpanded}>
      <aside className={styles.sidebar} aria-label="Playground workspace">
        <div className={styles.brandRow}>
          <Link href={workspaceHome[workspace]} className={`${styles.compactBrand} ${rail.mark}`} aria-label="Playground home"><PlaygroundMark /></Link>
          <div className={`${styles.fullBrand} ${rail.brand}`}><PlaygroundBrand href={workspaceHome[workspace]} /></div>
          <button className={styles.menuButton} type="button" aria-label={menuOpen ? "Close workspace menu" : "Open workspace menu"} aria-expanded={menuOpen} aria-controls="workspace-nav" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <button
          type="button"
          className={rail.toggle}
          aria-label={railExpanded ? "Collapse navigation" : "Expand navigation"}
          aria-expanded={railExpanded}
          aria-controls="workspace-nav"
          onClick={toggleRail}
        >
          {railExpanded ? <ChevronLeft size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
        </button>
        <div className={styles.navArea} id="workspace-nav" data-open={menuOpen}>
          <nav className={styles.nav} aria-label={founder ? "Founder workspace" : "Tester workspace"}>
            {primary.map(({ title, href, icon: Icon }) => <Link key={href} href={href} className={`${styles.navLink} ${rail.link}`} aria-current={href === pathname ? "page" : href === current.section ? "location" : undefined} onClick={() => setMenuOpen(false)}>
              <Icon aria-hidden="true" size={20} /><span>{title}</span>
            </Link>)}
          </nav>
          <div className={styles.sidebarFooter}>
            <Link href={settings} className={`${styles.navLink} ${rail.link}`} aria-current={pathname === settings ? "page" : current.section === settings ? "location" : undefined} onClick={() => setMenuOpen(false)}><Settings2 size={20} aria-hidden="true" /><span>Settings</span></Link>
            <Popover open={accountOpen} onOpenChange={setAccountOpen}>
              <PopoverTrigger asChild aria-controls="workspace-options">
                <button type="button" className={`${styles.navLink} ${rail.link}`} aria-label="Workspace options">
                  <PersonAvatar avatar={avatar} size={32} /><span>Workspace options</span>
                </button>
              </PopoverTrigger>
              <PopoverContent id="workspace-options" className={`pg-crm ${styles.accountPanel}`} side="top" align="start" sideOffset={10} collisionPadding={12} aria-label="Workspace options">
                <div className={styles.accountIdentity}>
                  <PersonAvatar avatar={avatar} size={36} />
                  <div><strong>{signedIn ? company || "Playground account" : "Guest"}</strong><small>{workspaceLabel}</small></div>
                </div>
                <div className={styles.accountGroup}>
                  {(founder || signedIn) && <Link className={styles.accountItem} href={founder ? "/settings/profile" : settings + "#account"} onClick={closeAccount}>
                    <UserRound size={16} aria-hidden="true" />{founder ? "Personal settings" : "Account settings"}
                  </Link>}
                  <Link className={styles.accountItem} href={founder ? workspaceHome.tester : workspaceHome.founder} onClick={closeAccount}>
                    <ArrowLeftRight size={16} aria-hidden="true" />{founder ? "Tester workspace" : "Founder workspace"}
                  </Link>
                  <ThemeButton inAccountMenu />
                </div>
                <div className={styles.accountGroup}>
                  {signedIn ? <form action={signOutOfPlayground}>
                    <button type="submit" className={styles.accountItem}><LogOut size={16} aria-hidden="true" />Sign out</button>
                  </form> : <Link className={styles.accountItem} href={signInHref(workspace, pathname)} onClick={closeAccount}>
                    <LogIn size={16} aria-hidden="true" />Sign in
                  </Link>}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </aside>
      <div className={styles.body}>
        <header className={styles.toolbar}>
          <div className={styles.crumb}>{pathname !== routes.research && <><span>Workspace</span><ChevronRight size={14} aria-hidden="true" />{studio ? <h1>{current.title}</h1> : <strong>{current.title}</strong>}</>}</div>
          <div className={styles.toolbarActions}>
            <Dialog open={searching} onOpenChange={setSearching}>
              <DialogTrigger asChild aria-controls="workspace-page-search"><button type="button" className={styles.searchTrigger} aria-label="Search workspace pages"><Search size={16} aria-hidden="true" /><span>Find a page</span><kbd>{shortcut}</kbd></button></DialogTrigger>
              <DialogContent id="workspace-page-search" className={`pg-crm ${styles.dialog} ${styles.jumpDialog}`}>
                <DialogTitle>Find a page</DialogTitle>
                <DialogDescription className="sr-only">Search workspace pages. Use the arrow keys to select a result.</DialogDescription>
                <Command label="Workspace pages">
                  <CommandInput placeholder="Search pages…" />
                  <CommandList>
                    <CommandEmpty>No matching pages.</CommandEmpty>
                    {pages.map(({ href, title, icon: Icon }) => <CommandItem key={href} value={title} onSelect={() => navigate(href)}><Icon aria-hidden="true" />{title}<ArrowUpRight className="ml-auto" aria-hidden="true" /></CommandItem>)}
                  </CommandList>
                </Command>
              </DialogContent>
            </Dialog>
            {productPicker}
            <Popover>
              <PopoverTrigger asChild aria-controls="workspace-notifications">
                <button type="button" className={styles.notificationButton} aria-label="Notifications">
                  <Bell size={19} strokeWidth={1.65} aria-hidden="true" />
                </button>
              </PopoverTrigger>
              <PopoverContent id="workspace-notifications" align="end" className={styles.notifications} aria-label="Notifications">
                {founder && liveNotifications ? <FounderNotifications /> : <><strong>Notifications</strong><p>No notifications yet.</p></>}
              </PopoverContent>
            </Popover>
          </div>
        </header>
        <main className={styles.main} tabIndex={-1} id={mainId}>
          {demo ? children : <div className={`${styles.content} ${styles.directoryContent}`}>{children}</div>}
        </main>
      </div>
    </div>
  </div>
}
