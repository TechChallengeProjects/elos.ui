import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { FeedbackCategory } from '../../../core/models/feedback.model';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { FeedbackTimelineComponent } from '../components/feedback-timeline.component';
import { FeedbackToolbarComponent, FeedbackFilter } from '../components/feedback-toolbar.component';

@Component({
  selector: 'app-feedback-page',
  standalone: true,
  imports: [CommonModule, FormsModule, FeedbackToolbarComponent, FeedbackTimelineComponent],
  templateUrl: './feedback-page.component.html',
  styles: [
    `
      .composer-card {
        padding: 22px;
        display: grid;
        gap: 18px;
      }

      .composer-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }

      .composer-field {
        padding: 16px;
        display: grid;
        gap: 8px;
      }

      .composer-field span {
        color: var(--text-secondary);
        font-size: 13px;
      }

      .composer-field input,
      .composer-field textarea,
      .composer-field select {
        width: 100%;
        border: 1px solid var(--border-default);
        border-radius: 14px;
        background: #ffffff;
        color: var(--text-primary);
        padding: 14px 16px;
        outline: none;
      }

      .composer-field textarea {
        min-height: 132px;
        resize: vertical;
      }

      .composer-field.full {
        grid-column: 1 / -1;
      }

      .type-row {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      .type-pill {
        min-height: 40px;
        padding: 0 14px;
        border-radius: 999px;
        border: 1px solid var(--border-default);
        background: #ffffff;
        color: var(--text-secondary);
        font-weight: 700;
      }

      .type-pill.active {
        background: linear-gradient(135deg, var(--accent-warm) 0%, var(--accent) 100%);
        color: #ffffff;
        border-color: transparent;
      }

      .composer-footer {
        display: flex;
        justify-content: space-between;
        gap: 14px;
        align-items: center;
        flex-wrap: wrap;
      }

      .helper-text {
        color: var(--text-secondary);
        font-size: 13px;
      }

      .composer-footer .pill[disabled] {
        opacity: 0.55;
        cursor: not-allowed;
        box-shadow: none;
      }

      @media (max-width: 960px) {
        .composer-grid {
          grid-template-columns: 1fr;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedbackPageComponent {
  readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly activeFilter = signal<FeedbackFilter>('todos');
  readonly draftCategory = signal<FeedbackCategory>('elogio');
  readonly draftRecipient = signal('');
  readonly draftMessage = signal('');
  private seededContext = '';
  private readonly queryParams = toSignal(this.route.queryParamMap.pipe(map((params) => params)), {
    initialValue: this.route.snapshot.queryParamMap
  });

  readonly header = computed(() =>
    this.workspace.role() === 'employee'
      ? {
          eyebrow: 'Central de feedbacks',
          title: 'Central de Feedbacks',
          subtitle: 'Seus registros mais recentes.',
          cta: 'Registrar feedback'
        }
      : {
          eyebrow: 'Feedbacks do time',
          title: 'Feedbacks do Time',
          subtitle: 'Visao continua do time.',
          cta: 'Registrar feedback do time'
        }
  );

  readonly filteredEntries = computed(() => {
    const filter = this.activeFilter();
    const entries = this.workspace.feedbackEntries();

    if (filter === 'todos') {
      return entries;
    }

    return entries.filter((entry) => entry.category === filter);
  });

  readonly summaryStats = computed(() => {
    const entries = this.workspace.feedbackEntries();
    const countBy = (category: FeedbackCategory) => entries.filter((entry) => entry.category === category).length;

    return [
      { label: this.workspace.role() === 'employee' ? 'Meus feedbacks' : 'Feedbacks do time', value: `${entries.length}` },
      { label: 'Elogios', value: `${countBy('elogio')}` },
      { label: 'Melhorias', value: `${countBy('melhoria')}` }
    ];
  });

  readonly isComposerOpen = computed(() => this.queryParams().get('compose') === '1');
  readonly selectedMember = computed(() =>
    this.queryParams().get('memberId') ??
    (this.workspace.role() === 'manager' ? this.workspace.selectedEmployeeId() : this.workspace.users().manager.id)
  );
  readonly recipientOptions = computed(() =>
    this.workspace.people().filter(person => person.isActive && person.role !== 'admin' && person.id !== this.workspace.activeUser().id &&
      (this.workspace.role() === 'manager' ? person.managerId === this.workspace.activeUser().id :
       person.id === this.workspace.activeUser().managerId || (this.workspace.activeUser().managerId !== null && person.managerId === this.workspace.activeUser().managerId)))
  );
  readonly canSubmit = computed(() => this.recipientOptions().some(person => person.id === this.draftRecipient()) && this.draftMessage().trim().length >= 12);

  constructor() {
    effect(() => {
      const context = `${this.workspace.role()}:${this.queryParams().get('memberId') ?? ''}`;
      if (this.isComposerOpen() && (this.seededContext !== context || !this.draftRecipient())) {
        this.seededContext = context;
        this.draftRecipient.set(this.selectedMember());
      }
    });
  }

  setFilter(filter: FeedbackFilter): void {
    this.activeFilter.set(filter);
  }

  openComposer(): void {
    this.seedDraft();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { compose: '1' },
      queryParamsHandling: 'merge'
    });
  }

  closeComposer(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { compose: null },
      queryParamsHandling: 'merge'
    });
  }

  selectDraftCategory(category: FeedbackCategory): void {
    this.draftCategory.set(category);
  }

  updateRecipient(value: string): void {
    this.draftRecipient.set(value);
  }

  updateMessage(value: string): void {
    this.draftMessage.set(value);
  }

  async submitFeedback(): Promise<void> {
    if (!this.canSubmit() || this.workspace.busy()) {
      return;
    }

    const saved = await this.workspace.addFeedbackEntry({
      authorId: this.workspace.activeUser().id,
      recipientId: this.draftRecipient(),
      category: this.draftCategory(),
      message: this.draftMessage().trim()
    });
    if (!saved) return;
    this.activeFilter.set('todos');
    this.seedDraft();
    this.closeComposer();
  }

  private seedDraft(): void {
    this.draftCategory.set('elogio');
    this.draftRecipient.set(this.selectedMember());
    this.draftMessage.set('');
  }

}
