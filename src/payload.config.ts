import fs from 'fs'
import { execFileSync } from 'node:child_process'
import path from 'path'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import { en } from '@payloadcms/translations/languages/en'
import { th } from '@payloadcms/translations/languages/th'
import { fileURLToPath } from 'url'
import { CloudflareContext, getCloudflareContext } from '@opennextjs/cloudflare'
import { GetPlatformProxyOptions } from 'wrangler'
import { r2Storage } from '@payloadcms/storage-r2'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Tags } from './collections/Tags'
import { Projects } from './collections/Projects'
import { SeoSettings } from './globals/SeoSettings'
import { SiteSettings } from './globals/SiteSettings'
import { mediaBodyParser } from './lib/mediaUploadLimits'
import { isPayloadBuildContext } from './lib/payloadBuildContext'
import { projectReorderAdminViews } from './admin/projectReorderAdminViews'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const realpath = (value: string) => {
  try {
    return fs.existsSync(value) ? fs.realpathSync(value) : undefined
  } catch {
    return undefined
  }
}

const isCLI = process.argv.some((value) => {
  const resolved = realpath(value)
  if (!resolved) return false
  return (
    resolved.endsWith(path.join('payload', 'bin.js')) ||
    resolved.endsWith(path.join('next', 'dist', 'bin', 'next'))
  )
})
const isBuild = isPayloadBuildContext()
const isProduction = process.env.NODE_ENV === 'production'
const isRemoteMigration =
  isCLI &&
  isProduction &&
  !isBuild &&
  process.argv[2] === 'migrate' &&
  process.env.PAYLOAD_MIGRATE_REMOTE === 'true'

const createLog =
  (level: string, fn: typeof console.log) => (objOrMsg: object | string, msg?: string) => {
    if (typeof objOrMsg === 'string') {
      fn(JSON.stringify({ level, msg: objOrMsg }))
    } else {
      fn(JSON.stringify({ level, ...objOrMsg, msg: msg ?? (objOrMsg as { msg?: string }).msg }))
    }
  }

const cloudflareLogger = {
  level: process.env.PAYLOAD_LOG_LEVEL || 'info',
  trace: createLog('trace', console.debug),
  debug: createLog('debug', console.debug),
  info: createLog('info', console.log),
  warn: createLog('warn', console.warn),
  error: createLog('error', console.error),
  fatal: createLog('fatal', console.error),
  silent: () => {},
} as any // Use PayloadLogger type when it's exported

const isDevServer =
  !isBuild &&
  !process.env.CI &&
  process.env.NODE_ENV === 'development' &&
  ['dev', 'devsafe'].includes(process.env.npm_lifecycle_event ?? '') &&
  !process.env.BEMOAT_TEST_WRANGLER_PERSIST

const isIsolatedDev = isDevServer && process.env.BEMOAT_DEV_ISOLATED === 'true'
if (isIsolatedDev && process.env.BEMOAT_DEV_WRANGLER_PERSIST) {
  throw new Error('Choose isolated development or a shared persistence path, not both')
}

const sharedDevPath = isDevServer && !isIsolatedDev
  ? process.env.BEMOAT_DEV_WRANGLER_PERSIST || defaultSharedDevPath()
  : undefined

function defaultSharedDevPath(): string {
  const commonDir = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
    cwd: process.cwd(),
    encoding: 'utf8',
  }).trim()
  if (path.basename(commonDir) !== '.git') {
    throw new Error('Shared development requires a non-bare Git checkout')
  }
  return path.join(path.dirname(commonDir), '.wrangler', 'local-shared', 'state')
}

if (sharedDevPath) {
  if (
    !path.isAbsolute(sharedDevPath) ||
    !fs.existsSync(sharedDevPath) ||
    !fs.statSync(sharedDevPath).isDirectory() ||
    fs.realpathSync(sharedDevPath) !== path.resolve(sharedDevPath)
  ) {
    throw new Error('Shared Wrangler persistence must be an existing absolute path without symlinks')
  }
  if (process.env.PAYLOAD_DROP_DATABASE === 'true') {
    throw new Error('PAYLOAD_DROP_DATABASE is forbidden with shared development state')
  }
}

const usesWrangler = isCLI || isBuild || !isProduction
const isLocalDev = usesWrangler && !isRemoteMigration

const cloudflare = usesWrangler
  ? await getCloudflareContextFromWrangler()
  : await getCloudflareContext({ async: true })

export default buildConfig({
  auth: { passwordHashIterations: 100000 },
  ...(isLocalDev ? { telemetry: false } : {}),
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      views: projectReorderAdminViews,
    },
  },
  bodyParser: mediaBodyParser,
  collections: [Users, Media, Categories, Tags, Projects],
  globals: [SeoSettings, SiteSettings],
  editor: lexicalEditor(),
  localization: {
    locales: ['th', 'en'],
    defaultLocale: 'th',
    fallback: true,
  },
  i18n: {
    supportedLanguages: { en, th },
    fallbackLanguage: 'en',
  },
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteD1Adapter({ binding: cloudflare.env.D1, ...(sharedDevPath ? { push: false } : {}) }),
  logger: isProduction ? cloudflareLogger : undefined,
  plugins: [
    r2Storage({
      bucket: cloudflare.env.R2,
      collections: { media: true },
    }),
  ],
})

// Adapted from https://github.com/opennextjs/opennextjs-cloudflare/blob/d00b3a13e42e65aad76fba41774815726422cc39/packages/cloudflare/src/api/cloudflare-context.ts#L328C36-L328C46
function getCloudflareContextFromWrangler(): Promise<CloudflareContext> {
  const persistPath = isBuild
    ? `.wrangler-build/state/${process.pid}`
    : process.env.BEMOAT_TEST_WRANGLER_PERSIST || (isIsolatedDev ? '.wrangler/local-isolated/state' : sharedDevPath)

  return import(/* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`).then(
    ({ getPlatformProxy }) =>
      getPlatformProxy({
        environment: process.env.CLOUDFLARE_ENV ?? '',
        envFiles: [],
        persist: persistPath ? { path: persistPath } : process.env.NODE_ENV === 'test' ? false : undefined,
        remoteBindings: isRemoteMigration,
      } satisfies GetPlatformProxyOptions),
  )
}
