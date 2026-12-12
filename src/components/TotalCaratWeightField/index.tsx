'use client'

import React, { useEffect, useState, useRef } from 'react'
import type { TextFieldClientComponent } from 'payload'
import { FieldDescription, FieldError, FieldLabel, useField, useFormFields } from '@payloadcms/ui'

// Helper to parse carat weight like "0.3", "0.01 x 10", "0.02 * 6", or normal decimals
const parseCaratWeight = (val: string): number => {
  if (!val) return 0
  const clean = val.replace(/\s+/g, '').toLowerCase()
  const parts = clean.split(/[x*]/)
  if (parts.length === 2) {
    const num = parseFloat(parts[0])
    const count = parseFloat(parts[1])
    if (!isNaN(num) && !isNaN(count)) {
      return num * count
    }
  }
  const parsed = parseFloat(clean)
  return isNaN(parsed) ? 0 : parsed
}

export const TotalCaratWeightField: TextFieldClientComponent = ({ field, path, readOnly }) => {
  const { setValue, showError, value } = useField<string>({ path })
  
  // Listen to all caratWeight fields in mainStones, sideStones, and stones arrays
  const caratWeights = useFormFields(([fields]) => {
    return Object.keys(fields)
      .filter((key) => {
        const parts = key.split('.')
        return (
          (parts[0] === 'mainStones' || parts[0] === 'sideStones' || parts[0] === 'stones') &&
          parts[parts.length - 1] === 'caratWeight'
        )
      })
      .map((key) => fields[key]?.value as string)
  })

  // Calculate the total sum of all parsed carat weights
  const sum = caratWeights
    .map(parseCaratWeight)
    .reduce((acc, curr) => acc + curr, 0)

  const [prevSum, setPrevSum] = useState<number>(0)
  const isInitialMount = useRef(true)

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      setPrevSum(sum)
      return
    }

    if (sum !== prevSum) {
      setPrevSum(sum)
      const formattedSum = sum > 0 ? sum.toFixed(2) : ''
      setValue(formattedSum)
    }
  }, [sum, prevSum, setValue])

  const placeholder =
    typeof field.admin?.placeholder === 'string' ? field.admin.placeholder : undefined

  return (
    <div className="field-type text">
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div className="field-type__wrap">
        <FieldError path={path} showError={showError} />
        <input
          disabled={readOnly}
          id={`field-${path.replace(/\./g, '__')}`}
          name={path}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          type="text"
          value={value || ''}
        />
        {field.admin?.description ? (
          <FieldDescription description={field.admin.description} path={path} />
        ) : null}
      </div>
    </div>
  )
}
