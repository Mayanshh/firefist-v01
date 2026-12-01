// src/app/(frontend)/lib/getFooterData.ts
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { FooterData } from '@/types/footer'

const FALLBACK_FOOTER_DATA: FooterData = {
  locationsHeading: 'Locations',
  locations: [
    {
      id: 'san-diego',
      city: 'San Diego',
      addressLine1: '4375 30th St',
      addressLine2: 'San Diego, CA 92104, USA',
      timeZone: 'America/Los_Angeles',
    },
    {
      id: 'mumbai',
      city: 'Mumbai',
      addressLine1: '4375 30th St',
      addressLine2: 'Maharashtra, NSK 422400, India',
      timeZone: 'Asia/kolkatta',
    },
  ],
  taglinePrimary: 'Shaping the next generation',
  taglineSecondary: 'of brands that matter',
  navLinks: [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'work', label: 'Work', href: '#work' },
    { id: 'about', label: 'About', href: '#about' },
    { id: 'contact', label: 'Contact', href: '#contact' },
  ],
  socialLinks: [
    {
      id: 'awwwards',
      label: 'Awwwards',
      href: 'https://www.awwwards.com',
      external: true,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com',
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com',
      external: true,
    },
    {
      id: 'behance',
      label: 'Behance',
      href: 'https://www.behance.net',
      external: true,
    },
  ],
  contactLabel: "Let's talk :",
  contactEmail: 'hello@firefist.com',
  legalLinks: [
    { id: 'terms', label: 'Terms & Conditions', href: '/terms' },
    { id: 'privacy', label: 'Privacy Policy', href: '/privacy' },
  ],
}

export async function getFooterData(): Promise<FooterData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findGlobal({
      slug: 'footer',
      depth: 0,
    })

    const locations: FooterData['locations'] =
      doc.locations
        ?.map((loc, idx) => {
          const city = loc.city?.trim()
          const addressLine1 = loc.addressLine1?.trim()
          const addressLine2 = loc.addressLine2?.trim()
          const timeZone = loc.timeZone?.trim()
          if (!city || !addressLine1 || !addressLine2 || !timeZone) return null

          return {
            id: loc.locationKey?.trim() || loc.id || `location-${idx + 1}`,
            city,
            addressLine1,
            addressLine2,
            timeZone,
          }
        })
        .filter(
          (item): item is FooterData['locations'][number] => Boolean(item),
        ) ?? []

    const navLinks: FooterData['navLinks'] =
      doc.navLinks
        ?.map((link, idx) => {
          const label = link.label?.trim()
          const href = link.href?.trim()
          if (!label || !href) return null

          return {
            id: link.linkKey?.trim() || link.id || `nav-${idx + 1}`,
            label,
            href,
          }
        })
        .filter(
          (item): item is FooterData['navLinks'][number] => Boolean(item),
        ) ?? []

    const socialLinks: FooterData['socialLinks'] =
      doc.socialLinks
        ?.map((link, idx) => {
          const label = link.label?.trim()
          const href = link.href?.trim()
          if (!label || !href) return null

          return {
            id: link.linkKey?.trim() || link.id || `social-${idx + 1}`,
            label,
            href,
            external: typeof link.external === 'boolean' ? link.external : true,
          }
        })
        .filter(
          (item): item is FooterData['socialLinks'][number] => Boolean(item),
        ) ?? []

    const legalLinks: FooterData['legalLinks'] =
      doc.legalLinks
        ?.map((link, idx) => {
          const label = link.label?.trim()
          const href = link.href?.trim()
          if (!label || !href) return null

          return {
            id: link.linkKey?.trim() || link.id || `legal-${idx + 1}`,
            label,
            href,
          }
        })
        .filter(
          (item): item is FooterData['legalLinks'][number] => Boolean(item),
        ) ?? []

    return {
      locationsHeading:
        doc.locationsHeading?.trim() || FALLBACK_FOOTER_DATA.locationsHeading,
      locations:
        locations.length > 0 ? locations : FALLBACK_FOOTER_DATA.locations,
      taglinePrimary:
        doc.taglinePrimary?.trim() || FALLBACK_FOOTER_DATA.taglinePrimary,
      taglineSecondary:
        doc.taglineSecondary?.trim() || FALLBACK_FOOTER_DATA.taglineSecondary,
      navLinks: navLinks.length > 0 ? navLinks : FALLBACK_FOOTER_DATA.navLinks,
      socialLinks:
        socialLinks.length > 0 ? socialLinks : FALLBACK_FOOTER_DATA.socialLinks,
      contactLabel:
        doc.contactLabel?.trim() || FALLBACK_FOOTER_DATA.contactLabel,
      contactEmail:
        doc.contactEmail?.trim() || FALLBACK_FOOTER_DATA.contactEmail,
      legalLinks:
        legalLinks.length > 0 ? legalLinks : FALLBACK_FOOTER_DATA.legalLinks,
    }
  } catch {
    return FALLBACK_FOOTER_DATA
  }
}