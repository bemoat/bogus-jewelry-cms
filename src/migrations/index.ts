import * as migration_20260918_151419_initial from './20260918_151419_initial';
import * as migration_20261208_104521_seo_settings from './20261208_104521_seo_settings';
import * as migration_20261211_163517_hero_site_settings from './20261211_163517_hero_site_settings';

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
    name: '20261211_163517_hero_site_settings'
  },
];
