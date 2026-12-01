// src/app/(frontend)/lib/getHeroData.ts
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { HeroData } from '@/types/hero'

const FALLBACK_HERO_DATA: HeroData = {
  headlineLines: ['Shaping Quiet', 'Digital Form'],
  media: {
    imageSrc: '/images/hero-img.jpg',
    imageAlt: 'Minimalist architectural landscape in soft natural light',
    videoSrc: '/videos/vid.mp4',
    videoLabel: 'PLAY SHOWREEL',
  },
}

export async function getHeroData(): Promise<HeroData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findGlobal({
      slug: 'hero',
      depth: 1,
    })

    const lines =
      doc.headlineLines
        ?.map((item) => item.line?.trim())
        .filter((line): line is string => Boolean(line)) ?? []

    const imageObj =
      doc.media?.image && typeof doc.media.image === 'object'
        ? doc.media.image
        : null

    const videoObj =
      doc.media?.video && typeof doc.media.video === 'object'
        ? doc.media.video
        : null

    return {
      headlineLines:
        lines.length > 0 ? lines : FALLBACK_HERO_DATA.headlineLines,
      media: {
        imageSrc: imageObj?.url || FALLBACK_HERO_DATA.media.imageSrc,
        imageAlt:
          doc.media?.imageAlt?.trim() ||
          imageObj?.alt ||
          FALLBACK_HERO_DATA.media.imageAlt,
        videoSrc: videoObj?.url || FALLBACK_HERO_DATA.media.videoSrc,
        videoLabel:
          doc.media?.videoLabel?.trim() || FALLBACK_HERO_DATA.media.videoLabel,
      },
    }
  } catch {
    return FALLBACK_HERO_DATA
  }
}