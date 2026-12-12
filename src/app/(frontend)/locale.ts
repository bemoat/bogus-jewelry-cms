export const defaultLocale = 'en'
export const locales = ['th', defaultLocale] as const

export type Locale = (typeof locales)[number]

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value)
}

export const storefrontCopy = {
  en: {
    home: 'Home',
    projects: 'Our Works',
    projectsDescription: 'Explore our collection of bespoke jewelry creations.',
    navigation: 'Main navigation',
    languages: 'Language',
    menu: 'Menu',
    rights: 'All rights reserved.',
  },
  th: {
    home: 'หน้าแรก',
    projects: 'ผลงานของเรา',
    projectsDescription: 'สำรวจผลงานเครื่องประดับสั่งทำของเรา',
    navigation: 'เมนูหลัก',
    languages: 'ภาษา',
    menu: 'เมนู',
    rights: 'สงวนลิขสิทธิ์',
  },
} satisfies Record<Locale, Record<string, string>>
