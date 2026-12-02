import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type {
  ServiceItem,
  ServiceShapeKind,
  ServiceTone,
  ServicesData,
} from '@/types/services-page'
import { SERVICES_FALLBACK } from './servicesFallback'

const TONES: readonly ServiceTone[] = ['light', 'dark', 'muted']
const SHAPES: readonly ServiceShapeKind[] = [
  'rings',
  'morph',
  'grid',
  'orbit',
  'steps',
]

// ---------- tiny defensive readers (the CMS can hand back anything) ----------

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {}

/** [{ text: 'a' }, { text: 'b' }] -> ['a', 'b'] */
const textList = (v: unknown, key: string): string[] =>
  Array.isArray(v) ? v.map((row) => str(obj(row)[key])).filter(Boolean) : []

const pick = <T extends string>(v: unknown, allowed: readonly T[], fb: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v)
    ? (v as T)
    : fb

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

/** "Digital Experiences" -> ["Digital", "Experiences"] (splits at the middle word). */
const autoLines = (title: string): string[] => {
  const words = title.split(/\s+/).filter(Boolean)
  if (words.length < 2) return [title]
  const cut = Math.ceil(words.length / 2)
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')]
}

// ---------- mappers ----------

function mapService(raw: unknown, index: number): ServiceItem | null {
  const row = obj(raw)
  const title = str(row.title)
  if (!title) return null

  const fb = SERVICES_FALLBACK.services[index % SERVICES_FALLBACK.services.length]
  const slug = slugify(str(row.slug)) || slugify(title) || `service-${index + 1}`

  const titleLines = textList(row.titleLines, 'text')
  const deliverables = textList(row.deliverables, 'label')

  return {
    id: typeof row.id === 'string' && row.id ? row.id : slug,
    slug,
    title,
    titleLines: titleLines.length > 0 ? titleLines : autoLines(title),
    description: str(row.description) || fb.description,
    deliverables: deliverables.length > 0 ? deliverables : fb.deliverables,
    tone: pick(row.tone, TONES, fb.tone),
    shape: pick(row.shape, SHAPES, fb.shape),
  }
}

function mapDoc(doc: Record<string, unknown>): ServicesData {
  const FB = SERVICES_FALLBACK

  // hero
  const hero = obj(doc.hero)
  const heroLines = textList(hero.lines, 'text')

  // services (unique slugs: they are used as anchor ids)
  const seen = new Set<string>()
  const services = (Array.isArray(doc.services) ? doc.services : [])
    .map((s, i) => mapService(s, i))
    .filter((s): s is ServiceItem => Boolean(s))
    .map((s) => {
      let slug = s.slug
      let n = 2
      while (seen.has(slug)) slug = `${s.slug}-${n++}`
      seen.add(slug)
      return slug === s.slug ? s : { ...s, slug, id: slug }
    })

  // process
  const process = obj(doc.process)
  const processLines = textList(process.lines, 'text')
  const steps = (Array.isArray(process.steps) ? process.steps : [])
    .map((raw, i) => {
      const row = obj(raw)
      const title = str(row.title)
      if (!title) return null
      return {
        id: slugify(title) || `step-${i + 1}`,
        title,
        text: str(row.text),
      }
    })
    .filter((s): s is { id: string; title: string; text: string } => Boolean(s))

  // cta
  const cta = obj(doc.cta)
  const ctaLines = textList(cta.lines, 'text')

  return {
    hero: {
      label: str(hero.label) || FB.hero.label,
      lines: heroLines.length > 0 ? heroLines : FB.hero.lines,
      intro: str(hero.intro) || FB.hero.intro,
    },
    services: services.length > 0 ? services : FB.services,
    process: {
      label: str(process.label) || FB.process.label,
      lines: processLines.length > 0 ? processLines : FB.process.lines,
      steps: steps.length > 0 ? steps : FB.process.steps,
    },
    cta: {
      label: str(cta.label) || FB.cta.label,
      lines: ctaLines.length > 0 ? ctaLines : FB.cta.lines,
      linkLabel: str(cta.linkLabel) || FB.cta.linkLabel,
      href: str(cta.href) || FB.cta.href,
    },
  }
}

// ---------- public API ----------

export async function getServicesData(): Promise<ServicesData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findGlobal({
      slug: 'services-page',
      depth: 0,
    })
    return mapDoc(doc as unknown as Record<string, unknown>)
  } catch {
    // CMS down, global not created yet, DB not migrated... never break the page
    return SERVICES_FALLBACK
  }
}
