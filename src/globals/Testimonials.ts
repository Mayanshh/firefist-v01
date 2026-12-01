import type { GlobalConfig } from 'payload'

export const Testimonials: GlobalConfig = {
  slug: 'testimonials',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'label',
      type: 'text',
      required: true,
      defaultValue: 'Testimonials',
    },
    {
      name: 'slides',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          name: 'slideKey',
          type: 'text',
        },
        {
          name: 'brand',
          type: 'text',
          required: true,
        },
        {
          name: 'quote',
          type: 'textarea',
          required: true,
        },
        {
          name: 'author',
          type: 'group',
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
              name: 'avatar',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'avatarSrcFallback',
              type: 'text',
            },
          ],
        },
        {
          name: 'media',
          type: 'group',
          fields: [
            {
              name: 'type',
              type: 'select',
              required: true,
              defaultValue: 'video',
              options: [
                { label: 'Video', value: 'video' },
                { label: 'Image', value: 'image' },
              ],
            },
            {
              name: 'file',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'srcFallback',
              type: 'text',
            },
            {
              name: 'poster',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'posterFallback',
              type: 'text',
            },
          ],
        },
      ],
    },
  ],
}