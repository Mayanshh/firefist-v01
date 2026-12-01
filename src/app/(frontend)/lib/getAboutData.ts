// src/app/(frontend)/lib/getAboutData.ts
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { AboutData } from '@/types/about'

const FALLBACK_ABOUT_DATA: AboutData = {
  heading: 'About',
  brandNames: [
    'FireFist',
    'Vanguard Labs',
    'Kinetix Studio',
    'Aether Systems',
    'Monolith',
  ],
  cycleIntervalMs: 2800,
  statements: [
    {
      id: 'positioning',
      text: 'We partner with founding teams for big moments — Series A launches, rebrands, market repositioning, when clarity and speed determine everything.',
    },
    {
      id: 'track-record',
      text: 'Since 2013, we’ve garnered over 80 awards, building and launching brands from the ground up.',
    },
  ],
}

export async function getAboutData(): Promise<AboutData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findGlobal({
      slug: 'about',
      depth: 0,
    })

    const brandNames =
      doc.brandNames
        ?.map((item) => item.name?.trim())
        .filter((name): name is string => Boolean(name)) ?? []

    const statements =
      doc.statements
        ?.map((item, index) => {
          const text = item.text?.trim()
          if (!text) return null
          return {
            id: item.statementId?.trim() || item.id || `statement-${index + 1}`,
            text,
          }
        })
        .filter((s): s is AboutData['statements'][number] => Boolean(s)) ?? []

    return {
      heading: doc.heading?.trim() || FALLBACK_ABOUT_DATA.heading,
      brandNames:
        brandNames.length > 0 ? brandNames : FALLBACK_ABOUT_DATA.brandNames,
      cycleIntervalMs:
        typeof doc.cycleIntervalMs === 'number' && doc.cycleIntervalMs > 0
          ? doc.cycleIntervalMs
          : FALLBACK_ABOUT_DATA.cycleIntervalMs,
      statements:
        statements.length > 0 ? statements : FALLBACK_ABOUT_DATA.statements,
    }
  } catch {
    return FALLBACK_ABOUT_DATA
  }
}