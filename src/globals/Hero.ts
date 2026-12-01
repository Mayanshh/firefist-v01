import type { GlobalConfig } from 'payload'

export const Hero: GlobalConfig = {
  slug: 'hero',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'headlineLines',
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
      name: 'media',
      type: 'group',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'imageAlt',
          type: 'text',
        },
        {
          name: 'video',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'videoLabel',
          type: 'text',
          defaultValue: 'PLAY SHOWREEL',
        },
      ],
    },
  ],
}