import type { GlobalConfig } from 'payload'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'locationsHeading',
      type: 'text',
      required: true,
      defaultValue: 'Locations',
    },
    {
      name: 'locations',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'locationKey',
          type: 'text',
        },
        {
          name: 'city',
          type: 'text',
          required: true,
        },
        {
          name: 'addressLine1',
          type: 'text',
          required: true,
        },
        {
          name: 'addressLine2',
          type: 'text',
          required: true,
        },
        {
          name: 'timeZone',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'taglinePrimary',
      type: 'text',
      required: true,
      defaultValue: 'Shaping the next generation',
    },
    {
      name: 'taglineSecondary',
      type: 'text',
      required: true,
      defaultValue: 'of brands that matter',
    },
    {
      name: 'navLinks',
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
      name: 'socialLinks',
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
        {
          name: 'external',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
    {
      name: 'contactLabel',
      type: 'text',
      required: true,
      defaultValue: "Let's talk :",
    },
    {
      name: 'contactEmail',
      type: 'email',
      required: true,
      defaultValue: 'hello@firefist.com',
    },
    {
      name: 'legalLinks',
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
  ],
}