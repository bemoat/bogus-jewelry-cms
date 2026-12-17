import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`site_settings_main_page_social_proof_testimonials\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`client_name\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`site_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`site_settings_main_page_social_proof_testimonials_order_idx\` ON \`site_settings_main_page_social_proof_testimonials\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_main_page_social_proof_testimonials_parent_id_idx\` ON \`site_settings_main_page_social_proof_testimonials\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`site_settings_main_page_social_proof_testimonials_locales\` (
    \`message\` text NOT NULL,
    \`id\` integer PRIMARY KEY NOT NULL,
    \`_locale\` text NOT NULL,
    \`_parent_id\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`site_settings_main_page_social_proof_testimonials\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`site_settings_main_page_social_proof_testimonials_locales_lo\` ON \`site_settings_main_page_social_proof_testimonials_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_main_page_social_proof_testimonials_locale_idx\` ON \`site_settings_main_page_social_proof_testimonials_locales\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`site_settings_locales\` (
    \`main_page_social_proof_heading\` text,
    \`id\` integer PRIMARY KEY NOT NULL,
    \`_locale\` text NOT NULL,
    \`_parent_id\` integer NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`site_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`site_settings_locales_locale_parent_id_unique\` ON \`site_settings_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_locales_parent_id_idx\` ON \`site_settings_locales\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`site_settings\` ADD \`main_page_social_proof_enabled\` integer DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`site_settings_main_page_social_proof_testimonials_locales\`;`)
  await db.run(sql`DROP TABLE \`site_settings_main_page_social_proof_testimonials\`;`)
  await db.run(sql`DROP TABLE \`site_settings_locales\`;`)
  await db.run(sql`ALTER TABLE \`site_settings\` DROP COLUMN \`main_page_social_proof_enabled\`;`)
}
