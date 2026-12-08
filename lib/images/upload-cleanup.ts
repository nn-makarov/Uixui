import { readdir, stat, unlink } from "node:fs/promises"
import type { Dirent } from "node:fs"
import path from "node:path"
import type { Prisma } from "@prisma/client"

type CleanupClient = Pick<Prisma.TransactionClient, "tempUpload" | "orderPhoto">

export async function cleanupUploadStorage(
  client: CleanupClient,
  root: string,
  now = new Date(),
  orphanGraceMs = 24 * 60 * 60 * 1000,
) {
  const expired = await client.tempUpload.findMany({
    where: { expiresAt: { lt: now } },
    select: { id: true, storageKey: true },
  })

  let deletedExpired = 0
  let deletedExpiredFiles = 0
  for (const upload of expired) {
    const claimed = await client.tempUpload.deleteMany({ where: { id: upload.id, expiresAt: { lt: now } } })
    if (claimed.count !== 1) continue
    deletedExpired += 1
    try {
      await unlink(path.join(root, path.basename(upload.storageKey)))
      deletedExpiredFiles += 1
    } catch (error) {
      if (!(typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT")) {
        console.error("Не удалось удалить просроченный файл:", error)
      }
    }
  }

  // Read temporary references first: conversion to an order is atomic.
  const activeTemporaryUploads = await client.tempUpload.findMany({ select: { storageKey: true } })
  const linkedPhotos = await client.orderPhoto.findMany({ select: { storageKey: true } })
  const referencedFiles = new Set(
    [...linkedPhotos, ...activeTemporaryUploads].map((item) => path.basename(item.storageKey)),
  )

  let entries: Dirent[] = []
  try {
    entries = await readdir(root, { withFileTypes: true })
  } catch {
    entries = []
  }

  let deletedOrphanedFiles = 0
  for (const entry of entries) {
    if (!entry.isFile() || referencedFiles.has(entry.name)) continue
    const filePath = path.join(root, entry.name)
    try {
      const fileStat = await stat(filePath)
      if (now.getTime() - fileStat.mtimeMs < orphanGraceMs) continue
      if (await client.tempUpload.findFirst({ where: { storageKey: entry.name }, select: { id: true } })) continue
      if (await client.orderPhoto.findFirst({ where: { storageKey: entry.name }, select: { id: true } })) continue
      await unlink(filePath)
      deletedOrphanedFiles += 1
    } catch {
      // Cleanup is best-effort; linked files were excluded above.
    }
  }

  return {
    deletedExpired,
    deletedExpiredFiles,
    deletedOrphanedFiles,
  }
}
