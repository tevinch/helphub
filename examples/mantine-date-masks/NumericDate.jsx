import { useLayoutEffect, useRef, useState } from 'react'
import { MaskInput, TextInput } from '@mantine/core'
import { readDate } from './dates.mjs'

export function NumericDate({
  name, label, valueFormat, defaultDigits = '', onChange, disabled, readOnly, required,
}) {
  const [digits, setDigits] = useState(defaultDigits)
  const [touched, setTouched] = useState(false)
  const input = useRef(null)
  const { value, error } = readDate(valueFormat, digits)
  useLayoutEffect(() => { input.current?.setCustomValidity(error) }, [error, readOnly])

  if (readOnly) {
    let index = 0
    const display = valueFormat.replace(/[DMY]/g, () => digits[index++])
    return (
      <>
        <TextInput label={label} readOnly disabled={disabled} value={value ? display : ''} />
        <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />
      </>
    )
  }

  return (
    <>
      <MaskInput
        ref={input}
        label={label}
        placeholder={valueFormat}
        mask={valueFormat.replace(/[DMY]/g, '9')}
        inputMode="numeric"
        showMaskOnFocus={false}
        defaultValue={defaultDigits}
        required={required}
        disabled={disabled}
        error={touched && error}
        onBlur={() => setTouched(true)}
        onInvalid={() => setTouched(true)}
        onChangeRaw={(raw) => {
          setDigits(raw)
          onChange?.(readDate(valueFormat, raw).value)
        }}
      />
      <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />
    </>
  )
}
