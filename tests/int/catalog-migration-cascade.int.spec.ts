import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'
import type { Payload, PayloadRequest } from 'payload'
import { afterAll, describe, expect, it } from 'vitest'

import { migrations } from '@/migrations'
import { applyProjectReorder } from '@/lib/projects/reorderProjects'

const wranglerRuntimePath = mkdtempSync(join(tmpdir(), 'bogus-catalog-wrangler-'))

afterAll(() => rmSync(wranglerRuntimePath, { recursive: true, force: true }))

describe('catalog migration', () => {
  it('preserves existing locked-document relations and cascades catalog references on deletion', async () => {
    const tempPath = mkdtempSync(join(tmpdir(), 'bogus-catalog-migration-'))
    const persistPath = join(tempPath, 'state')
    const previousEnvironment = new Map(
      [
        'WRANGLER_LOG_PATH',
        'WRANGLER_REGISTRY_PATH',
        'CLOUDFLARE_CF_FETCH_ENABLED',
        'CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV',
        'PAYLOAD_MIGRATE_REMOTE',
      ].map((key) => [key, process.env[key]]),
    )
    process.env.WRANGLER_LOG_PATH = join(wranglerRuntimePath, 'logs')
    process.env.WRANGLER_REGISTRY_PATH = join(wranglerRuntimePath, 'registry')
    process.env.CLOUDFLARE_CF_FETCH_ENABLED = 'false'
    process.env.CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV = 'false'
    process.env.PAYLOAD_MIGRATE_REMOTE = 'false'

    let platform:
      | { env: { D1: D1Database }; dispose: () => Promise<void> }
      | undefined

    try {
      const { getPlatformProxy } = await import('wrangler')
      platform = await getPlatformProxy<{ D1: D1Database }>({
        configPath: resolve('wrangler.jsonc'),
        environment: '',
        envFiles: [],
        persist: { path: persistPath },
        remoteBindings: false,
      })

      const { drizzle } = await import('@payloadcms/db-d1-sqlite/drizzle/d1')
      const db = drizzle<Record<string, any>>(platform.env.D1)
      const migrationArgs = {
        db,
        payload: {} as MigrateUpArgs['payload'],
        req: {} as MigrateUpArgs['req'],
      } satisfies MigrateUpArgs
      for (const migration of migrations.slice(0, -1)) {
        await migration.up(migrationArgs)
      }

      const d1 = platform.env.D1
      await d1.prepare('INSERT INTO payload_locked_documents (id) VALUES (1)').run()
      await d1
        .prepare(
          'INSERT INTO payload_locked_documents_rels (id, "order", parent_id, path) VALUES (1, 1, 1, ?)',
        )
        .bind('existing')
        .run()

      await migrations.at(-1)?.up(migrationArgs)

      await d1.prepare('INSERT INTO media (id, alt) VALUES (1, ?)').bind('Ring').run()
      await d1.prepare('INSERT INTO categories (id, title) VALUES (1, ?)').bind('Rings').run()
      await d1.prepare('INSERT INTO tags (id, title) VALUES (1, ?)').bind('Sapphire').run()
      await d1
        .prepare('INSERT INTO projects (id, category_id, cover_image_id) VALUES (1, 1, 1)')
        .run()
      await d1
        .prepare('INSERT INTO projects (id, category_id, cover_image_id) VALUES (2, 1, 1)')
        .run()
      await d1
        .prepare(
          'INSERT INTO projects (id, category_id, cover_image_id) SELECT CAST(value AS INTEGER), 1, 1 FROM json_each(?)',
        )
        .bind(JSON.stringify(Array.from({ length: 198 }, (_, index) => index + 3)))
        .run()
      await d1
        .prepare(
          'INSERT INTO payload_locked_documents_rels (id, "order", parent_id, path, categories_id) VALUES (2, 2, 1, ?, 1)',
        )
        .bind('categories')
        .run()
      await d1
        .prepare(
          'INSERT INTO payload_locked_documents_rels (id, "order", parent_id, path, tags_id) VALUES (3, 3, 1, ?, 1)',
        )
        .bind('tags')
        .run()
      await d1
        .prepare(
          'INSERT INTO payload_locked_documents_rels (id, "order", parent_id, path, projects_id) VALUES (4, 4, 1, ?, 1)',
        )
        .bind('projects')
        .run()

      const preserved = await d1
        .prepare('SELECT id, path FROM payload_locked_documents_rels ORDER BY id')
        .all<{ id: number; path: string }>()
      expect(preserved.results).toEqual([
        { id: 1, path: 'existing' },
        { id: 2, path: 'categories' },
        { id: 3, path: 'tags' },
        { id: 4, path: 'projects' },
      ])

      const req = { user: { id: 1 } } as unknown as PayloadRequest
      let updateAllowed = false
      const payload = {
        collections: { projects: { config: { access: { update: () => updateAllowed } } } },
        db: { drizzle: db },
      } as unknown as Payload
      const user = req.user!
      const projectIds = Array.from({ length: 200 }, (_, index) => index + 1)
      const items = [...projectIds].reverse().map((id) => ({ id }))

      await expect(applyProjectReorder({ items, payload, req, user })).rejects.toThrow(
        'Project update permission required',
      )
      const getOrderState = () =>
        d1
          .prepare('SELECT COUNT(*) AS project_count, COUNT(sort_order) AS ordered_count FROM projects')
          .first<{ project_count: number; ordered_count: number }>()
      const deniedOrder = await getOrderState()
      expect(deniedOrder).toEqual({ project_count: 200, ordered_count: 0 })

      updateAllowed = true
      await expect(
        applyProjectReorder({ items: [{ id: 1 }, { id: 1 }], payload, req, user }),
      ).rejects.toThrow('Project ids must be unique')
      await expect(
        applyProjectReorder({
          items: [...items.slice(0, -1), { id: 999 }],
          payload,
          req,
          user,
        }),
      ).rejects.toThrow('One or more projects no longer exist')
      expect(await getOrderState()).toEqual(deniedOrder)

      await applyProjectReorder({ items, payload, req, user })
      const savedOrder = await d1
        .prepare('SELECT id, sort_order FROM projects ORDER BY sort_order')
        .all<{ id: number; sort_order: number }>()
      expect(savedOrder.results).toHaveLength(200)
      expect(savedOrder.results[0]).toEqual({ id: 200, sort_order: 10 })
      expect(savedOrder.results.at(-1)).toEqual({ id: 1, sort_order: 2000 })

      await d1.prepare('DELETE FROM projects').run()
      await d1.prepare('DELETE FROM categories WHERE id = 1').run()
      await d1.prepare('DELETE FROM tags WHERE id = 1').run()

      const remaining = await d1
        .prepare('SELECT id, path FROM payload_locked_documents_rels ORDER BY id')
        .all<{ id: number; path: string }>()
      expect(remaining.results).toEqual([{ id: 1, path: 'existing' }])
    } finally {
      if (platform) await platform.dispose()
      for (const [key, value] of previousEnvironment) {
        if (value === undefined) delete process.env[key]
        else process.env[key] = value
      }
      rmSync(tempPath, { recursive: true, force: true })
    }
  })

  it('rolls back the catalog migration while populated project rows exist', async () => {
    const tempPath = mkdtempSync(join(tmpdir(), 'bogus-catalog-rollback-'))
    const persistPath = join(tempPath, 'state')
    const environmentKeys = [
      'WRANGLER_LOG_PATH',
      'WRANGLER_REGISTRY_PATH',
      'CLOUDFLARE_CF_FETCH_ENABLED',
      'CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV',
      'PAYLOAD_MIGRATE_REMOTE',
    ]
    const previousEnvironment = new Map(environmentKeys.map((key) => [key, process.env[key]]))
    process.env.WRANGLER_LOG_PATH = join(wranglerRuntimePath, 'logs')
    process.env.WRANGLER_REGISTRY_PATH = join(wranglerRuntimePath, 'registry')
    process.env.CLOUDFLARE_CF_FETCH_ENABLED = 'false'
    process.env.CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV = 'false'
    process.env.PAYLOAD_MIGRATE_REMOTE = 'false'

    let platform: { env: { D1: D1Database }; dispose: () => Promise<void> } | undefined

    try {
      const { getPlatformProxy } = await import('wrangler')
      platform = await getPlatformProxy<{ D1: D1Database }>({
        configPath: resolve('wrangler.jsonc'),
        environment: '',
        envFiles: [],
        persist: { path: persistPath },
        remoteBindings: false,
      })

      const { drizzle } = await import('@payloadcms/db-d1-sqlite/drizzle/d1')
      const migrationArgs = {
        db: drizzle<Record<string, any>>(platform.env.D1),
        payload: {} as MigrateUpArgs['payload'],
        req: {} as MigrateUpArgs['req'],
      } satisfies MigrateUpArgs
      for (const migration of migrations) await migration.up(migrationArgs)

      const d1 = platform.env.D1
      await d1.prepare('INSERT INTO media (id, alt) VALUES (1, ?)').bind('Pendant').run()
      await d1.prepare('INSERT INTO categories (id, title) VALUES (1, ?)').bind('Necklaces').run()
      await d1.prepare('INSERT INTO tags (id, title) VALUES (1, ?)').bind('Pearl').run()
      await d1.prepare('INSERT INTO users (id, email) VALUES (1, ?)').bind('admin@example.test').run()
      await d1
        .prepare('INSERT INTO projects (id, category_id, cover_image_id) VALUES (1, 1, 1)')
        .run()
      await d1.prepare('INSERT INTO payload_locked_documents (id) VALUES (1)').run()
      await d1
        .prepare(
          'INSERT INTO payload_locked_documents_rels (id, "order", parent_id, path, users_id) VALUES (1, 1, 1, ?, 1)',
        )
        .bind('users')
        .run()
      await d1
        .prepare(
          'INSERT INTO payload_locked_documents_rels (id, "order", parent_id, path, categories_id) VALUES (2, 2, 1, ?, 1)',
        )
        .bind('document')
        .run()
      await d1
        .prepare(
          'INSERT INTO payload_locked_documents_rels (id, "order", parent_id, path, media_id) VALUES (3, 3, 1, ?, 1)',
        )
        .bind('media')
        .run()

      const catalogIndex = migrations.findIndex((migration) => migration.name === '20261212_092956_catalog_collections')
      if (catalogIndex < 0) throw new Error('Catalog migration missing')
      for (const migration of migrations.slice(catalogIndex).reverse()) {
        await migration.down({ ...migrationArgs } satisfies MigrateDownArgs)
      }

      const remainingCatalogTables = await d1
        .prepare(
          "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('categories', 'tags', 'projects', 'projects_locales')",
        )
        .all<{ name: string }>()
      expect(remainingCatalogTables.results).toEqual([])
      const preserved = await d1
        .prepare('SELECT id, path FROM payload_locked_documents_rels ORDER BY id')
        .all<{ id: number; path: string }>()
      expect(preserved.results).toEqual([
        { id: 1, path: 'users' },
        { id: 3, path: 'media' },
      ])
    } finally {
      if (platform) await platform.dispose()
      for (const [key, value] of previousEnvironment) {
        if (value === undefined) delete process.env[key]
        else process.env[key] = value
      }
      rmSync(tempPath, { recursive: true, force: true })
    }
  })
})
