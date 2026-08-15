import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FeedbackCategory, FeedbackEntry } from '../../../core/models/feedback.model';

@Component({
  selector: 'app-feedback-feed',
  standalone: true,
  template: `
    <section class="surface-panel panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Feed continuo</p>
          <h3 class="panel-title">Feedbacks Recentes</h3>
        </div>
        <button type="button" class="ghost-pill" (click)="requestFeedback.emit()">+ Dar feedback</button>
      </div>

      <div class="stack-list feed">
        @for (entry of entries(); track entry.id) {
          <article class="surface-card feedback-card">
            <div class="feedback-head">
              <strong>{{ entry.author }}</strong>
              <span
                class="status-badge"
                [class.status-success]="entry.category === 'elogio'"
                [class.status-warning]="entry.category === 'melhoria'"
                [class.status-neutral]="entry.category === 'registro-1-1'"
              >
                {{ label(entry.category) }}
              </span>
            </div>
            <p class="muted mono">{{ entry.authorRole }} - {{ entry.createdAt }}</p>
            <p class="message">{{ entry.message }}</p>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .panel {
        padding: 22px;
      }

      .feed {
        margin-top: 18px;
      }

      .feedback-card {
        padding: 18px;
        display: grid;
        gap: 10px;
      }

      .feedback-head {
        display: flex;
        justify-content: space-between;
        gap: 14px;
        align-items: center;
        flex-wrap: wrap;
      }

      .message {
        margin: 0;
        line-height: 1.6;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedbackFeedComponent {
  readonly entries = input.required<FeedbackEntry[]>();
  readonly requestFeedback = output<void>();

  label(category: FeedbackCategory): string {
    switch (category) {
      case 'elogio':
        return 'Elogio';
      case 'melhoria':
        return 'Melhoria';
      default:
        return 'Registro 1:1';
    }
  }
}
