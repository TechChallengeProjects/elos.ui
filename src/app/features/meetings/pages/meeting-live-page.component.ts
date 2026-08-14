import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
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
}
