import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { ContinuousHistoryListComponent } from '../components/continuous-history-list.component';
import { GoalAlignmentCardComponent } from '../components/goal-alignment-card.component';

@Component({
  selector: 'app-pdi-goals-page',
  standalone: true,
  imports: [GoalAlignmentCardComponent, ContinuousHistoryListComponent],
  templateUrl: './pdi-goals-page.component.html',
  styles: [
    `
      .member-context {
        padding: 18px 20px;
        display: grid;
        gap: 6px;
        border-color: rgba(79, 70, 229, 0.16);
        background: linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(45, 212, 191, 0.1));
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PdiGoalsPageComponent {
  readonly workspace = inject(WorkspaceService);
  private readonly route = inject(ActivatedRoute);
  private readonly queryParams = toSignal(this.route.queryParamMap.pipe(map((params) => params)), {
    initialValue: this.route.snapshot.queryParamMap
  });
  readonly overallProgress = computed(() =>
    Math.round(this.workspace.activeGoals().reduce((sum, goal) => sum + goal.progress, 0) / this.workspace.activeGoals().length)
  );
  readonly selectedMember = computed(() => this.queryParams().get('member'));

  linkedActions(goalId: string) {
    return this.workspace.actionItems().filter((item) => item.linkedGoalId === goalId);
  }
}
