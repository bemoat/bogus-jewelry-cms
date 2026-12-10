export const defaultLocale = 'en'
export const locales = ['th', defaultLocale] as const

export type Locale = (typeof locales)[number]

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value)
}

export const storefrontCopy = {
  en: {
    home: 'Home',
    navigation: 'Main navigation',
    languages: 'Language',
    menu: 'Menu',
    welcome: 'Welcome back,',
    rights: 'All rights reserved.',
  },
  th: {
    home: 'หน้าแรก',
    navigation: 'เมนูหลัก',
    languages: 'ภาษา',
    menu: 'เมนู',
    welcome: 'ยินดีต้อนรับกลับมา',
    rights: 'สงวนลิขสิทธิ์',
  },
} satisfies Record<Locale, Record<string, string>>
