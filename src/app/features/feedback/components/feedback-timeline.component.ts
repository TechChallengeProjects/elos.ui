import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FeedbackCategory, FeedbackEntry } from '../../../core/models/feedback.model';

@Component({
  selector: 'app-feedback-timeline',
  standalone: true,
  template: `
    <section class="timeline-section">
      <div class="timeline-head">
        <span class="eyebrow">{{ entries().length }} registros</span>
        <button type="button" class="pill" (click)="requestCta.emit()">{{ ctaLabel() }}</button>
      </div>

      <div class="timeline-list">
        @for (entry of entries(); track entry.id) {
          <article class="timeline-row">
            <span class="timeline-dot" [class.praise]="entry.category === 'elogio'" [class.improve]="entry.category === 'melhoria'" [class.note]="entry.category === 'registro-1-1'"></span>
            <div class="surface-panel timeline-card">
              <div class="entry-head">
                <div class="people-flow">
                  <div class="person-chip">
                    <span class="person-avatar">{{ initials(entry.author) }}</span>
                    <div>
                      <strong>{{ entry.author }}</strong>
                      <p class="muted mono">{{ entry.authorRole }}</p>
                    </div>
                  </div>

                  <span class="flow-arrow">→</span>

                  <div class="person-chip">
                    <span class="person-avatar">{{ initials(entry.recipient) }}</span>
                    <div>
                      <strong>{{ entry.recipient }}</strong>
                      <p class="muted mono">{{ entry.recipientRole }}</p>
                    </div>
                  </div>
                </div>

                <div class="entry-meta">
                  <span class="status-badge" [class.status-success]="entry.category === 'elogio'" [class.status-warning]="entry.category === 'melhoria'" [class.status-neutral]="entry.category === 'registro-1-1'">
                    {{ categoryLabel(entry.category) }}
                  </span>
                  <span class="muted mono">{{ entry.createdAt }}</span>
                </div>
              </div>

              <p class="entry-message">{{ entry.message }}</p>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .timeline-section {
        display: grid;
        gap: 18px;
      }

      .timeline-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 14px;
      }

      .timeline-list {
        display: grid;
        gap: 16px;
      }

      .timeline-row {
        display: grid;
        grid-template-columns: 22px minmax(0, 1fr);
        gap: 14px;
      }

      .timeline-dot {
        width: 22px;
        height: 22px;
        border-radius: 999px;
        margin-top: 22px;
        border: 1px solid var(--border-soft);
        background: #ffffff;
      }

      .timeline-dot.praise {
        background: rgba(22, 163, 74, 0.12);
      }

      .timeline-dot.improve {
        background: rgba(225, 29, 72, 0.12);
      }

      .timeline-dot.note {
        background: rgba(79, 70, 229, 0.12);
      }

      .timeline-card {
        padding: 20px;
      }

      .entry-head {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        align-items: flex-start;
      }

      .people-flow,
      .person-chip,
      .entry-meta {
        display: flex;
        gap: 12px;
        align-items: center;
        flex-wrap: wrap;
      }

      .person-avatar {
        width: 38px;
        height: 38px;
        border-radius: 14px;
        display: grid;
        place-items: center;
        background: linear-gradient(135deg, rgba(79, 70, 229, 0.12), rgba(20, 184, 166, 0.1));
        color: var(--accent);
        font-size: 12px;
        font-weight: 800;
        border: 1px solid var(--border-soft);
      }

      .flow-arrow {
        color: var(--text-tertiary);
        font-size: 18px;
        font-weight: 700;
      }

      .entry-message {
        margin: 18px 0 0;
        color: var(--text-primary);
        line-height: 1.7;
      }

      @media (max-width: 920px) {
        .entry-head {
          flex-direction: column;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedbackTimelineComponent {
  readonly entries = input.required<FeedbackEntry[]>();
  readonly ctaLabel = input.required<string>();
  readonly requestCta = output<void>();

  categoryLabel(category: FeedbackCategory): string {
    switch (category) {
      case 'elogio':
        return 'Elogio';
      case 'melhoria':
        return 'Melhoria';
      default:
        return 'Nota 1:1';
    }
  }

  initials(name: string): string {
    return name
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }
}
