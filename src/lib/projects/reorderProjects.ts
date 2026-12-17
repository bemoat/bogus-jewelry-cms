import type { Payload, PayloadRequest } from 'payload'
import { sql } from '@payloadcms/db-d1-sqlite'

export type ProjectReorderItem = {
  id: number
}

export class ProjectReorderAccessError extends Error {}

export function normalizeProjectReorderItems(value: unknown): ProjectReorderItem[] {
  if (!value || typeof value !== 'object' || !('items' in value)) {
    throw new Error('Expected items array')
  }

  const items = (value as { items: unknown }).items
  if (!Array.isArray(items)) {
    throw new Error('Expected items array')
  }

  const normalized = items.map((item) => {
    if (!item || typeof item !== 'object' || !('id' in item)) {
      throw new Error('Each item must include an id')
    }

    const id = Number((item as { id: unknown }).id)
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error('Each item id must be a positive integer')
    }

    return { id }
  })

  if (new Set(normalized.map(({ id }) => id)).size !== normalized.length) {
    throw new Error('Project ids must be unique')
  }

  return normalized
}

export async function applyProjectReorder({
  items,
  payload,
  req,
  user,
}: {
  items: ProjectReorderItem[]
  payload: Payload
  req: PayloadRequest
  user: NonNullable<PayloadRequest['user']>
}): Promise<void> {
  if (items.length === 0) return

  if (!user) throw new ProjectReorderAccessError('Unauthorized')
  if (new Set(items.map(({ id }) => id)).size !== items.length) {
    throw new Error('Project ids must be unique')
  }

  const projectCollection = payload.collections.projects
  const updateAccess = projectCollection.config.access?.update
  const accessResult = updateAccess
    ? await updateAccess({ req, collectionConfig: projectCollection.config })
    : true
  if (accessResult !== true) {
    throw new ProjectReorderAccessError('Project update permission required')
  }

  const ids = items.map(({ id }) => id)
  const result = await payload.db.drizzle.run(sql`
    WITH requested AS (
      SELECT CAST("key" AS INTEGER) AS position, CAST("value" AS INTEGER) AS project_id
      FROM json_each(${JSON.stringify(ids)})
    ),
    matched AS (
      SELECT COUNT(*) AS row_count
      FROM "projects"
      WHERE "id" IN (SELECT project_id FROM requested)
    )
    UPDATE "projects"
    SET "sort_order" = (
          SELECT (position + 1) * 10
          FROM requested
          WHERE requested.project_id = projects.id
        ),
        "updated_at" = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
    WHERE "id" IN (SELECT project_id FROM requested)
      AND (SELECT row_count FROM matched) = (SELECT COUNT(*) FROM requested)
      AND (SELECT row_count FROM matched) = ${ids.length}
  `)

  if (result.meta.changes !== ids.length) {
    throw new Error('One or more projects no longer exist')
  }
}
