import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Goal } from '../../../core/models/goal.model';
import { ProgressBarComponent } from '../../../shared/ui/progress-bar/progress-bar.component';

@Component({
  selector: 'app-goal-widget',
  standalone: true,
  imports: [ProgressBarComponent],
  template: `
    <section class="surface-panel panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Foco do ciclo</p>
          <h3 class="panel-title">Metas Ativas</h3>
        </div>
      </div>

      <div class="stack-list goals">
        @for (goal of goals(); track goal.id) {
          <article class="surface-card goal-card">
            <div class="goal-head">
              <div>
                <p class="eyebrow">{{ goal.category }}</p>
                <strong class="goal-title">{{ goal.title }}</strong>
              </div>
              <span class="status-badge" [class.status-success]="goal.progress > 70" [class.status-info]="goal.progress <= 70">{{ goal.progress }}%</span>
            </div>

            <p class="muted">{{ goal.summary }}</p>
            <app-progress-bar [value]="goal.progress" />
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

      .goals {
        margin-top: 18px;
      }

      .goal-card {
        padding: 16px;
        display: grid;
        gap: 14px;
      }

      .goal-head {
        display: flex;
        justify-content: space-between;
        gap: 14px;
      }

      .goal-title {
        font-weight: 600;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GoalWidgetComponent {
  readonly goals = input.required<Goal[]>();
}
