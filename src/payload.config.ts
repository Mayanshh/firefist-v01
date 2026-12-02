import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Hero } from './globals/Hero'
import { About } from './globals/About'
import { Work } from './globals/Work'
import { Testimonials } from './globals/Testimonials'
import { Navigation } from './globals/Navigation'
import { Footer } from './globals/Footer'
import { AboutPage } from './globals/AboutPage'
import { Works } from './collections/Works'
import { ServicesPage } from './globals/ServicesPage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media , Works],
  globals : [ Hero , About , Work , Testimonials , Navigation , Footer , AboutPage , ServicesPage ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
    // connectOptions: {
    //   maxPoolSize: 5, // keeps connections low on Vercel serverless + Atlas free M0 tier
    // },
  }),
  sharp,
  plugins: [],
})
