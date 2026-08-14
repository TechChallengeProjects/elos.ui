import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ActionItem } from '../../../core/models/action-item.model';
import { Goal } from '../../../core/models/goal.model';
import { ProgressBarComponent } from '../../../shared/ui/progress-bar/progress-bar.component';

@Component({
  selector: 'app-meeting-focus-widget',
  standalone: true,
  imports: [ProgressBarComponent],
  template: `
    <section class="surface-panel column-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Contexto da conversa</p>
          <h3 class="panel-title">Metas & Acoes Vinculadas</h3>
        </div>
      </div>

      <div class="stack-list focus-stack">
        @for (goal of goals(); track goal.id) {
          <article class="surface-card focus-card">
            <div class="focus-head">
              <strong>{{ goal.title }}</strong>
              <span class="status-badge status-info">{{ goal.progress }}%</span>
            </div>
            <p class="muted">{{ goal.summary }}</p>
            <app-progress-bar [value]="goal.progress" />

            <div class="linked-actions">
              <p class="eyebrow">Acoes recentes</p>
              @for (action of linkedActions(goal.id); track action.id) {
                <div class="linked-row">
                  <span class="linked-dot" [class.done]="action.done"></span>
                  <span>{{ action.title }}</span>
                </div>
              }
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .column-panel {
        padding: 22px;
      }

      .focus-stack {
        margin-top: 18px;
      }

      .focus-card {
        padding: 16px;
        display: grid;
        gap: 14px;
      }

      .focus-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 12px;
      }

      .linked-actions {
        padding-top: 8px;
        border-top: 1px solid var(--border-default);
      }

      .linked-row {
        display: flex;
        gap: 10px;
        align-items: center;
        color: var(--text-secondary);
        margin-top: 10px;
      }

      .linked-dot {
        width: 10px;
        height: 10px;
        border-radius: 999px;
        background: #cbd5e1;
        border: 1px solid var(--border-soft);
      }

      .linked-dot.done {
        background: var(--accent-warm);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeetingFocusWidgetComponent {
  readonly goals = input.required<Goal[]>();
  readonly actions = input.required<ActionItem[]>();

  linkedActions(goalId: string): ActionItem[] {
    return this.actions().filter((action) => action.linkedGoalId === goalId);
  }
}
