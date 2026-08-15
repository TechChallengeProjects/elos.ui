import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { MeetingFocusWidgetComponent } from '../components/meeting-focus-widget.component';
import { MeetingNotesBoardComponent } from '../components/meeting-notes-board.component';
import { QuickActionFormComponent } from '../components/quick-action-form.component';

@Component({
  selector: 'app-meeting-live-page',
  standalone: true,
  imports: [MeetingFocusWidgetComponent, MeetingNotesBoardComponent, QuickActionFormComponent],
  templateUrl: './meeting-live-page.component.html',
  styleUrl: './meeting-live-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeetingLivePageComponent {
  readonly workspace = inject(WorkspaceService);
  private readonly route = inject(ActivatedRoute);
  private readonly queryParams = toSignal(this.route.queryParamMap.pipe(map((params) => params)), {
    initialValue: this.route.snapshot.queryParamMap
  });

  readonly meetingModeLabel = computed(() => {
    const mode = this.queryParams().get('mode');
    const member = this.queryParams().get('member');

    if (mode === 'agendar') {
      return member ? `Agendamento rapido de 1:1 para ${member}` : 'Agendamento rapido de 1:1';
    }

    if (mode === 'novo') {
      return 'Nova 1:1 preparada com foco em desenvolvimento';
    }

    return '';
  });

  createActionItem(): void {
    this.workspace.addActionItem({
      title: 'Documentar evidencias da meta de comunicacao executiva',
      ownerLabel: this.workspace.activeUser().name,
      dueDate: '25 Ago 2026',
      linkedGoalId: 'g-2'
    });
  }
}
