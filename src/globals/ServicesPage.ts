import type { Field, GlobalAfterChangeHook, GlobalConfig } from 'payload'
import { revalidatePath } from 'next/cache'
import { SERVICES_FALLBACK as D } from '../app/(frontend)/lib/servicesFallback'

// Make the public page pick up edits immediately
const revalidateServices: GlobalAfterChangeHook = ({ doc }) => {
  revalidatePath('/services')
  return doc
}

const rows = (items: string[], key: string) => items.map((v) => ({ [key]: v }))

const linesField = (name: string, def: string[]): Field => ({
  name,
  label: 'Headline lines',
  type: 'array',
  labels: { singular: 'Line', plural: 'Lines' },
  minRows: 1,
  defaultValue: rows(def, 'text'),
  admin: {
    description:
      'One row per display line. Splitting the headline here stops the huge type from wrapping unpredictably.',
  },
  fields: [{ name: 'text', label: 'Text', type: 'text', required: true }],
})

export const ServicesPage: GlobalConfig = {
  slug: 'services-page',
  label: 'Services Page',
  access: { read: () => true },
  hooks: { afterChange: [revalidateServices] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          name: 'hero',
          label: 'Hero',
          fields: [
            {
              name: 'label',
              type: 'text',
              defaultValue: D.hero.label,
              admin: { description: 'Small label top-left, shown as (Services).' },
            },
            linesField('lines', D.hero.lines),
            {
              name: 'intro',
              type: 'textarea',
              defaultValue: D.hero.intro,
            },
          ],
        },
        {
          label: 'Services',
          fields: [
            {
              name: 'services',
              type: 'array',
              labels: { singular: 'Service', plural: 'Services' },
              minRows: 1,
              defaultValue: D.services.map((s) => ({
                title: s.title,
                slug: s.slug,
                titleLines: rows(s.titleLines, 'text'),
                description: s.description,
                deliverables: rows(s.deliverables, 'label'),
                tone: s.tone,
                shape: s.shape,
              })),
              admin: {
                description:
                  'Each service becomes one full-screen panel. Order here = order on the page.',
              },
              fields: [
                { name: 'title', type: 'text', required: true },
                {
                  name: 'slug',
                  type: 'text',
                  admin: {
                    description:
                      'Anchor id (/services#your-slug). Leave empty to generate it from the title.',
                  },
                },
                {
                  name: 'titleLines',
                  label: 'Title lines',
                  type: 'array',
                  labels: { singular: 'Line', plural: 'Lines' },
                  admin: {
                    description:
                      'Optional. How the big title breaks across lines. Empty = split automatically.',
                  },
                  fields: [{ name: 'text', type: 'text', required: true }],
                },
                { name: 'description', type: 'textarea', required: true },
                {
                  name: 'deliverables',
                  type: 'array',
                  labels: { singular: 'Deliverable', plural: 'Deliverables' },
                  minRows: 1,
                  fields: [{ name: 'label', type: 'text', required: true }],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'tone',
                      type: 'select',
                      defaultValue: 'light',
                      options: [
                        { label: 'Light (white)', value: 'light' },
                        { label: 'Dark (ink)', value: 'dark' },
                        { label: 'Muted (cream)', value: 'muted' },
                      ],
                    },
                    {
                      name: 'shape',
                      type: 'select',
                      defaultValue: 'rings',
                      options: [
                        { label: 'Rings', value: 'rings' },
                        { label: 'Morph (square to circle)', value: 'morph' },
                        { label: 'Grid of dots', value: 'grid' },
                        { label: 'Orbit', value: 'orbit' },
                        { label: 'Steps (rising bars)', value: 'steps' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          name: 'process',
          label: 'Process',
          fields: [
            { name: 'label', type: 'text', defaultValue: D.process.label },
            linesField('lines', D.process.lines),
            {
              name: 'steps',
              type: 'array',
              labels: { singular: 'Step', plural: 'Steps' },
              minRows: 1,
              maxRows: 6,
              defaultValue: D.process.steps.map((s) => ({
                title: s.title,
                text: s.text,
              })),
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea' },
              ],
            },
          ],
        },
        {
          name: 'cta',
          label: 'Call to action',
          fields: [
            { name: 'label', type: 'text', defaultValue: D.cta.label },
            linesField('lines', D.cta.lines),
            { name: 'linkLabel', type: 'text', defaultValue: D.cta.linkLabel },
            {
              name: 'href',
              type: 'text',
              defaultValue: D.cta.href,
              admin: { description: 'Route (/contact) or mailto:/https:// link.' },
            },
          ],
        },
      ],
    },
  ],
}
