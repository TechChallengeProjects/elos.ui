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
    { label: 'Ações concluídas', value: `${this.workspace.completionRate()}%`, tone: 'actions' },
    { label: 'Feedbacks recentes', value: `${this.workspace.feedbackEntries().length}`, tone: 'feedback' }
  ]);

  readonly weeklyHighlights = computed(() => [
    {title:'Ritmo de execução',description:`${this.workspace.completionRate()}% das ações do colaborador foram concluídas.`,tone:'teal'},
    {title:'Histórico de desenvolvimento',description:`${this.workspace.history().length} registros disponíveis para apoiar a próxima conversa.`,tone:'indigo'},
    {title:'Feedback contínuo',description:`${this.workspace.feedbackEntries().length} feedbacks no contexto selecionado.`,tone:'amber'}
  ]);

  goToFeedbackComposer(): void {
    void this.router.navigate(['/feedback'], { queryParams: { compose: '1' } });
  }
}
