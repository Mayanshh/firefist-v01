import type { GlobalConfig } from 'payload'

export const Work: GlobalConfig = {
  slug: 'work',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      defaultValue: 'Selected Works',
    },
    {
      name: 'rows',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'rowKey',
          type: 'text',
        },
        {
          name: 'layout',
          type: 'select',
          required: true,
          defaultValue: 'split',
          options: [
            { label: 'Split (2 columns)', value: 'split' },
            { label: 'Full width', value: 'full' },
          ],
        },
        {
          name: 'projects',
          type: 'array',
          required: true,
          minRows: 1,
          fields: [
            {
              name: 'projectKey',
              type: 'text',
            },
            {
              name: 'brandName',
              type: 'text',
              required: true,
            },
            {
              name: 'video',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'videoSrcFallback',
              type: 'text',
            },
            {
              name: 'tags',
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
      name: 'moreWork',
      type: 'group',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          defaultValue: 'More Work',
        },
        {
          name: 'items',
          type: 'array',
          required: true,
          minRows: 1,
          fields: [
            {
              name: 'itemKey',
              type: 'text',
            },
            {
              name: 'title',
              type: 'text',
              required: true,
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'imageSrcFallback',
              type: 'text',
            },
            {
              name: 'href',
              type: 'text',
              required: true,
              defaultValue: '#work',
            },
          ],
        },
      ],
    },
  ],
}