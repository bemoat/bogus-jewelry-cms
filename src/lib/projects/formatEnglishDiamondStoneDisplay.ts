import { translateSpec } from '@/utils/specs-i18n'

export type EnglishDiamondStoneDisplay = {
  cutLine: string
  typeLine: string
  weightLine: string | null
}

export function formatEnglishDisplayPhrase(text: string): string {
  return text.replace(/\b\w/g, (character) => character.toUpperCase())
}

function formatCaratWeight(caratWeight?: string | null): string {
  if (!caratWeight) return ''
  const val = parseFloat(caratWeight)
  if (isNaN(val)) return caratWeight
  return val.toFixed(2)
}

export function formatEnglishDiamondStoneDisplay(input: {
  shape?: string | null
  gemstone: 'natural-diamond' | 'cvd-diamond'
  caratWeight?: string | null
}): EnglishDiamondStoneDisplay {
  const shapeEn = input.shape ? translateSpec(input.shape, 'en') : ''
  const cutLine = shapeEn ? formatEnglishDisplayPhrase(shapeEn) : ''
  const typeRaw = input.gemstone === 'natural-diamond' ? 'natural diamond' : 'lab-grown diamond'
  const typeLine = formatEnglishDisplayPhrase(typeRaw)
  const formattedWeight = formatCaratWeight(input.caratWeight)
  const weightLine = formattedWeight ? `${formattedWeight} CT` : null

  return { cutLine, typeLine, weightLine }
}

export type EnglishColoredStoneDisplay = {
  cutLine: string
  gemLine: string
  weightLine: string | null
}

export function formatEnglishColoredStoneDisplay(input: {
  shape?: string | null
  gemstone?: string | null
  caratWeight?: string | null
  colorHue?: string | null
  colorTone?: string | null
  colorSaturation?: string | null
}): EnglishColoredStoneDisplay {
  const shapeEn = input.shape ? translateSpec(input.shape, 'en') : ''
  const cutLine = shapeEn ? formatEnglishDisplayPhrase(shapeEn) : ''
  const gemName = input.gemstone ? translateSpec(input.gemstone, 'en') : ''
  const colorParts = [
    input.colorHue ? translateSpec(input.colorHue, 'en') : '',
    input.colorTone ? translateSpec(input.colorTone, 'en') : '',
    input.colorSaturation ? translateSpec(input.colorSaturation, 'en') : '',
  ].filter(Boolean)
  const colorText = colorParts.join(' ')
  const gemLineRaw = [colorText, gemName].filter(Boolean).join(' ')
  const gemLine = gemLineRaw ? formatEnglishDisplayPhrase(gemLineRaw) : ''
  const formattedWeight = formatCaratWeight(input.caratWeight)
  const weightLine = formattedWeight ? `${formattedWeight} CT` : null

  return { cutLine, gemLine, weightLine }
}
