import { connection } from 'next/server';
import RecordForm from './record-form';
import records from './records.json';

export default async function Page() {
  await connection();
  const { schema, uiSchema, forms } = records;

  return (
    <main>
      <h1>Record labels</h1>
      {forms.map(({ idPrefix, title, initialData }) => (
        <RecordForm
          key={idPrefix}
          idPrefix={idPrefix}
          title={title}
          schema={schema}
          uiSchema={uiSchema}
          initialData={initialData}
        />
      ))}
    </main>
  );
}
