import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { ActionItemsPanelComponent } from '../components/action-items-panel.component';
import { DashboardMeetingCardComponent } from '../components/dashboard-meeting-card.component';
import { FeedbackFeedComponent } from '../components/feedback-feed.component';
import { GoalWidgetComponent } from '../components/goal-widget.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [DashboardMeetingCardComponent, ActionItemsPanelComponent, GoalWidgetComponent, FeedbackFeedComponent],
  templateUrl: './dashboard-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent {
  readonly workspace = inject(WorkspaceService);
  readonly completedLabel = computed(() => `${this.workspace.completionRate()}% concluidos`);
}
