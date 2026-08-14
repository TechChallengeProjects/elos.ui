import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ActionItem } from '../../../core/models/action-item.model';
import { Goal } from '../../../core/models/goal.model';
import { ProgressBarComponent } from '../../../shared/ui/progress-bar/progress-bar.component';

@Component({
  selector: 'app-goal-alignment-card',
  standalone: true,
  imports: [ProgressBarComponent],
  template: `
    <article class="surface-panel goal-panel">
      <div class="goal-top">
        <div>
          <p class="eyebrow">{{ goal().category }}</p>
          <h3 class="panel-title">{{ goal().title }}</h3>
          <p class="panel-subtitle">{{ goal().summary }}</p>
        </div>
        <span class="status-badge status-info">{{ goal().progress }}%</span>
      </div>

      <app-progress-bar [value]="goal().progress" />

      <div class="evaluation-grid">
        <section class="surface-card evaluation-card">
          <p class="eyebrow">Autoavaliacao</p>
          <strong>{{ goal().employeeEvaluation }}</strong>
          <p class="muted">Como o colaborador percebe sua evolucao nesta meta.</p>
        </section>

        <section class="surface-card evaluation-card">
          <p class="eyebrow">Avaliacao do gestor</p>
          <strong>{{ goal().managerEvaluation }}</strong>
          <p class="muted">Como a lideranca enxerga consistencia e impacto no ciclo.</p>
        </section>
      </div>

      <section class="surface-card actions-card">
        <div class="panel-header">
          <div>
            <p class="eyebrow">Acoes vinculadas</p>
            <h4>{{ linkedActions().length }} itens conectados</h4>
          </div>
          <span class="ghost-pill mono">Prazo {{ goal().dueDate }}</span>
        </div>

        <div class="stack-list compact-stack">
          @for (item of linkedActions(); track item.id) {
            <div class="action-row">
              <span class="action-check" [class.done]="item.done"></span>
              <div>
                <strong>{{ item.title }}</strong>
                <p class="muted mono">{{ item.ownerLabel }} - {{ item.dueDate }}</p>
              </div>
            </div>
          }
        </div>
      </section>
    </article>
  `,
  styles: [
    `
      .goal-panel {
        padding: 24px;
        display: grid;
        gap: 20px;
      }

      .goal-top {
        display: flex;
        justify-content: space-between;
        gap: 16px;
      }

      .evaluation-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .evaluation-card,
      .actions-card {
        padding: 18px;
      }

      .compact-stack {
        margin-top: 14px;
      }

      .action-row {
        display: flex;
        gap: 12px;
        align-items: flex-start;
      }

      .action-check {
        width: 16px;
        height: 16px;
        border-radius: 5px;
        border: 1px solid var(--border-soft);
        background: #ffffff;
        flex: 0 0 auto;
        margin-top: 3px;
      }

      .action-check.done {
        background: linear-gradient(135deg, var(--accent-warm), var(--accent));
      }

      @media (max-width: 900px) {
        .evaluation-grid {
          grid-template-columns: 1fr;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GoalAlignmentCardComponent {
  readonly goal = input.required<Goal>();
  readonly linkedActions = input.required<ActionItem[]>();
}
