import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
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
  styleUrl: './dashboard-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent {
  readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  readonly completedLabel = computed(() => `${this.workspace.completionRate()}% concluidos`);

  readonly dashboardMetrics = computed(() => [
    { label: 'Metas ativas', value: `${this.workspace.activeGoals().length}`, tone: 'goals' },
    { label: 'Action items concluidos', value: `${this.workspace.completionRate()}%`, tone: 'actions' },
    { label: 'Feedbacks recentes', value: `${this.workspace.feedbackEntries().length}`, tone: 'feedback' }
  ]);

  readonly weeklyHighlights = [
    {
      title: 'Workshop com stakeholders',
      description: 'A conversa da semana ficou mais orientada a impacto e proxima decisao.',
      tone: 'teal'
    },
    {
      title: 'Evidencias adicionadas',
      description: 'Duas novas evidencias foram ligadas ao PDI para a proxima 1:1.',
      tone: 'indigo'
    },
    {
      title: 'Ritmo de execucao',
      description: '25% dos itens de acao ja foram concluidos nesta semana.',
      tone: 'amber'
    }
  ];

  goToFeedbackComposer(): void {
    void this.router.navigate(['/feedback'], { queryParams: { compose: '1' } });
  }
}
