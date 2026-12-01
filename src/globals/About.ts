import type { GlobalConfig } from 'payload'

export const About: GlobalConfig = {
  slug: 'about',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'About',
    },
    {
      name: 'brandNames',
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
    {
      name: 'cycleIntervalMs',
      type: 'number',
      required: true,
      defaultValue: 2800,
      min: 500,
    },
    {
      name: 'statements',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'statementId',
          type: 'text',
          required: true,
        },
        {
          name: 'text',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
}