export const shades = ['champagne', 'vanilla', 'white', 'rose'] as const
export type Shade = (typeof shades)[number]
export const grades = [
  { karat: '9K', fineness: 375 },
  { karat: '14K', fineness: 585 },
  { karat: '18K', fineness: 750 },
] as const
export type Fineness = (typeof grades)[number]['fineness']
export type Metal = 'gold' | 'silver' | 'copper' | 'palladium' | 'zinc' | 'nickel' | 'alloy'
export const metalNames: Record<'th' | 'en', Record<Metal, string>> = {
  th: {
    gold: 'ทองคำ',
    silver: 'เงิน',
    copper: 'ทองแดง',
    palladium: 'แพลเลเดียม',
    zinc: 'สังกะสี',
    nickel: 'นิกเกิล',
    alloy: 'อัลลอย',
  },
  en: {
    gold: 'Gold',
    silver: 'Silver',
    copper: 'Copper',
    palladium: 'Palladium',
    zinc: 'Zinc',
    nickel: 'Nickel',
    alloy: 'Alloy',
  },
}
export const sources = {
  chaumet: {
    name: 'Chaumet',
    url: 'https://www.chaumet.com/en-gb/pages/differences-between-yellow-white-rose-gold-and-platinum',
  },
  wgc: { name: 'World Gold Council', url: 'https://www.gold.org/about-gold/about-gold-jewellery' },
  automic: {
    name: 'Automic Gold',
    url: 'https://www.automicgold.com/blogs/automic-blog/choosing-the-right-metal-for-your-jewelry',
  },
} as const
type Component = { metal: Exclude<Metal, 'gold' | 'alloy'>; percent: number }
type Example = {
  components: readonly Component[]
  source: keyof typeof sources
  nickelFree?: boolean
}
// Percentages are of total alloy weight. Missing rows retain a single aggregate alloy segment.
export const examples: Record<Shade, Partial<Record<Fineness, Example>>> = {
  champagne: {
    585: {
      source: 'automic',
      components: [
        { metal: 'copper', percent: 22.5 },
        { metal: 'silver', percent: 9 },
        { metal: 'nickel', percent: 6 },
        { metal: 'zinc', percent: 4 },
      ],
    },
  },
  vanilla: {},
  white: {
    375: { source: 'wgc', components: [{ metal: 'silver', percent: 62.5 }] },
    585: {
      source: 'automic',
      nickelFree: true,
      components: [
        { metal: 'copper', percent: 22.5 },
        { metal: 'silver', percent: 9 },
        { metal: 'palladium', percent: 6 },
        { metal: 'zinc', percent: 4 },
      ],
    },
    750: {
      source: 'chaumet',
      components: [
        { metal: 'copper', percent: 10 },
        { metal: 'palladium', percent: 15 },
      ],
    },
  },
  rose: {
    375: {
      source: 'wgc',
      components: [
        { metal: 'silver', percent: 20 },
        { metal: 'copper', percent: 42.5 },
      ],
    },
    585: {
      source: 'automic',
      components: [
        { metal: 'copper', percent: 39.5 },
        { metal: 'silver', percent: 1 },
        { metal: 'zinc', percent: 1 },
      ],
    },
    750: {
      source: 'chaumet',
      components: [
        { metal: 'silver', percent: 6 },
        { metal: 'copper', percent: 19 },
      ],
    },
  },
}
