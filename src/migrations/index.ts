import * as migration_20260918_151419_initial from './20260918_151419_initial';
import * as migration_20261208_104521_seo_settings from './20261208_104521_seo_settings';
import * as migration_20261211_163517_hero_site_settings from './20261211_163517_hero_site_settings';
import * as migration_20261212_092956_catalog_collections from './20261212_092956_catalog_collections';
import * as migration_20261217_163428_social_proof from './20261217_163428_social_proof';
import * as migration_20261218_064033_project_customer_quote from './20261218_064033_project_customer_quote';

export const migrations = [
  {
    up: migration_20260918_151419_initial.up,
    down: migration_20260918_151419_initial.down,
    name: '20260918_151419_initial',
  },
  {
    up: migration_20261208_104521_seo_settings.up,
    down: migration_20261208_104521_seo_settings.down,
    name: '20261208_104521_seo_settings',
  },
  {
    up: migration_20261211_163517_hero_site_settings.up,
    down: migration_20261211_163517_hero_site_settings.down,
    name: '20261211_163517_hero_site_settings',
  },
  {
    up: migration_20261212_092956_catalog_collections.up,
    down: migration_20261212_092956_catalog_collections.down,
    name: '20261212_092956_catalog_collections',
  },
  {
    up: migration_20261217_163428_social_proof.up,
    down: migration_20261217_163428_social_proof.down,
    name: '20261217_163428_social_proof',
  },
  {
    up: migration_20261218_064033_project_customer_quote.up,
    down: migration_20261218_064033_project_customer_quote.down,
    name: '20261218_064033_project_customer_quote'
  },
];
