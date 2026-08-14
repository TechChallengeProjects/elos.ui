import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FeedbackCategory } from '../../../core/models/feedback.model';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { FeedbackTimelineComponent } from '../components/feedback-timeline.component';
import { FeedbackToolbarComponent, FeedbackFilter } from '../components/feedback-toolbar.component';

@Component({
  selector: 'app-feedback-page',
  standalone: true,
  imports: [FeedbackToolbarComponent, FeedbackTimelineComponent],
  templateUrl: './feedback-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedbackPageComponent {
  readonly workspace = inject(WorkspaceService);
  readonly activeFilter = signal<FeedbackFilter>('todos');

  readonly header = computed(() =>
    this.workspace.role() === 'employee'
      ? {
          eyebrow: 'Central de feedbacks',
          title: 'Reconhecimento, evolucao e notas em um unico lugar',
          subtitle: 'Visao individual de elogios, melhorias e registros de 1:1 para apoiar seu crescimento.',
          cta: 'Registrar feedback'
        }
      : {
          eyebrow: 'Feedbacks do time',
          title: 'Pulso continuo de reconhecimento e desenvolvimento do time',
          subtitle: 'Leitura gerencial para acompanhar sinais de evolucao, alinhamentos e proximos passos.',
          cta: 'Registrar feedback do time'
        }
  );

  readonly filteredEntries = computed(() => {
    const filter = this.activeFilter();
    const entries = this.workspace.feedbackEntries();

    if (filter === 'todos') {
      return entries;
    }

    return entries.filter((entry) => entry.category === filter);
  });

  readonly summaryStats = computed(() => {
    const entries = this.workspace.feedbackEntries();
    const countBy = (category: FeedbackCategory) => entries.filter((entry) => entry.category === category).length;

    return [
      { label: this.workspace.role() === 'employee' ? 'Meus feedbacks' : 'Feedbacks do time', value: `${entries.length}` },
      { label: 'Elogios', value: `${countBy('elogio')}` },
      { label: 'Melhorias', value: `${countBy('melhoria')}` }
    ];
  });

  setFilter(filter: FeedbackFilter): void {
    this.activeFilter.set(filter);
  }
}
