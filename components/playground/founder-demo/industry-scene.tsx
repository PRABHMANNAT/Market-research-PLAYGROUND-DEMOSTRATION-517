import { industryFamilies, type Industry, type IndustryFamily } from "@/lib/playground/product-industries"
import { featuredIndustryScenes } from "./industry-featured-scenes"
import { Platform } from "./industry-scene-art"
import { AiScene, CareersScene, CommerceScene, DeveloperScene, EducationScene, LogisticsScene, MedtechScene, SaasScene, SecurityScene } from "./industry-scenes-work"
import { AgricultureScene, ClimateScene, EnergyScene, FoodScene, MediaScene, MobilityScene, PropertyScene, TravelScene } from "./industry-scenes-world"
import { ConsumerScene, GamingScene, ManufacturingScene, PublicScene, ScienceScene } from "./industry-scenes-objects"
import board from "./overview.module.css"
import styles from "./industry-scene.module.css"

const scenes = {
  ...featuredIndustryScenes,
  medtech: MedtechScene,
  careers: CareersScene,
  education: EducationScene,
  saas: SaasScene,
  ai: AiScene,
  developer: DeveloperScene,
  security: SecurityScene,
  commerce: CommerceScene,
  logistics: LogisticsScene,
  mobility: MobilityScene,
  property: PropertyScene,
  climate: ClimateScene,
  energy: EnergyScene,
  agriculture: AgricultureScene,
  food: FoodScene,
  travel: TravelScene,
  media: MediaScene,
  gaming: GamingScene,
  manufacturing: ManufacturingScene,
  science: ScienceScene,
  public: PublicScene,
  consumer: ConsumerScene,
} satisfies Record<IndustryFamily, () => React.ReactNode>

export function IndustryProjectCover({ industry, title, description }: { industry: Industry; title: string; description: string }) {
  const Icon = industry.icon
  return (
    <div className={board.cover} style={{ backgroundColor: industryFamilies[industry.family] }}>
      <div className={board.coverText}>
        <span><Icon size={14} aria-hidden="true" />{industry.label}</span>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <IndustryScene key={industry.family} family={industry.family} />
    </div>
  )
}

function IndustryScene({ family }: { family: IndustryFamily }) {
  const Scene = scenes[family]
  const isMedical = family === "medtech"
  return (
    <div className={styles.scene} data-industry-scene={family} aria-hidden="true">
      <svg className={styles.art} viewBox={isMedical ? "0 0 320 228" : "0 0 240 178"} fill="none" focusable="false">
        {!isMedical && <Platform />}
        <Scene />
      </svg>
    </div>
  )
}
