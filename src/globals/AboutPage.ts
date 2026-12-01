import type { Field, GlobalConfig } from 'payload'

const textRunsField = (name: string, label: string): Field => ({
  name,
  label,
  type: 'array',
  required: true,
  minRows: 1,
  fields: [
    {
      name: 't',
      label: 'Text Segment',
      type: 'textarea',
      required: true,
    },
    {
      name: 'muted',
      label: 'Muted Styling',
      type: 'checkbox',
      defaultValue: false,
    },
  ],
})

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero Scenes',
          fields: [
            {
              name: 'scenes',
              type: 'array',
              required: true,
              minRows: 1,
              fields: [
                {
                  name: 'word',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'cards',
                  type: 'array',
                  required: true,
                  minRows: 1,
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
                      type: 'row',
                      fields: [
                        {
                          name: 'x',
                          type: 'number',
                          required: true,
                        },
                        {
                          name: 'y',
                          type: 'number',
                          required: true,
                        },
                        {
                          name: 'w',
                          type: 'number',
                          required: true,
                        },
                        {
                          name: 'ar',
                          type: 'number',
                          required: true,
                        },
                      ],
                    },
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'front',
                          type: 'checkbox',
                          defaultValue: false,
                        },
                        {
                          name: 'mobile',
                          type: 'checkbox',
                          defaultValue: false,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Statement',
          fields: [
            textRunsField('statement', 'Statement Segments'),
            {
              name: 'statementVideo',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'statementVideoFallback',
              type: 'text',
              defaultValue: '/videos/vid.mp4',
            },
          ],
        },
        {
          label: 'Industries & Brands',
          fields: [
            textRunsField('industriesIntro', 'Industries Intro'),
            {
              name: 'industries',
              type: 'array',
              required: true,
              minRows: 1,
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                },
                {
                  name: 'srcFallback',
                  type: 'text',
                },
              ],
            },
            {
              name: 'brands',
              type: 'array',
              required: true,
              minRows: 1,
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: 'Services',
          fields: [
            {
              name: 'services',
              type: 'array',
              required: true,
              minRows: 1,
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'video',
                  type: 'upload',
                  relationTo: 'media',
                },
                {
                  name: 'videoFallback',
                  type: 'text',
                },
                {
                  name: 'items',
                  type: 'array',
                  required: true,
                  minRows: 1,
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
          ],
        },
        {
          label: 'Team',
          fields: [
            textRunsField('teamIntro', 'Team Intro'),
            {
              name: 'team',
              type: 'array',
              required: true,
              minRows: 1,
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'role',
                  type: 'text',
                  required: true,
                },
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
                  name: 'href',
                  type: 'text',
                  defaultValue: '#',
                },
              ],
            },
          ],
        },
        {
          label: 'Roster',
          fields: [
            {
              name: 'rosterTitle',
              type: 'array',
              required: true,
              minRows: 1,
              fields: [
                {
                  name: 'line',
                  type: 'text',
                  required: true,
                },
              ],
            },
            {
              name: 'rosterBg',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'rosterBgFallback',
              type: 'text',
              defaultValue: '/images/hero-img.jpg',
            },
            {
              name: 'roster',
              type: 'array',
              required: true,
              minRows: 1,
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                },
                {
                  name: 'srcFallback',
                  type: 'text',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}