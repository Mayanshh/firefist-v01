import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type {
  WorksData,
  WorksImage,
  WorksProject,
} from '@/types/works-page'

const POOL = 6

function make(
  i: number,
  slug: string,
  title: string,
  tagline: string,
  scope: string[],
): WorksProject {
  const n = (k: number) => ((i + k) % POOL) + 1
  const im = (k: number, label: string): WorksImage => ({
    src: `/images/img${n(k)}.jpg`,
    alt: `${title}: ${label}`,
  })

  return {
    id: slug,
    slug,
    title,
    tagline,
    href: `/works/${slug}`,
    cover: im(0, 'cover'),
    hero: im(1, 'hero'),
    banner: im(3, 'banner'),
    gallery: [
      { ...im(1, 'overview'), ratio: '1.07 / 1' },
      { ...im(2, 'detail'), ratio: '0.8 / 1' },
      { ...im(3, 'campaign'), ratio: '1.35 / 1' },
      { ...im(4, 'identity'), ratio: '0.9 / 1' },
      { ...im(5, 'product'), ratio: '1.2 / 1' },
    ],
    overview: {
      heading: `${title} x Studio`,
      paragraphs: [
        `${title} started with a question: what if the brand could grow with its audience instead of being fixed at launch?`,
        `We joined at the earliest stage as creative partner, shaping the identity, product vision and launch experience together.`,
      ],
    },
    scope: { thumb: im(2, 'scope'), items: scope },
    sections: [
      {
        id: 'identity',
        label: 'Visual Identity',
        layout: 'split',
        paragraphs: [
          `${title} sits at the intersection of craft and technology.`,
          `We developed a visual language that balances precision with imagination. Expressive typography, bold imagery and a structured system bring clarity and character together.`,
        ],
        images: [im(2, 'identity one'), im(3, 'identity two')],
      },
      {
        id: 'experience',
        label: 'Product Experience',
        layout: 'full',
        paragraphs: [
          `What if the whole experience felt as considered as the brand itself?`,
          `We designed an interactive prototype that brings the vision to life, turning a few simple inputs into a complete, living system.`,
        ],
        images: [im(4, 'experience')],
      },
      {
        id: 'launch',
        label: 'Launch',
        layout: 'trio',
        paragraphs: [
          `The launch paired a focused campaign with a flexible toolkit, so the team could keep shipping long after day one.`,
        ],
        images: [im(5, 'launch one'), im(0, 'launch two'), im(1, 'launch three')],
      },
    ],
  }
}

const FALLBACK_WORKS_DATA: WorksData = {
  projects: [
    make(0, 'kinetix-audio', 'Kinetix Audio', 'Sound that moves with you.', [
      'Brand Strategy',
      'Visual Identity',
      'Motion Design',
      'Sound Design',
    ]),
    make(
      1,
      'solis-roasters',
      'Solis Roasters',
      'Coffee, roasted slowly and designed carefully.',
      ['Packaging', 'Art Direction', 'E-Commerce', 'Strategy'],
    ),
    make(
      2,
      'aether-mobility',
      'Aether Mobility',
      'Moving cities forward, quietly.',
      ['Launch Film', 'Design System', '3D', 'Product UI'],
    ),
    make(
      3,
      'monolith-press',
      'Monolith Press',
      'Independent publishing with a strong spine.',
      ['Editorial', 'Typography', 'Web Platform', 'Identity'],
    ),
    make(
      4,
      'verve-botanicals',
      'Verve Botanicals',
      'Plant-led skincare, rooted in science.',
      ['Rebrand', 'Campaign', 'Art Direction', 'Commerce'],
    ),
    make(
      5,
      'desert-transit',
      'Desert Transit',
      'Long-distance travel, reimagined.',
      ['Brand Strategy', 'Wayfinding', 'Visual Identity', 'Motion Design'],
    ),
    make(0, 'atelier-lamp', 'Atelier Lamp', 'Light with a point of view.', [
      'Product Design',
      'Brand Identity',
      'Photography',
      'Web',
    ]),
  ],
}

function resolveImage(
  upload: unknown,
  fallbackSrc: string | null | undefined,
  alt: string | null | undefined,
  defaultSrc: string,
  defaultAlt: string,
): WorksImage {
  const obj =
    upload && typeof upload === 'object'
      ? (upload as { url?: string | null; alt?: string | null })
      : null

  return {
    src: obj?.url || fallbackSrc?.trim() || defaultSrc,
    alt: alt?.trim() || obj?.alt?.trim() || defaultAlt,
  }
}

function mapDocToProject(
  doc: Record<string, unknown>,
  index: number,
): WorksProject | null {
  const title = typeof doc.title === 'string' ? doc.title.trim() : ''
  const slug = typeof doc.slug === 'string' ? doc.slug.trim() : ''
  const tagline = typeof doc.tagline === 'string' ? doc.tagline.trim() : ''
  if (!title || !slug || !tagline) return null

  const fallback = make(index, slug, title, tagline, [
    'Brand Strategy',
    'Visual Identity',
    'Digital',
  ])

  const cover = resolveImage(
    doc.coverImage,
    doc.coverSrcFallback as string | undefined,
    doc.coverAlt as string | undefined,
    fallback.cover.src,
    `${title}: cover`,
  )

  const hero = resolveImage(
    doc.heroImage,
    doc.heroSrcFallback as string | undefined,
    doc.heroAlt as string | undefined,
    fallback.hero.src,
    `${title}: hero`,
  )

  const banner = resolveImage(
    doc.bannerImage,
    doc.bannerSrcFallback as string | undefined,
    doc.bannerAlt as string | undefined,
    fallback.banner.src,
    `${title}: banner`,
  )

  const rawGallery = Array.isArray(doc.gallery) ? doc.gallery : []
  const gallery: WorksProject['gallery'] = rawGallery
    .map((item, gIdx) => {
      if (!item || typeof item !== 'object') return null
      const row = item as Record<string, unknown>
      const base = resolveImage(
        row.image,
        row.srcFallback as string | undefined,
        row.alt as string | undefined,
        `/images/img${(gIdx % POOL) + 1}.jpg`,
        `${title}: gallery ${gIdx + 1}`,
      )
      const ratio =
        typeof row.ratio === 'string' && row.ratio.trim()
          ? row.ratio.trim()
          : '1.2 / 1'
      return { ...base, ratio }
    })
    .filter((g): g is WorksProject['gallery'][number] => Boolean(g))

  const rawOverviewParagraphs = Array.isArray(doc.overviewParagraphs)
    ? doc.overviewParagraphs
    : []
  const overviewParagraphs = rawOverviewParagraphs
    .map((p) =>
      p && typeof p === 'object' && typeof (p as { text?: unknown }).text === 'string'
        ? (p as { text: string }).text.trim()
        : '',
    )
    .filter(Boolean)

  const rawScopeItems = Array.isArray(doc.scopeItems) ? doc.scopeItems : []
  const scopeItems = rawScopeItems
    .map((s) =>
      s && typeof s === 'object' && typeof (s as { label?: unknown }).label === 'string'
        ? (s as { label: string }).label.trim()
        : '',
    )
    .filter(Boolean)

  const scopeThumb = resolveImage(
    doc.scopeThumb,
    doc.scopeThumbFallback as string | undefined,
    doc.scopeThumbAlt as string | undefined,
    fallback.scope.thumb.src,
    `${title}: scope`,
  )

  const rawSections = Array.isArray(doc.sections) ? doc.sections : []
  const sections: WorksProject['sections'] = rawSections
    .map((sec, sIdx) => {
      if (!sec || typeof sec !== 'object') return null
      const s = sec as Record<string, unknown>
      const label = typeof s.label === 'string' ? s.label.trim() : ''
      if (!label) return null

      const layout: 'split' | 'full' | 'trio' =
        s.layout === 'full' || s.layout === 'trio' ? s.layout : 'split'

      const paragraphs = (Array.isArray(s.paragraphs) ? s.paragraphs : [])
        .map((p) =>
          p && typeof p === 'object' && typeof (p as { text?: unknown }).text === 'string'
            ? (p as { text: string }).text.trim()
            : '',
        )
        .filter(Boolean)

      const images = (Array.isArray(s.images) ? s.images : [])
        .map((imgItem, iIdx) => {
          if (!imgItem || typeof imgItem !== 'object') return null
          const imRow = imgItem as Record<string, unknown>
          const resolved = resolveImage(
            imRow.image,
            imRow.srcFallback as string | undefined,
            imRow.alt as string | undefined,
            `/images/img${((sIdx + iIdx) % POOL) + 1}.jpg`,
            `${title}: ${label} ${iIdx + 1}`,
          )
          const ratio =
            typeof imRow.ratio === 'string' && imRow.ratio.trim()
              ? imRow.ratio.trim()
              : undefined
          return ratio ? { ...resolved, ratio } : resolved
        })
        .filter((imItem): imItem is WorksImage => Boolean(imItem))

      return {
        id:
          typeof s.sectionKey === 'string' && s.sectionKey.trim()
            ? s.sectionKey.trim()
            : typeof s.id === 'string' && s.id
              ? s.id
              : `section-${sIdx + 1}`,
        label,
        layout,
        paragraphs:
          paragraphs.length > 0 ? paragraphs : fallback.sections[0]?.paragraphs ?? [],
        images: images.length > 0 ? images : fallback.sections[0]?.images ?? [],
      }
    })
    .filter((s): s is WorksProject['sections'][number] => Boolean(s))

  const hrefOverride =
    typeof doc.hrefOverride === 'string' && doc.hrefOverride.trim()
      ? doc.hrefOverride.trim()
      : `/works/${slug}`

  return {
    id: typeof doc.id === 'string' || typeof doc.id === 'number' ? String(doc.id) : slug,
    slug,
    title,
    tagline,
    href: hrefOverride,
    cover,
    hero,
    banner,
    gallery: gallery.length > 0 ? gallery : fallback.gallery,
    overview: {
      heading:
        typeof doc.overviewHeading === 'string' && doc.overviewHeading.trim()
          ? doc.overviewHeading.trim()
          : fallback.overview.heading,
      paragraphs:
        overviewParagraphs.length > 0
          ? overviewParagraphs
          : fallback.overview.paragraphs,
    },
    scope: {
      thumb: scopeThumb,
      items: scopeItems.length > 0 ? scopeItems : fallback.scope.items,
    },
    sections: sections.length > 0 ? sections : fallback.sections,
  }
}

export async function getWorksData(): Promise<WorksData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'works',
      limit: 100,
      sort: 'createdAt',
      depth: 1,
    })

    const mapped = res.docs
      .map((doc, idx) =>
        mapDocToProject(doc as unknown as Record<string, unknown>, idx),
      )
      .filter((p): p is WorksProject => Boolean(p))

    return {
      projects: mapped.length > 0 ? mapped : FALLBACK_WORKS_DATA.projects,
    }
  } catch {
    return FALLBACK_WORKS_DATA
  }
}

export async function getWorksProject(slug: string) {
  const { projects } = await getWorksData()
  const index = projects.findIndex((p) => p.slug === slug)
  if (index === -1) return null
  return {
    project: projects[index],
    next: projects[(index + 1) % projects.length],
  }
}