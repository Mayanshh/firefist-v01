import type { GlobalConfig } from 'payload'

export const Navigation: GlobalConfig = {
  slug: 'navigation',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'brand',
      type: 'group',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          defaultValue: 'FIREFIST',
        },
        {
          name: 'href',
          type: 'text',
          required: true,
          defaultValue: '/',
        },
      ],
    },
    {
      name: 'links',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'linkKey',
          type: 'text',
        },
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'href',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          defaultValue: 'Start a project',
        },
        {
          name: 'href',
          type: 'text',
          required: true,
          defaultValue: '/#contact',
        },
      ],
    },
  ],
}