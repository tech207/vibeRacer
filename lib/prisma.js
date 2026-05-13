import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import pg from 'pg'

const globalForPrisma = globalThis

function getPoolMax() {
  const fallback = process.env.NODE_ENV === 'production' ? 10 : 3
  const value = Number.parseInt(process.env.PRISMA_POOL_MAX ?? `${fallback}`, 10)
  if (!Number.isInteger(value) || value < 1) return fallback
  return value
}

function createPrismaClient() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DIRECT_DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: getPoolMax(),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
