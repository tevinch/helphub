import { JsonPipe } from '@angular/common';
import { Component, computed, linkedSignal, signal } from '@angular/core';
import { disabled, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { bootstrapApplication } from '@angular/platform-browser';
import { FetchedAssignee, type Post, type User } from './fetched-assignee';
import { ReviewDate } from './review-date';

const users = [
  { id: 'u-14', name: 'Avery Kim', role: 'Editor' },
  { id: 'u-29', name: 'Robin Ng', role: 'Reviewer' },
];

interface Assignment {
  userId: string | null;
  userName: string;
  userRole: string;
  project: string;
}

@Component({
  selector: 'app-root',
  imports: [FetchedAssignee, FormField, FormRoot, JsonPipe, MatFormFieldModule, MatSelectModule, ReviewDate],
  templateUrl: 'picker.html',
})
class App {
  protected readonly users = users;
  protected readonly posts = signal<Post[]>([
    { id: 'first', title: 'First post', assignee: null },
    { id: 'second', title: 'Second post', assignee: null },
  ]);
  protected readonly postWrites = signal<Array<{ id: string; assignee: User | null }>>([]);

  protected selectForPost(id: string, assignee: User | null): void {
    this.posts.update(posts => posts.map(post => post.id === id ? { ...post, assignee } : post));
    this.postWrites.update(writes => [...writes, { id, assignee }]);
  }

  protected removeFirstPost(): void {
    this.posts.update(posts => posts.filter(post => post.id !== 'first'));
  }
  protected readonly assignment = signal<Assignment>({
    userId: null,
    userName: '',
    userRole: '',
    project: 'Spring catalog',
  });
  protected readonly locked = signal(false);
  protected readonly writes = signal<Assignment[]>([]);
  protected readonly submitted = signal<Assignment | null>(null);

  private readonly pickerModel = linkedSignal(
    () => ({ userId: this.assignment().userId }),
    { set: ({ userId }) => this.chooseUser(userId) },
  );

  protected readonly picker = form(
    this.pickerModel,
    path => {
      required(path.userId, { message: 'Choose an assignee.' });
      disabled(path.userId, { when: () => this.locked() });
    },
    {
      submission: {
        action: async () => {
          this.submitted.set(this.assignment());
        },
      },
    },
  );

  protected readonly fieldState = computed(() => {
    const field = this.picker.userId();
    return { invalid: field.invalid(), touched: field.touched(), dirty: field.dirty(), disabled: field.disabled() };
  });

  protected chooseUser(userId: string | null): void {
    const user = users.find(entry => entry.id === userId);
    this.write({
      ...this.assignment(),
      userId: user?.id ?? null,
      userName: user?.name ?? '',
      userRole: user?.role ?? '',
    });
  }

  private write(next: Assignment): void {
    this.assignment.set(next);
    this.writes.update(history => [...history, next]);
  }
}

bootstrapApplication(App).catch(console.error);
