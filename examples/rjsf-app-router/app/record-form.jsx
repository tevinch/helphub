'use client';

import { useState } from 'react';
import Form from '@rjsf/core';
import { ariaDescribedByIds } from '@rjsf/utils';
import validator from '@rjsf/validator-ajv8';

function RecordLabel({ id, name, value, onChange, onBlur, onFocus, required, disabled, readonly, rawErrors }) {
  return (
    <input
      id={id}
      name={name}
      type="text"
      data-widget="record-label"
      value={value ?? ''}
      required={required}
      disabled={disabled}
      readOnly={readonly}
      aria-describedby={ariaDescribedByIds(id)}
      aria-invalid={rawErrors?.length ? true : undefined}
      onChange={(event) => onChange(event.currentTarget.value)}
      onBlur={(event) => onBlur(id, event.currentTarget.value)}
      onFocus={(event) => onFocus(id, event.currentTarget.value)}
    />
  );
}

const widgets = { RecordLabel };

function validateLabel(formData, errors) {
  if (formData.label === 'Reserved') {
    errors.label.addError('Reserved labels are unavailable.');
  }
  return errors;
}

export default function RecordForm({ idPrefix, title, schema, uiSchema, initialData }) {
  const [formData, setFormData] = useState(initialData);
  const [submittedLabel, setSubmittedLabel] = useState(null);
  const headingId = `${idPrefix}-heading`;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <Form
        idPrefix={idPrefix}
        schema={schema}
        uiSchema={uiSchema}
        formData={formData}
        widgets={widgets}
        validator={validator}
        customValidate={validateLabel}
        noHtml5Validate
        showErrorList={false}
        onChange={({ formData: nextData }) => setFormData(nextData)}
        onError={() => setSubmittedLabel(null)}
        onSubmit={({ formData: result }) => setSubmittedLabel(result.label)}
      >
        <button type="submit">Validate and submit</button>
      </Form>
      {submittedLabel !== null && <p role="status">Submitted label: {submittedLabel}</p>}
    </section>
  );
}
