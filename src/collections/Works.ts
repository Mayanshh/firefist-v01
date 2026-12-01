import type { CollectionConfig } from 'payload'

export const Works: CollectionConfig = {
  slug: 'works',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'tagline'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'tagline',
      type: 'text',
      required: true,
    },
    {
      name: 'hrefOverride',
      type: 'text',
      admin: {
        description: 'Optional custom link; defaults to /works/<slug>',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Media & Gallery',
          fields: [
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'coverSrcFallback',
              type: 'text',
            },
            {
              name: 'coverAlt',
              type: 'text',
            },
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'heroSrcFallback',
              type: 'text',
            },
            {
              name: 'heroAlt',
              type: 'text',
            },
            {
              name: 'bannerImage',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'bannerSrcFallback',
              type: 'text',
            },
            {
              name: 'bannerAlt',
              type: 'text',
            },
            {
              name: 'gallery',
              type: 'array',
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                },
                {
                  name: 'srcFallback',
                  type: 'text',
                },
                {
                  name: 'alt',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'ratio',
                  type: 'text',
                  defaultValue: '1.2 / 1',
                },
              ],
            },
          ],
        },
        {
          label: 'Overview & Scope',
          fields: [
            {
              name: 'overviewHeading',
              type: 'text',
            },
            {
              name: 'overviewParagraphs',
              type: 'array',
              fields: [
                {
                  name: 'text',
                  type: 'textarea',
                  required: true,
                },
              ],
            },
            {
              name: 'scopeThumb',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'scopeThumbFallback',
              type: 'text',
            },
            {
              name: 'scopeThumbAlt',
              type: 'text',
            },
            {
              name: 'scopeItems',
              type: 'array',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: 'Case Sections',
          fields: [
            {
              name: 'sections',
              type: 'array',
              fields: [
                {
                  name: 'sectionKey',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'layout',
                  type: 'select',
                  required: true,
                  defaultValue: 'split',
                  options: [
                    { label: 'Split (2 images)', value: 'split' },
                    { label: 'Full (1 image)', value: 'full' },
                    { label: 'Trio (3 images)', value: 'trio' },
                  ],
                },
                {
                  name: 'paragraphs',
                  type: 'array',
                  fields: [
                    {
                      name: 'text',
                      type: 'textarea',
                      required: true,
                    },
                  ],
                },
                {
                  name: 'images',
                  type: 'array',
                  fields: [
                    {
                      name: 'image',
                      type: 'upload',
                      relationTo: 'media',
                    },
                    {
                      name: 'srcFallback',
                      type: 'text',
                    },
                    {
                      name: 'alt',
                      type: 'text',
                      required: true,
                    },
                    {
                      name: 'ratio',
                      type: 'text',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}