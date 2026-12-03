import {
  HeartPulse, Stethoscope, Activity, Pill, Landmark, CreditCard, Banknote,
  ChartCandlestick, ShieldCheck, ShieldPlus, UserRoundSearch, UsersRound, CalendarClock, BriefcaseBusiness,
  Speech, GraduationCap, LibraryBig, BookOpenText, PanelTop, ListTodo, ContactRound,
  BrainCircuit, ChartNoAxesCombined, Workflow, CodeXml, Cloud, PlugZap, Fingerprint,
  LockKeyhole, ShoppingBag, Store, LayoutGrid, Truck, Network, Warehouse,
  CarFront, BatteryCharging, Plane, Building2, HardHat, House, Leaf,
  Recycle, Sun, Zap, Wheat, Sprout, CookingPot, Utensils,
  Luggage, Compass, Newspaper, Video, AudioLines, Gamepad2, Trophy,
  Factory, Bot, Cpu, Dna, Microscope, Building, HandHeart,
  Scale, Package, Dumbbell, Sparkles,
} from "lucide-react"
import type { Audience } from "./founder-demo-fixtures"

export const industryFamilies = {
  medtech: "#30493d",
  fintech: "#293e4f",
  insurance: "#354454",
  hiring: "#41404e",
  careers: "#344753",
  education: "#3e4633",
  saas: "#2d4546",
  ai: "#363f50",
  developer: "#2b414c",
  security: "#303d49",
  commerce: "#4a4036",
  logistics: "#344338",
  mobility: "#333d52",
  property: "#474035",
  climate: "#324739",
  energy: "#404637",
  agriculture: "#414a32",
  food: "#493c34",
  travel: "#35484e",
  media: "#484055",
  gaming: "#373951",
  manufacturing: "#3c4544",
  science: "#394652",
  public: "#3f4353",
  consumer: "#484137",
} as const
export type IndustryFamily = keyof typeof industryFamilies

const industries = {
  "medical-devices": { label: "Medical devices", icon: HeartPulse, family: "medtech" },
  "healthcare": { label: "Healthcare & clinics", icon: Stethoscope, family: "medtech" },
  "digital-health": { label: "Digital health", icon: Activity, family: "medtech" },
  "pharma": { label: "Pharmaceuticals", icon: Pill, family: "medtech" },
  "banking": { label: "Banking", icon: Landmark, family: "fintech" },
  "payments": { label: "Payments", icon: CreditCard, family: "fintech" },
  "lending": { label: "Lending", icon: Banknote, family: "fintech" },
  "wealth": { label: "Wealth management", icon: ChartCandlestick, family: "fintech" },
  "insurance": { label: "Insurance", icon: ShieldCheck, family: "insurance" },
  "insurtech": { label: "Insurtech", icon: ShieldPlus, family: "insurance" },
  "recruitment": { label: "Recruitment", icon: UserRoundSearch, family: "hiring" },
  "hr-tech": { label: "HR technology", icon: UsersRound, family: "hiring" },
  "workforce": { label: "Workforce management", icon: CalendarClock, family: "hiring" },
  "career-tech": { label: "Career technology", icon: BriefcaseBusiness, family: "careers" },
  "coaching": { label: "Coaching", icon: Speech, family: "careers" },
  "edtech": { label: "Education technology", icon: GraduationCap, family: "education" },
  "higher-education": { label: "Higher education", icon: LibraryBig, family: "education" },
  "vocational": { label: "Vocational training", icon: BookOpenText, family: "education" },
  "b2b-saas": { label: "B2B software", icon: PanelTop, family: "saas" },
  "productivity": { label: "Productivity software", icon: ListTodo, family: "saas" },
  "crm": { label: "CRM & sales software", icon: ContactRound, family: "saas" },
  "ai": { label: "Artificial intelligence", icon: BrainCircuit, family: "ai" },
  "data-analytics": { label: "Data & analytics", icon: ChartNoAxesCombined, family: "ai" },
  "automation": { label: "Automation", icon: Workflow, family: "ai" },
  "devtools": { label: "Developer tools", icon: CodeXml, family: "developer" },
  "cloud": { label: "Cloud infrastructure", icon: Cloud, family: "developer" },
  "apis": { label: "APIs & integrations", icon: PlugZap, family: "developer" },
  "cybersecurity": { label: "Cybersecurity", icon: Fingerprint, family: "security" },
  "privacy": { label: "Privacy & compliance", icon: LockKeyhole, family: "security" },
  "ecommerce": { label: "E-commerce", icon: ShoppingBag, family: "commerce" },
  "retail": { label: "Retail", icon: Store, family: "commerce" },
  "marketplaces": { label: "Marketplaces", icon: LayoutGrid, family: "commerce" },
  "logistics": { label: "Logistics", icon: Truck, family: "logistics" },
  "supply-chain": { label: "Supply chain", icon: Network, family: "logistics" },
  "warehousing": { label: "Warehousing", icon: Warehouse, family: "logistics" },
  "mobility": { label: "Mobility", icon: CarFront, family: "mobility" },
  "electric-vehicles": { label: "Electric vehicles", icon: BatteryCharging, family: "mobility" },
  "aviation": { label: "Aviation", icon: Plane, family: "mobility" },
  "real-estate": { label: "Real estate", icon: Building2, family: "property" },
  "construction": { label: "Construction", icon: HardHat, family: "property" },
  "proptech": { label: "Property technology", icon: House, family: "property" },
  "climate-tech": { label: "Climate technology", icon: Leaf, family: "climate" },
  "circular-economy": { label: "Circular economy", icon: Recycle, family: "climate" },
  "renewable-energy": { label: "Renewable energy", icon: Sun, family: "energy" },
  "utilities": { label: "Utilities", icon: Zap, family: "energy" },
  "agriculture": { label: "Agriculture", icon: Wheat, family: "agriculture" },
  "agritech": { label: "Agricultural technology", icon: Sprout, family: "agriculture" },
  "food-tech": { label: "Food technology", icon: CookingPot, family: "food" },
  "hospitality": { label: "Hospitality", icon: Utensils, family: "food" },
  "travel": { label: "Travel", icon: Luggage, family: "travel" },
  "tourism": { label: "Tourism", icon: Compass, family: "travel" },
  "media": { label: "Media & publishing", icon: Newspaper, family: "media" },
  "creator": { label: "Creator tools", icon: Video, family: "media" },
  "music": { label: "Music & audio", icon: AudioLines, family: "media" },
  "gaming": { label: "Gaming", icon: Gamepad2, family: "gaming" },
  "esports": { label: "Esports", icon: Trophy, family: "gaming" },
  "manufacturing": { label: "Manufacturing", icon: Factory, family: "manufacturing" },
  "robotics": { label: "Robotics", icon: Bot, family: "manufacturing" },
  "hardware": { label: "Electronics & hardware", icon: Cpu, family: "manufacturing" },
  "biotech": { label: "Biotechnology", icon: Dna, family: "science" },
  "research": { label: "Scientific research", icon: Microscope, family: "science" },
  "govtech": { label: "Government technology", icon: Building, family: "public" },
  "nonprofit": { label: "Nonprofits", icon: HandHeart, family: "public" },
  "legal": { label: "Legal technology", icon: Scale, family: "public" },
  "consumer": { label: "Consumer products", icon: Package, family: "consumer" },
  "wellness": { label: "Wellness & fitness", icon: Dumbbell, family: "consumer" },
  "beauty": { label: "Beauty & personal care", icon: Sparkles, family: "consumer" },
} as const
export type IndustryId = keyof typeof industries
export type Industry = typeof industries[IndustryId]

export const industryOptions = (Object.keys(industries) as IndustryId[])
  .map(id => ({ id, label: industries[id].label }))
  .sort((a, b) => a.label.localeCompare(b.label, "en"))

export function isIndustryId(value: unknown): value is IndustryId {
  return typeof value === "string" && Object.hasOwn(industries, value)
}

const industryAliases: Record<string, IndustryId> = {
  "medtech": "medical-devices", "healthtech": "digital-health", "health technology": "digital-health",
  "clinic": "healthcare", "clinics": "healthcare", "hospital": "healthcare", "hospitals": "healthcare",
  "fintech": "payments", "finance": "banking", "financial services": "banking",
  "software": "b2b-saas", "saas": "b2b-saas", "education": "edtech",
  "hr": "hr-tech", "careers": "career-tech", "e commerce": "ecommerce",
}
const normalize = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()

export function findIndustryId(value: unknown): IndustryId | undefined {
  if (isIndustryId(value)) return value
  if (typeof value !== "string") return
  const key = normalize(value)
  const match = industryOptions.find(({ label, id }) => normalize(label) === key || normalize(id) === key)
  const alias = Object.hasOwn(industryAliases, key) ? industryAliases[key] : undefined
  return match?.id ?? alias
}

export function findIndustry(value: unknown): Industry | undefined {
  const id = findIndustryId(value)
  return id ? industries[id] : undefined
}

const defaults: Record<Audience, IndustryId> = {
  clinic: "medical-devices", career: "career-tech", hiring: "hr-tech", home: "consumer", purchasing: "supply-chain",
}

export function productIndustry(product: { industry?: IndustryId; audience: Audience }) {
  return industries[isIndustryId(product.industry) ? product.industry : defaults[product.audience]]
}

export function audienceForIndustry(industry: IndustryId): Audience {
  const family = industries[industry].family
  if (family === "medtech") return "clinic"
  if (family === "hiring") return "hiring"
  if (family === "careers") return "career"
  return "home"
}
