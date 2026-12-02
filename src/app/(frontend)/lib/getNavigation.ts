import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { NavigationData } from '@/types/navigation'

const FALLBACK_NAVIGATION_DATA: NavigationData = {
  brand: {
    name: 'FIREFIST',
    href: '/',
  },
  links: [
    { id: '1', label: 'Home', href: '/' },
    { id: '2', label: 'Works', href: '/works' },
    { id: '3', label: 'About', href: '/about' },
    { id: '4', label: 'Services', href: '/services' },
  ],
  cta: {
    label: 'Start a project',
    href: '/#contact',
  },
}

export async function getNavigationData(): Promise<NavigationData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findGlobal({
      slug: 'navigation',
      depth: 0,
    })

    const mappedLinks: NavigationData['links'] =
      doc.links
        ?.map((link, idx) => {
          const label = link.label?.trim()
          const href = link.href?.trim()
          if (!label || !href) return null

          return {
            id: link.linkKey?.trim() || link.id || String(idx + 1),
            label,
            href,
          }
        })
        .filter((item): item is NavigationData['links'][number] => Boolean(item)) ?? []

    return {
      brand: {
        name: doc.brand?.name?.trim() || FALLBACK_NAVIGATION_DATA.brand.name,
        href: doc.brand?.href?.trim() || FALLBACK_NAVIGATION_DATA.brand.href,
      },
      links:
        mappedLinks.length > 0 ? mappedLinks : FALLBACK_NAVIGATION_DATA.links,
      cta: {
        label: doc.cta?.label?.trim() || FALLBACK_NAVIGATION_DATA.cta.label,
        href: doc.cta?.href?.trim() || FALLBACK_NAVIGATION_DATA.cta.href,
      },
    }
  } catch {
    return FALLBACK_NAVIGATION_DATA
  }
}