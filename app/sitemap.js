import { prisma } from '@/lib/prisma'

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://viberacer.tw'

export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const [products, courses] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, createdAt: true },
    }),
    prisma.course.findMany({
      where: { isActive: true },
      select: { slug: true, createdAt: true },
    }),
  ])

  const staticPages = [
    { url: BASE_URL, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/courses`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/downloads`, changeFrequency: 'monthly', priority: 0.5 },
  ]

  const productPages = products.map((p) => ({
    url: `${BASE_URL}/shop/${p.slug}`,
    lastModified: p.createdAt,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const coursePages = courses.map((c) => ({
    url: `${BASE_URL}/courses/${c.slug}`,
    lastModified: c.createdAt,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  return [...staticPages, ...productPages, ...coursePages]
}
