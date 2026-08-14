import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { ContinuousHistoryListComponent } from '../components/continuous-history-list.component';
import { GoalAlignmentCardComponent } from '../components/goal-alignment-card.component';

@Component({
  selector: 'app-pdi-goals-page',
  standalone: true,
  imports: [GoalAlignmentCardComponent, ContinuousHistoryListComponent],
  templateUrl: './pdi-goals-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PdiGoalsPageComponent {
  readonly workspace = inject(WorkspaceService);
  readonly overallProgress = computed(() =>
    Math.round(this.workspace.activeGoals().reduce((sum, goal) => sum + goal.progress, 0) / this.workspace.activeGoals().length)
  );

  linkedActions(goalId: string) {
    return this.workspace.actionItems().filter((item) => item.linkedGoalId === goalId);
  }
}
