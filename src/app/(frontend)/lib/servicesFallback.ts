import type { ServicesData } from '@/types/services-page'

/**
 * Dummy content. Used (a) as the fallback whenever Payload has no data or is
 * unreachable, and (b) as the default values shown in the admin the first time
 * the "Services Page" global is opened. Pure data: no runtime imports.
 */
export const SERVICES_FALLBACK: ServicesData = {
  hero: {
    label: 'Services',
    lines: ['We make brands', 'worth remembering.'],
    intro:
      'From first principles to final frame. One small team, one connected process, built to make ambitious ideas feel inevitable.',
  },
  services: [
    {
      id: 'brand-strategy',
      slug: 'brand-strategy',
      title: 'Brand Strategy',
      titleLines: ['Brand', 'Strategy'],
      description:
        'We start by finding what is true and different about you, then turn it into a position, a voice and a plan the whole team can build on.',
      deliverables: [
        'Positioning & narrative',
        'Audience & market mapping',
        'Naming & tone of voice',
        'Brand architecture',
      ],
      tone: 'light',
      shape: 'rings',
    },
    {
      id: 'identity-systems',
      slug: 'identity-systems',
      title: 'Identity & Systems',
      titleLines: ['Identity', '& Systems'],
      description:
        'Logos are the start, not the point. We design flexible systems of type, colour, motion and layout that stay recognisable at any scale.',
      deliverables: [
        'Logo & visual language',
        'Typography & colour',
        'Design systems',
        'Guidelines & toolkits',
      ],
      tone: 'dark',
      shape: 'morph',
    },
    {
      id: 'digital-experiences',
      slug: 'digital-experiences',
      title: 'Digital Experiences',
      titleLines: ['Digital', 'Experiences'],
      description:
        'Websites and products with a point of view: fast, accessible and quietly cinematic, with motion that earns its place.',
      deliverables: [
        'Websites & platforms',
        'Interaction & motion design',
        'WebGL & creative development',
        'E-commerce',
      ],
      tone: 'muted',
      shape: 'grid',
    },
    {
      id: 'motion-3d',
      slug: 'motion-3d',
      title: 'Motion & 3D',
      titleLines: ['Motion', '& 3D'],
      description:
        'Launch films, product visuals and living identities. We give brands movement, depth and a sense of presence.',
      deliverables: [
        'Launch & brand films',
        '3D & product visuals',
        'Motion identity',
        'Social & campaign assets',
      ],
      tone: 'dark',
      shape: 'orbit',
    },
    {
      id: 'launch-growth',
      slug: 'launch-growth',
      title: 'Launch & Growth',
      titleLines: ['Launch', '& Growth'],
      description:
        'A brand only works once it is out in the world. We plan the launch, ship the content and keep refining as you grow.',
      deliverables: [
        'Launch strategy',
        'Content & campaigns',
        'Art direction',
        'Ongoing partnership',
      ],
      tone: 'light',
      shape: 'steps',
    },
  ],
  process: {
    label: 'Process',
    lines: ['How it comes', 'together.'],
    steps: [
      {
        id: 'listen',
        title: 'Listen',
        text: 'We learn the business, the people and the problem before touching a pixel.',
      },
      {
        id: 'shape',
        title: 'Shape',
        text: 'Strategy and ideas become a clear direction we can test and agree on.',
      },
      {
        id: 'build',
        title: 'Build',
        text: 'Design and development move together, so what we draw is what ships.',
      },
      {
        id: 'refine',
        title: 'Refine',
        text: 'We launch, measure and keep sharpening. Details are never finished.',
      },
    ],
  },
  cta: {
    label: 'Next',
    lines: ['Have something', 'in mind?'],
    linkLabel: 'Start a project',
    href: '/contact',
  },
}
