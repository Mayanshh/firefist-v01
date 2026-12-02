import type { Metadata } from 'next'
import Services from '@/sections/services-page'

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Brand strategy, identity, digital experiences, motion and launch. One small team, one connected process.',
}

export default function ServicesPage() {
  return <Services />
}
