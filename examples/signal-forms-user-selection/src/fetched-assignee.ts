import { Component, computed, effect, input, linkedSignal, output, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

export interface User {
  id: string;
  name: string;
  role: string;
}

export interface Post {
  id: string;
  title: string;
  assignee: User | null;
}

const directory: User[] = [
  { id: 'u-14', name: 'Avery Kim', role: 'Editor' },
  { id: 'u-29', name: 'Robin Ng', role: 'Reviewer' },
  { id: 'u-35', name: 'Sam Rivera', role: 'Contributor' },
];

@Component({
  selector: 'fetched-assignee',
  imports: [FormField, MatFormFieldModule, MatSelectModule],
  template: `
    <section [attr.aria-label]="post().title">
      <h3>{{ post().title }}</h3>
      <label>
        Search assignees
        <input #search type="search" (input)="query.set(search.value)">
      </label>
      <p>{{ resultLabel() }}</p>
      <mat-form-field appearance="outline">
        <mat-label>Assignee</mat-label>
        <mat-select [formField]="picker.user" [compareWith]="sameUser">
          @for (user of options(); track user.id) {
            <mat-option [value]="user">{{ user.name }}</mat-option>
          }
        </mat-select>
        @if (picker.user().getError('required'); as error) {
          <mat-error>{{ error.message }}</mat-error>
        }
      </mat-form-field>
    </section>
  `,
})
export class FetchedAssignee {
  readonly post = input.required<Post>();
  readonly selected = output<User | null>();

  protected readonly query = signal('');
  protected readonly result = signal<{ query: string; users: User[] } | null>(null);
  protected readonly resultLabel = computed(() => {
    const result = this.result();
    return result ? `Results for "${result.query}"` : 'Loading assignees';
  });

  private readonly model = linkedSignal(
    () => ({ user: this.post().assignee }),
    { set: ({ user }) => this.selected.emit(user) },
  );

  protected readonly picker = form(this.model, path => {
    required(path.user, { message: 'Choose an assignee.' });
  });
  protected readonly sameUser = (a: User | null, b: User | null) => a?.id === b?.id;
  protected readonly options = computed(() => {
    const results = this.result()?.users ?? [];
    const selected = this.post().assignee;
    return selected && !results.some(user => this.sameUser(user, selected))
      ? [selected, ...results]
      : results;
  });

  constructor() {
    effect(onCleanup => {
      const query = this.query().trim();
      // Each response contains a fresh set of objects, as a JSON endpoint would.
      const timer = setTimeout(() => {
        const users = directory
          .filter(user => user.name.toLowerCase().includes(query.toLowerCase()))
          .map(user => ({ ...user }));
        this.result.set({ query, users });
      }, 150);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
