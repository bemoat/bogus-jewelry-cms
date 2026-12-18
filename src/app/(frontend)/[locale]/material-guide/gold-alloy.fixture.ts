export const shades = ['champagne', 'vanilla', 'white', 'rose'] as const
export type Shade = (typeof shades)[number]
export type Metal = 'Au' | 'Ag' | 'Cu' | 'Pd' | 'Zn' | 'Ni'
export const metalNames: Record<'th' | 'en', Record<Metal, string>> = {
  th: { Au: 'ทองคำ', Ag: 'เงิน', Cu: 'ทองแดง', Pd: 'แพลเลเดียม', Zn: 'สังกะสี', Ni: 'นิกเกิล' },
  en: { Au: 'Gold', Ag: 'Silver', Cu: 'Copper', Pd: 'Palladium', Zn: 'Zinc', Ni: 'Nickel' },
}
export const grades = [
  { karat: '9K', fineness: 375 },
  { karat: '14K', fineness: 585 },
  { karat: '18K', fineness: 750 },
] as const

// Fictional UI test data only. Each row is a percentage of total alloy weight.
// Edit the values here and the localized names above to change the mockup.
export type Fineness = (typeof grades)[number]['fineness']
export type Alloy = Readonly<{ Au: number } & Partial<Record<Exclude<Metal, 'Au'>, number>>>
export const alloyFixture: Record<Shade, Record<Fineness, Alloy>> = {
  champagne: {
    375: { Au: 37.5, Ag: 35, Cu: 20, Zn: 7.5 },
    585: { Au: 58.5, Ag: 21, Cu: 15, Zn: 5.5 },
    750: { Au: 75, Ag: 12, Cu: 9, Pd: 2, Zn: 2 },
  },
  vanilla: {
    375: { Au: 37.5, Ag: 40, Pd: 15, Zn: 7.5 },
    585: { Au: 58.5, Ag: 26, Pd: 10, Zn: 5.5 },
    750: { Au: 75, Ag: 15, Pd: 7, Zn: 3 },
  },
  white: {
    375: { Au: 37.5, Ag: 30, Pd: 20, Zn: 12.5 },
    585: { Au: 58.5, Ag: 18, Pd: 15, Ni: 5, Zn: 3.5 },
    750: { Au: 75, Pd: 15, Ag: 7, Zn: 3 },
  },
  rose: {
    375: { Au: 37.5, Cu: 45, Ag: 15, Zn: 2.5 },
    585: { Au: 58.5, Cu: 30, Ag: 9, Zn: 2.5 },
    750: { Au: 75, Cu: 18, Ag: 5, Zn: 2 },
  },
}
