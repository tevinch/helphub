import { useId } from 'react'

// The default belongs here, where the field is created.
export function TranslationField({ form, name, errorBoundary = true, ...options }) {
  return (
    <form.Field {...options} name={name} errorBoundary={errorBoundary}>
      {(field) => (
        <fieldset>
          <legend>{name}</legend>
          {field.errors.length > 0 && (
            <p role="alert">{field.errors.length} translation issue{field.errors.length === 1 ? '' : 's'} in {name}</p>
          )}
          {errorBoundary
            ? <field.MultilingualTextarea />
            : <SeparateInputs form={form} name={name} />}
        </fieldset>
      )}
    </form.Field>
  )
}

const languages = { de: 'German', fr: 'French' }

function Translation({ label, value, onChange, onBlur, issues }) {
  const id = useId()
  return (
    <p>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur} aria-invalid={issues.length > 0}
        aria-describedby={issues.length ? id + '-error' : undefined} />
      {issues.length > 0 && <span id={id + '-error'}>{issues.map((e) => e.message).join(' ')}</span>}
    </p>
  )
}

// A single object-valued field, with the field API injected at registration.
export function Editor({ field }) {
  const id = useId()
  return (
    <>
      <button type="button" popoverTarget={id}>Edit {field.name}</button>
      <div popover="auto" id={id}>
        {Object.entries(languages).map(([lang, label]) => (
          <Translation key={lang} label={label} value={field.value[lang]}
            onChange={(value) => field.handleChange({ ...field.value, [lang]: value })}
            onBlur={field.handleBlur}
            issues={field.errors.filter((e) => e.path?.at(-1) === lang)} />
        ))}
        <button type="button" popoverTarget={id} popoverTargetAction="hide">Done</button>
      </div>
    </>
  )
}

// When opting out, give each nested issue a mounted destination.
export function SeparateInputs({ form, name }) {
  return Object.entries(languages).map(([lang, label]) => (
    <form.Field key={lang} name={`${name}.${lang}`}>
      {(child) => (
        <Translation label={`${name} ${label}`} value={child.value}
          onChange={child.handleChange} onBlur={child.handleBlur} issues={child.errors} />
      )}
    </form.Field>
  ))
}
