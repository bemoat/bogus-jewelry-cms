import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`projects_locales\` ADD \`customer_quote_message\` text;`)
  await db.run(sql`ALTER TABLE \`projects_locales\` ADD \`customer_quote_attribution\` text;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`projects_locales\` DROP COLUMN \`customer_quote_message\`;`)
  await db.run(sql`ALTER TABLE \`projects_locales\` DROP COLUMN \`customer_quote_attribution\`;`)
}
