import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { GoalEvidence } from '../../../core/models/goal.model';

type HistoryFilter = 'todos' | 'conquistas' | 'evidencias' | 'feedback';

@Component({
  selector: 'app-continuous-history-list',
  standalone: true,
  template: `
    <section class="surface-panel history-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Diario de bordo</p>
          <h3 class="panel-title">Historico Continuo</h3>
        </div>
        <div class="history-actions">
          <span class="ghost-pill mono">Ultimos 12 meses</span>
          <div class="filter-row">
            <button class="filter-pill" [class.active]="activeFilter() === 'todos'" type="button" (click)="setFilter('todos')">Todos</button>
            <button class="filter-pill" [class.active]="activeFilter() === 'conquistas'" type="button" (click)="setFilter('conquistas')">Conquistas</button>
            <button class="filter-pill" [class.active]="activeFilter() === 'evidencias'" type="button" (click)="setFilter('evidencias')">Evidencias</button>
            <button class="filter-pill" [class.active]="activeFilter() === 'feedback'" type="button" (click)="setFilter('feedback')">Feedback</button>
          </div>
        </div>
      </div>

      <div class="stack-list timeline">
        @for (item of filteredItems(); track item.id) {
          <article class="timeline-row">
            <span class="timeline-dot"></span>
            <div class="surface-card timeline-card">
              <div class="timeline-head">
                <strong>{{ item.title }}</strong>
                <span class="status-badge status-neutral">{{ item.type }}</span>
              </div>
              <p class="message">{{ item.description }}</p>
              <p class="muted mono">{{ item.dateLabel }}</p>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .history-panel {
        padding: 24px;
      }

      .history-actions {
        display: flex;
        gap: 12px;
        align-items: center;
        flex-wrap: wrap;
        justify-content: flex-end;
      }

      .filter-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }

      .filter-pill {
        min-height: 34px;
        padding: 0 12px;
        border-radius: 999px;
        border: 1px solid var(--border-default);
        background: #ffffff;
        color: var(--text-secondary);
        font-weight: 700;
      }

      .filter-pill.active {
        background: linear-gradient(135deg, var(--accent-warm) 0%, var(--accent) 100%);
        color: #ffffff;
        border-color: transparent;
      }

      .timeline {
        margin-top: 18px;
      }

      .timeline-row {
        display: grid;
        grid-template-columns: 18px minmax(0, 1fr);
        gap: 14px;
        align-items: stretch;
      }

      .timeline-dot {
        width: 18px;
        height: 18px;
        border-radius: 999px;
        border: 1px solid var(--border-soft);
        background: linear-gradient(135deg, rgba(20, 184, 166, 0.14), rgba(79, 70, 229, 0.12));
        margin-top: 22px;
      }

      .timeline-card {
        padding: 18px;
      }

      .timeline-head {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        align-items: center;
      }

      .message {
        margin: 12px 0;
        color: var(--text-secondary);
        line-height: 1.6;
      }

      @media (max-width: 900px) {
        .panel-header {
          flex-direction: column;
          align-items: flex-start;
        }

        .history-actions {
          justify-content: flex-start;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ContinuousHistoryListComponent {
  readonly items = input.required<GoalEvidence[]>();
  readonly activeFilter = signal<HistoryFilter>('todos');
  readonly filteredItems = computed(() => {
    const filter = this.activeFilter();
    const items = this.items();

    switch (filter) {
      case 'conquistas':
        return items.filter((item) => item.type === 'entrega');
      case 'evidencias':
        return items.filter((item) => item.type === 'curso');
      case 'feedback':
        return items.filter((item) => item.type === 'feedback');
      default:
        return items;
    }
  });

  setFilter(filter: HistoryFilter): void {
    this.activeFilter.set(filter);
  }
}
