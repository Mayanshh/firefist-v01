// src/app/(frontend)/lib/getWorkData.ts
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import type { WorkData } from '@/types/work'

const FALLBACK_WORK_DATA: WorkData = {
  heading: 'Selected Works',
  rows: [
    {
      id: 'row-1',
      layout: 'split',
      projects: [
        {
          id: 'kinetix-audio',
          brandName: 'Kinetix Audio',
          videoSrc: '/videos/vid2.mp4',
          tags: ['Brand Identity', 'WebGL', 'Motion', 'Sound Design'],
        },
        {
          id: 'solis-roasters',
          brandName: 'Solis Roasters',
          videoSrc: '/videos/vid3.mp4',
          tags: ['Packaging', 'E-Commerce', 'Art Direction', 'Strategy'],
        },
      ],
    },
    {
      id: 'row-2',
      layout: 'full',
      projects: [
        {
          id: 'aether-mobility',
          brandName: 'Aether Mobility',
          videoSrc: '/videos/vid4.mp4',
          tags: ['Launch Film', 'Design System', '3D', 'Product UI'],
        },
      ],
    },
    {
      id: 'row-3',
      layout: 'split',
      projects: [
        {
          id: 'monolith-press',
          brandName: 'Monolith Press',
          videoSrc: '/videos/vid5.mp4',
          tags: ['Editorial', 'Typography', 'Web Platform', 'Identity'],
        },
        {
          id: 'verve-botanicals',
          brandName: 'Verve Botanicals',
          videoSrc: '/videos/vid2.mp4',
          tags: ['Rebrand', 'Campaign', 'Art Direction', 'Commerce'],
        },
      ],
    },
  ],
  moreWork: {
    label: 'More Work',
    items: [
      {
        id: 'snap-mobile',
        title: 'Snap',
        imageSrc: '/images/img1.jpg',
        href: '#work',
      },
      {
        id: 'vision-feed',
        title: 'Vision Feed',
        imageSrc: '/images/img2.jpg',
        href: '#work',
      },
      {
        id: 'desert-transit',
        title: 'Desert Transit',
        imageSrc: '/images/img3.jpg',
        href: '#work',
      },
      {
        id: 'monolith-rig',
        title: 'Monolith Rig',
        imageSrc: '/images/img4.jpg',
        href: '#work',
      },
      {
        id: 'atelier-lamp',
        title: 'Atelier Lamp',
        imageSrc: '/images/img5.jpg',
        href: '#work',
      },
      {
        id: 'folio-index',
        title: 'Folio Index',
        imageSrc: '/images/img6.jpg',
        href: '#work',
      },
    ],
  },
}

export async function getWorkData(): Promise<WorkData> {
  try {
    const payload = await getPayload({ config: configPromise })
    const doc = await payload.findGlobal({
      slug: 'work',
      depth: 1,
    })

    const mappedRows: WorkData['rows'] =
      doc.rows
        ?.map((row, rowIdx) => {
          const layout: 'split' | 'full' =
            row.layout === 'full' ? 'full' : 'split'

          const projects =
            row.projects
              ?.map((proj, projIdx) => {
                const brandName = proj.brandName?.trim()
                if (!brandName) return null

                const videoObj =
                  proj.video && typeof proj.video === 'object'
                    ? proj.video
                    : null

                const tags =
                  proj.tags
                    ?.map((t) => t.label?.trim())
                    .filter((label): label is string => Boolean(label)) ?? []

                return {
                  id:
                    proj.projectKey?.trim() ||
                    proj.id ||
                    `project-${rowIdx + 1}-${projIdx + 1}`,
                  brandName,
                  videoSrc:
                    videoObj?.url ||
                    proj.videoSrcFallback?.trim() ||
                    '/videos/vid2.mp4',
                  tags,
                }
              })
              .filter(
                (p): p is WorkData['rows'][number]['projects'][number] =>
                  Boolean(p),
              ) ?? []

          if (projects.length === 0) return null

          return {
            id: row.rowKey?.trim() || row.id || `row-${rowIdx + 1}`,
            layout,
            projects,
          }
        })
        .filter((r): r is WorkData['rows'][number] => Boolean(r)) ?? []

    const mappedMoreItems: WorkData['moreWork']['items'] =
      doc.moreWork?.items
        ?.map((item, itemIdx) => {
          const title = item.title?.trim()
          if (!title) return null

          const imageObj =
            item.image && typeof item.image === 'object' ? item.image : null

          return {
            id:
              item.itemKey?.trim() ||
              item.id ||
              `more-work-${itemIdx + 1}`,
            title,
            imageSrc:
              imageObj?.url ||
              item.imageSrcFallback?.trim() ||
              '/images/img1.jpg',
            href: item.href?.trim() || '#work',
          }
        })
        .filter(
          (item): item is WorkData['moreWork']['items'][number] =>
            Boolean(item),
        ) ?? []

    return {
      heading: doc.heading?.trim() || FALLBACK_WORK_DATA.heading,
      rows: mappedRows.length > 0 ? mappedRows : FALLBACK_WORK_DATA.rows,
      moreWork: {
        label: doc.moreWork?.label?.trim() || FALLBACK_WORK_DATA.moreWork.label,
        items:
          mappedMoreItems.length > 0
            ? mappedMoreItems
            : FALLBACK_WORK_DATA.moreWork.items,
      },
    }
  } catch {
    return FALLBACK_WORK_DATA
  }
}