<script>
  import * as v from 'valibot';
  import { draftSchema } from './draft-schema.js';
  import { saveDraft } from './draft.remote.js';

  // Delay only the browser validator to demonstrate an asynchronous preflight.
  const preflight = v.pipeAsync(v.unknown(), v.rawTransformAsync(async ({ dataset }) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return dataset.value;
  }), draftSchema);

  let latestAttempt;
  let focusRequest = $state.raw(null);
  let savedMessage = $state('');
  let titleIssues = $derived(saveDraft.fields.title.issues() ?? []);
  let summaryIssues = $derived(saveDraft.fields.summary.issues() ?? []);

  function observeSubmit(event) {
    const attempt = { form: event.currentTarget };
    latestAttempt = attempt;

    // Let the native submit event finish so Kit can start preflight.
    setTimeout(() => {
      if (latestAttempt === attempt) focusRequest = attempt;
    }, 0);
  }

  $effect(() => {
    const request = focusRequest;
    if (!request || saveDraft.pending > 0) return;

    focusRequest = null;
    if (request.form.isConnected) {
      request.form.querySelector('input[aria-invalid="true"]:not(:disabled)')?.focus();
    }
  });

  async function enhanceDraft({ element, submit }) {
    // Kit calls enhance only when preflight passed.
    latestAttempt = null;
    focusRequest = null;

    if (await submit()) {
      element.reset();
      savedMessage = saveDraft.result.message;
    }
  }
</script>

<svelte:head>
  <title>Focus invalid fields after preflight</title>
</svelte:head>

<main>
  <h1>Save a draft</h1>
  <form {...saveDraft.preflight(preflight).enhance(enhanceDraft)} onsubmitcapture={observeSubmit}>
    <p>
      <label for="draft-title">Title</label>
      <input
        id="draft-title"
        {...saveDraft.fields.title.as('text')}
        aria-describedby={titleIssues.length ? 'draft-title-error' : undefined}
      />
      {#if titleIssues.length}
        <span id="draft-title-error">{titleIssues.map((issue) => issue.message).join(' ')}</span>
      {/if}
    </p>
    <p>
      <label for="draft-summary">Summary</label>
      <input
        id="draft-summary"
        {...saveDraft.fields.summary.as('text')}
        aria-describedby={summaryIssues.length ? 'draft-summary-error' : undefined}
      />
      {#if summaryIssues.length}
        <span id="draft-summary-error">{summaryIssues.map((issue) => issue.message).join(' ')}</span>
      {/if}
    </p>
    <button type="submit" disabled={saveDraft.pending > 0}>Save draft</button>
  </form>

  {#if savedMessage}
    <p role="status">{savedMessage}</p>
  {/if}
</main>
