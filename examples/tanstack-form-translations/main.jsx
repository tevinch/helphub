import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createFormHook, getFormHookHelpers } from '@tanstack/react-form'
import { z } from 'zod'
import { Editor, TranslationField, SeparateInputs } from './TranslationField.jsx'

const { fieldComponent } = getFormHookHelpers()
const { useAppForm } = createFormHook({
  fieldComponents: {
    MultilingualTextarea: fieldComponent.strict()({
      component: Editor,
      replaceProperty: 'field',
    }),
  },
})

const translated = z.object({
  de: z.string().min(3, 'German needs at least 3 characters.'),
  fr: z.string().min(4, 'French needs at least 4 characters.'),
})
const schema = z.object({ description: translated, title: translated, caption: translated })

function Example() {
  const [saved, setSaved] = useState(null)
  const form = useAppForm({
    defaultValues: {
      description: { de: 'Ei', fr: 'Oui' },
      title: { de: 'Ei', fr: 'Lune' },
      caption: { de: 'Haus', fr: 'Oui' },
    },
    validators: [{ triggers: ['change'], run: schema }],
    onSubmit: ({ value }) => { setSaved(value) },
  })
  return (
    <form onSubmit={(event) => {
      event.preventDefault()
      void form.handleSubmit()
    }}>
      <h1>Translation errors</h1>
      <p>Save to see the errors. Use at least 3 characters in German and 4 in French.</p>
      <TranslationField form={form} name="description" />
      <TranslationField form={form} name="title" errorBoundary={false} />
      <form.Field name="caption">
        {(field) => (
          <fieldset>
            <legend>caption</legend>
            {field.errors.length > 0 && <p role="alert">Check the caption</p>}
            <SeparateInputs form={form} name="caption" />
          </fieldset>
        )}
      </form.Field>
      <button type="submit">Save</button>
      <pre>{saved && JSON.stringify(saved, null, 2)}</pre>
    </form>
  )
}
createRoot(document.getElementById('root')).render(<Example />)
