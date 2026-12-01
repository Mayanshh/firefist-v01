// src/app/(frontend)/lib/getTestimonialsData.ts
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { TestimonialsData } from '@/types/testimonials'

const FALLBACK_TESTIMONIALS_DATA: TestimonialsData = {
  label: 'Testimonials',
  slides: [
    {
      id: 'rivian',
      brand: 'Rivian',
      quote:
        '“Oui Will’s hallmark: Authentic storytelling, inspired creativity and guaranteed ROI.”',
      author: {
        name: 'Jiten Behl',
        role: 'Chief Strategy Officer – Rivian Automotive',
        avatarSrc: '/images/img5.jpg',
      },
      media: {
        type: 'video',
        src: '/videos/vid2.mp4',
        poster: '/images/img4.jpg',
      },
    },
    {
      id: 'lucid',
      brand: 'Lucid',
      quote:
        '“Oui Will possesses a rare talent: translating complex technical concepts into stories that audiences not only easily understand, but deeply connect with on an emotional level.”',
      author: {
        name: 'Nathan Barbour',
        role: 'Global Head of Brand – Lucid Motors',
        avatarSrc: '/images/img3.jpg',
      },
      media: {
        type: 'video',
        src: '/videos/vid3.mp4',
        poster: '/images/img1.jpg',
      },
    },
    {
      id: 'pebble',
      brand: 'Pebble',
      quote:
        '“They understood our product before we finished explaining it, and turned that clarity into a launch our whole team is proud of.”',
      author: {
        name: 'Alex Morgan',
        role: 'Head of Marketing – Pebble',
        avatarSrc: '/images/img4.jpg',
      },
      media: {
        type: 'video',
        src: '/videos/vid3.mp4',
        poster: '/images/img6.jpg',
      },
    },
    {
      id: 'oura-ring',
      brand: 'Oura Ring',
      quote:
        '“Typically when you launch a new brand and digital experience, you see all your conversion numbers dip. For OURA it was the exact opposite — we saw all of the numbers increase.”',
      author: {
        name: 'Abdul Ovaice',
        role: 'Executive Creative Director at Oura Ring | Current: Apple',
        avatarSrc: '/images/img2.jpg',
      },
      media: {
        type: 'video',
        src: '/videos/vid4.mp4',
        poster: '/images/img1.jpg',
      },
    },
  ],
}

export async function getTestimonialsData(): Promise<TestimonialsData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findGlobal({
      slug: 'testimonials',
      depth: 1,
    })

    const mappedSlides: TestimonialsData['slides'] =
      doc.slides
        ?.map((slide, idx) => {
          const brand = slide.brand?.trim()
          const quote = slide.quote?.trim()
          const authorName = slide.author?.name?.trim()
          const authorRole = slide.author?.role?.trim()

          if (!brand || !quote || !authorName || !authorRole) return null

          const avatarObj =
            slide.author?.avatar && typeof slide.author.avatar === 'object'
              ? slide.author.avatar
              : null

          const fileObj =
            slide.media?.file && typeof slide.media.file === 'object'
              ? slide.media.file
              : null

          const posterObj =
            slide.media?.poster && typeof slide.media.poster === 'object'
              ? slide.media.poster
              : null

          const mediaType: 'video' | 'image' =
            slide.media?.type === 'image' ? 'image' : 'video'

          const poster =
            posterObj?.url || slide.media?.posterFallback?.trim() || undefined

          return {
            id: slide.slideKey?.trim() || slide.id || `testimonial-${idx + 1}`,
            brand,
            quote,
            author: {
              name: authorName,
              role: authorRole,
              avatarSrc:
                avatarObj?.url ||
                slide.author?.avatarSrcFallback?.trim() ||
                '/images/img5.jpg',
            },
            media: {
              type: mediaType,
              src:
                fileObj?.url ||
                slide.media?.srcFallback?.trim() ||
                '/videos/vid2.mp4',
              ...(poster ? { poster } : {}),
            },
          }
        })
        .filter(
          (s): s is TestimonialsData['slides'][number] => Boolean(s),
        ) ?? []

    return {
      label: doc.label?.trim() || FALLBACK_TESTIMONIALS_DATA.label,
      slides:
        mappedSlides.length > 0
          ? mappedSlides
          : FALLBACK_TESTIMONIALS_DATA.slides,
    }
  } catch {
    return FALLBACK_TESTIMONIALS_DATA
  }
}