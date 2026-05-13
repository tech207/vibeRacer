import { prisma } from './prisma'

export async function checkCourseAccess(userId, courseId) {
  if (!userId) return null
  return prisma.courseAccess.findUnique({
    where: { userId_courseId: { userId, courseId } },
  })
}

export async function unlockCourse(userId, courseId) {
  return prisma.courseAccess.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId, progress: 0 },
    update: {},
  })
}

export async function updateProgress(userId, courseId, progress) {
  return prisma.courseAccess.update({
    where: { userId_courseId: { userId, courseId } },
    data: {
      progress: Math.max(0, Math.min(100, progress)),
      lastWatchAt: new Date(),
    },
  })
}
