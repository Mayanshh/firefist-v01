// src/app/(frontend)/lib/getAboutPageData.ts
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { AboutPageData } from '@/types/about-page'

const img = (n: number) => `/images/img${((n - 1) % 6) + 1}.jpg`

const FALLBACK_ABOUT_PAGE_DATA: AboutPageData = {
  scenes: [
    {
      word: 'Clarity',
      cards: [
        { src: img(1), x: 19.5, y: -6, w: 8.3, ar: 1.4, mobile: true },
        { src: img(2), x: 35, y: 3, w: 15, ar: 0.72 },
        { src: img(3), x: 61.3, y: -3, w: 10, ar: 1 },
        { src: img(4), x: -1, y: 57.5, w: 13, ar: 1.4, front: true, mobile: true },
        { src: img(5), x: 26.4, y: 64, w: 9.4, ar: 0.74 },
        { src: img(6), x: 65, y: 37, w: 16.5, ar: 0.88, mobile: true },
        { src: img(1), x: 89.5, y: 44.6, w: 15.6, ar: 1.1, front: true },
        { src: img(2), x: 58.9, y: 84, w: 8.9, ar: 1.3, mobile: true },
      ],
    },
    {
      word: 'Conviction',
      cards: [
        { src: img(3), x: 0.3, y: 9.3, w: 11, ar: 1.27, mobile: true },
        { src: img(4), x: 23.4, y: -12, w: 16.7, ar: 1.2, front: true, mobile: true },
        { src: img(5), x: 65, y: 19.3, w: 12.1, ar: 0.74 },
        { src: img(6), x: 87.6, y: 8.4, w: 13, ar: 1.4, front: true, mobile: true },
        { src: img(1), x: 24.5, y: 42.3, w: 10.9, ar: 0.73 },
        { src: img(2), x: -0.5, y: 58.5, w: 18.4, ar: 0.69, front: true },
        { src: img(3), x: 63.7, y: 63, w: 15.6, ar: 1.1, mobile: true },
        { src: img(4), x: 83, y: 59, w: 9.4, ar: 1.17 },
      ],
    },
    {
      word: 'Follow-through',
      cards: [
        { src: img(5), x: 6.9, y: 0, w: 11.4, ar: 1 },
        { src: img(6), x: 32.7, y: 1, w: 14.1, ar: 1.17, mobile: true },
        { src: img(1), x: 61.4, y: 4.8, w: 10.7, ar: 1.17, mobile: true },
        { src: img(2), x: 76.6, y: 10.3, w: 22.1, ar: 1, front: true },
        { src: img(3), x: 4.2, y: 45, w: 22.7, ar: 1.03, mobile: true },
        { src: img(4), x: 34.8, y: 60.7, w: 10.8, ar: 1.25, mobile: true },
        { src: img(5), x: 51, y: 62.8, w: 16.6, ar: 1.3 },
        { src: img(6), x: 90.2, y: 77.8, w: 9.3, ar: 1.2, front: true },
      ],
    },
  ],
  statement: [
    { t: 'FireFist was built on the belief that the ideas capable of changing ' },
    {
      t: 'the world deserve the creativity and conviction, to bring them to life.',
      muted: true,
    },
  ],
  statementVideo: '/videos/vid.mp4',
  industriesIntro: [
    {
      t: 'We partner with ambitious people building consequential things, translating that ambition into brands that help move the world forward.',
    },
  ],
  industries: [
    { label: 'Consumer Technology', src: img(1) },
    { label: 'Energy', src: img(2) },
    { label: 'AI & Deep Tech', src: img(3) },
    { label: 'Mobility', src: img(4) },
    { label: 'Health & Biotech', src: img(5) },
    { label: 'eCommerce', src: img(6) },
    { label: 'Private Equity', src: img(1) },
  ],
  brands: [
    'HYPERFRAME',
    'A*',
    'OPERATORS FUND',
    'MOXION',
    'ŌURA',
    'pebble',
    'Rappi',
    'RIVIAN',
  ],
  services: [
    {
      title: 'Brand Strategy',
      video: '/videos/vid2.mp4',
      items: [
        'Brand Strategy & Positioning',
        'Brand Messaging',
        'Brand Architecture',
        'Creative Strategy',
        'Audience & Market Insights',
        'Brand Guidelines',
        'Naming & Verbal Identity',
      ],
    },
    {
      title: 'Brand Design',
      video: '/videos/vid3.mp4',
      items: [
        'Brand Identity Design',
        'Art Direction',
        'Typography & Color Systems',
        'Logo Design',
        'Visual Systems',
        'Campaign Identity',
      ],
    },
    {
      title: 'Digital',
      video: '/videos/vid4.mp4',
      items: [
        'Websites & Web Apps',
        'Interaction Design',
        'Motion Design',
        'Creative Development',
        'Content Systems',
        'Launch Support',
      ],
    },
  ],
  teamIntro: [
    {
      t: "Since 2018, we've curated a global roster of creatives chosen for their craft, experience, and taste. ",
    },
    {
      t: 'All have collaborated with FireFist time and again across multiple companies, industries, and launches.',
      muted: true,
    },
  ],
  team: [
    { name: 'Chelsea Flaming', role: 'Founder & Creative Director', src: img(1), href: '#' },
    { name: 'Martin Briceno', role: 'Partner & Head of Design', src: img(2), href: '#' },
    { name: 'Anna Csirke', role: 'Head of Production', src: img(3), href: '#' },
    { name: 'Ángel Pérez Pedrosa', role: 'CTO', src: img(4), href: '#' },
  ],
  rosterTitle: ['Global Talent.', 'Proven Chemistry.'],
  rosterBg: '/images/hero-img.jpg',
  roster: [
    'Creative Directors',
    'Copywriters',
    'Brand Strategists',
    'UX Designers',
    '3D & Motion Designers',
    'Photographers & Filmmakers',
    'Creative Developers',
  ].map((label, i) => ({ label, src: img(i + 1) })),
}

type TextRun = AboutPageData['statement'][number]

function mapTextRuns(
  runs: Array<{ t?: string | null; muted?: boolean | null }> | null | undefined,
): TextRun[] {
  if (!runs) return []
  return runs
    .map((run) => {
      if (!run.t || run.t.length === 0) return null
      return run.muted ? { t: run.t, muted: true } : { t: run.t }
    })
    .filter((item): item is TextRun => Boolean(item))
}

function resolveMediaUrl(
  upload: unknown,
  fallback?: string | null,
  defaultSrc = '/images/img1.jpg',
): string {
  if (upload && typeof upload === 'object' && 'url' in upload) {
    const url = (upload as { url?: string | null }).url
    if (url) return url
  }
  return fallback?.trim() || defaultSrc
}

export async function getAboutPageData(): Promise<AboutPageData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findGlobal({
      slug: 'about-page',
      depth: 1,
    })

    const scenes: AboutPageData['scenes'] =
      doc.scenes
        ?.map((scene, sIdx) => {
          const word = scene.word?.trim()
          if (!word) return null

          const cards =
            scene.cards
              ?.map((card, cIdx) => {
                if (
                  typeof card.x !== 'number' ||
                  typeof card.y !== 'number' ||
                  typeof card.w !== 'number' ||
                  typeof card.ar !== 'number'
                ) {
                  return null
                }

                return {
                  src: resolveMediaUrl(
                    card.image,
                    card.srcFallback,
                    img(sIdx * 8 + cIdx + 1),
                  ),
                  x: card.x,
                  y: card.y,
                  w: card.w,
                  ar: card.ar,
                  ...(card.front ? { front: true } : {}),
                  ...(card.mobile ? { mobile: true } : {}),
                }
              })
              .filter(
                (c): c is AboutPageData['scenes'][number]['cards'][number] =>
                  Boolean(c),
              ) ?? []

          if (cards.length === 0) return null
          return { word, cards }
        })
        .filter((s): s is AboutPageData['scenes'][number] => Boolean(s)) ?? []

    const statement = mapTextRuns(doc.statement)
    const industriesIntro = mapTextRuns(doc.industriesIntro)
    const teamIntro = mapTextRuns(doc.teamIntro)

    const industries: AboutPageData['industries'] =
      doc.industries
        ?.map((item, idx) => {
          const label = item.label?.trim()
          if (!label) return null
          return {
            label,
            src: resolveMediaUrl(item.image, item.srcFallback, img(idx + 1)),
          }
        })
        .filter(
          (i): i is AboutPageData['industries'][number] => Boolean(i),
        ) ?? []

    const brands =
      doc.brands
        ?.map((b) => b.name?.trim())
        .filter((name): name is string => Boolean(name)) ?? []

    const services: AboutPageData['services'] =
      doc.services
        ?.map((service) => {
          const title = service.title?.trim()
          if (!title) return null

          const items =
            service.items
              ?.map((i) => i.label?.trim())
              .filter((label): label is string => Boolean(label)) ?? []

          if (items.length === 0) return null

          return {
            title,
            video: resolveMediaUrl(
              service.video,
              service.videoFallback,
              '/videos/vid2.mp4',
            ),
            items,
          }
        })
        .filter((s): s is AboutPageData['services'][number] => Boolean(s)) ?? []

    const team: AboutPageData['team'] =
      doc.team
        ?.map((member, idx) => {
          const name = member.name?.trim()
          const role = member.role?.trim()
          if (!name || !role) return null

          return {
            name,
            role,
            src: resolveMediaUrl(member.image, member.srcFallback, img(idx + 1)),
            href: member.href?.trim() || '#',
          }
        })
        .filter((m): m is AboutPageData['team'][number] => Boolean(m)) ?? []

    const rosterTitle =
      doc.rosterTitle
        ?.map((line) => line.line?.trim())
        .filter((l): l is string => Boolean(l)) ?? []

    const roster: AboutPageData['roster'] =
      doc.roster
        ?.map((entry, idx) => {
          const label = entry.label?.trim()
          if (!label) return null
          return {
            label,
            src: resolveMediaUrl(entry.image, entry.srcFallback, img(idx + 1)),
          }
        })
        .filter((r): r is AboutPageData['roster'][number] => Boolean(r)) ?? []

    return {
      scenes: scenes.length > 0 ? scenes : FALLBACK_ABOUT_PAGE_DATA.scenes,
      statement:
        statement.length > 0 ? statement : FALLBACK_ABOUT_PAGE_DATA.statement,
      statementVideo: resolveMediaUrl(
        doc.statementVideo,
        doc.statementVideoFallback,
        FALLBACK_ABOUT_PAGE_DATA.statementVideo,
      ),
      industriesIntro:
        industriesIntro.length > 0
          ? industriesIntro
          : FALLBACK_ABOUT_PAGE_DATA.industriesIntro,
      industries:
        industries.length > 0
          ? industries
          : FALLBACK_ABOUT_PAGE_DATA.industries,
      brands: brands.length > 0 ? brands : FALLBACK_ABOUT_PAGE_DATA.brands,
      services:
        services.length > 0 ? services : FALLBACK_ABOUT_PAGE_DATA.services,
      teamIntro:
        teamIntro.length > 0 ? teamIntro : FALLBACK_ABOUT_PAGE_DATA.teamIntro,
      team: team.length > 0 ? team : FALLBACK_ABOUT_PAGE_DATA.team,
      rosterTitle:
        rosterTitle.length > 0
          ? rosterTitle
          : FALLBACK_ABOUT_PAGE_DATA.rosterTitle,
      rosterBg: resolveMediaUrl(
        doc.rosterBg,
        doc.rosterBgFallback,
        FALLBACK_ABOUT_PAGE_DATA.rosterBg,
      ),
      roster: roster.length > 0 ? roster : FALLBACK_ABOUT_PAGE_DATA.roster,
    }
  } catch {
    return FALLBACK_ABOUT_PAGE_DATA
  }
}