import { JsonPipe } from '@angular/common';
import { Component, computed, linkedSignal, signal } from '@angular/core';
import { disabled, form, FormField, required } from '@angular/forms/signals';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

function dateFromKey(key: string | null): Date | null {
  if (key === null) return null;
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function dateKey(date: Date | null): string | null {
  if (date === null) return null;
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

@Component({
  selector: 'review-date',
  imports: [FormField, JsonPipe, MatDatepickerModule, MatFormFieldModule, MatInputModule],
  providers: [provideNativeDateAdapter()],
  template: `
    <section aria-label="Review deadline">
      <h2>Review deadline</h2>
      <mat-form-field appearance="outline">
        <mat-label>Review date</mat-label>
        <input matInput [matDatepicker]="calendar" [formField]="dateForm.date">
        <mat-datepicker-toggle matIconSuffix [for]="calendar"></mat-datepicker-toggle>
        <mat-datepicker #calendar [startAt]="calendarStart"></mat-datepicker>
        @if (dateForm.date().getError('required'); as error) {
          <mat-error>{{ error.message }}</mat-error>
        }
      </mat-form-field>
      <div class="actions">
        <button type="button" (click)="locked.set(!locked())">
          {{ locked() ? 'Enable date picker' : 'Disable date picker' }}
        </button>
        <button type="button" (click)="storedDate.set('2026-12-19')">Load Dec 19 from model</button>
      </div>
      <pre id="date-value">{{ storedDate() | json }}</pre>
      <pre id="date-state">{{ fieldState() | json }}</pre>
      <pre id="date-writes">{{ writes() | json }}</pre>
    </section>
  `,
})
export class ReviewDate {
  protected readonly storedDate = signal<string | null>(null);
  protected readonly locked = signal(false);
  protected readonly writes = signal<Array<string | null>>([]);
  protected readonly calendarStart = new Date(2026, 11, 1);

  private readonly model = linkedSignal(
    () => ({ date: dateFromKey(this.storedDate()) }),
    {
      set: ({ date }) => {
        const next = dateKey(date);
        this.storedDate.set(next);
        this.writes.update(history => [...history, next]);
      },
    },
  );

  protected readonly dateForm = form(this.model, path => {
    required(path.date, { message: 'Choose a review date.' });
    disabled(path.date, { when: () => this.locked() });
  });
  protected readonly fieldState = computed(() => {
    const field = this.dateForm.date();
    return { invalid: field.invalid(), touched: field.touched(), dirty: field.dirty(), disabled: field.disabled() };
  });
}
