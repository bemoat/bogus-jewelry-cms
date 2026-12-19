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
    bespoke: 'The Bespoke Experience',
    materialGuide: 'Material Guide',
    contactLink: 'Contact Us',
    contactHome: 'Home',
    contactProjects: 'Our Work',
    contactNavigation: 'Contact navigation',
    contactChannels: 'Contact channels',
    projectsDescription: 'Explore our collection of bespoke jewelry creations.',
    navigation: 'Main navigation',
    languages: 'Language',
    menu: 'Menu',
    rights: 'All rights reserved.',
  },
  th: {
    home: 'หน้าแรก',
    projects: 'ผลงานของเรา',
    bespoke: 'สั่งทำเครื่องประดับ',
    materialGuide: 'Material Guide',
    contactLink: 'ติดต่อเรา',
    contactHome: 'หน้าแรก',
    contactProjects: 'ผลงานของเรา',
    contactNavigation: 'เมนูติดต่อ',
    contactChannels: 'ช่องทางติดต่อ',
    projectsDescription: 'สำรวจผลงานเครื่องประดับสั่งทำของเรา',
    navigation: 'เมนูหลัก',
    languages: 'ภาษา',
    menu: 'เมนู',
    rights: 'สงวนลิขสิทธิ์',
  },
} satisfies Record<Locale, Record<string, string>>
