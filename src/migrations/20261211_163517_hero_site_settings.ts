import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`site_settings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`main_page_hero_section_desktop_video_id\` integer,
  	\`main_page_hero_section_mobile_video_id\` integer,
  	\`main_page_hero_section_desktop_poster_id\` integer,
  	\`main_page_hero_section_mobile_poster_id\` integer,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`main_page_hero_section_desktop_video_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`main_page_hero_section_mobile_video_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`main_page_hero_section_desktop_poster_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`main_page_hero_section_mobile_poster_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`site_settings_main_page_hero_section_main_page_hero_sect_idx\` ON \`site_settings\` (\`main_page_hero_section_desktop_video_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_main_page_hero_section_main_page_hero_se_1_idx\` ON \`site_settings\` (\`main_page_hero_section_mobile_video_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_main_page_hero_section_main_page_hero_se_2_idx\` ON \`site_settings\` (\`main_page_hero_section_desktop_poster_id\`);`)
  await db.run(sql`CREATE INDEX \`site_settings_main_page_hero_section_main_page_hero_se_3_idx\` ON \`site_settings\` (\`main_page_hero_section_mobile_poster_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`site_settings\`;`)
}
