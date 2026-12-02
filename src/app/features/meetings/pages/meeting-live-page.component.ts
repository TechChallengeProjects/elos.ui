import { ChangeDetectionStrategy, Component, computed, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { MeetingFocusWidgetComponent } from '../components/meeting-focus-widget.component';
import { MeetingNotesBoardComponent } from '../components/meeting-notes-board.component';
import { ActionDraft, QuickActionFormComponent } from '../components/quick-action-form.component';

@Component({
  selector: 'app-meeting-live-page', standalone: true,
  imports: [FormsModule, RouterLink, MeetingFocusWidgetComponent, MeetingNotesBoardComponent, QuickActionFormComponent],
  templateUrl: './meeting-live-page.component.html', styleUrl: './meeting-live-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeetingLivePageComponent {
  readonly workspace = inject(WorkspaceService);
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap, {initialValue:this.route.snapshot.paramMap});
  private readonly notesEditor = viewChild<MeetingNotesBoardComponent>('ownNotes');
  readonly currentMeeting = computed(() => {
    const meeting = this.workspace.rawMeeting();
    return meeting?.id === this.params().get('meetingId') ? meeting : null;
  });
  readonly completed = computed(() => !!this.currentMeeting()?.completedAtUtc);
  readonly canManage = computed(() => this.workspace.role() === 'manager' && this.currentMeeting()?.managerId === this.workspace.activeUser().id);
  readonly hasDevelopmentContext = computed(() => {
    const meeting = this.currentMeeting();
    const employee = this.workspace.selectedEmployee();
    return !!meeting && employee?.id === meeting.employeeId && (this.workspace.role() === 'employee' ? employee.id === this.workspace.activeUser().id : employee.managerId === this.workspace.activeUser().id);
  });
  readonly agendaCoverage = computed(() => {
    const agenda = this.currentMeeting()?.agenda ?? [];
    return agenda.length ? Math.round(100 * agenda.filter(item => item.checked).length / agenda.length) : 0;
  });
  readonly completedLabel = computed(() => {
    const date = this.currentMeeting()?.completedAtUtc;
    return date ? new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(new Date(date)) : '';
  });
  readonly ownParticipant = computed(() => this.workspace.activeUser().id === this.currentMeeting()?.managerId ? 'manager' : 'employee');
  readonly otherParticipant = computed(() => this.ownParticipant() === 'manager' ? 'employee' : 'manager');
  participantId(role: 'manager' | 'employee'): string { return (role === 'manager' ? this.currentMeeting()?.managerId : this.currentMeeting()?.employeeId) ?? ''; }
  participantName(role: 'manager' | 'employee'): string { return this.workspace.people().find(p => p.id === this.participantId(role))?.name ?? (role === 'manager' ? 'Gerente' : 'Liderado'); }
  participantNotes(role: 'manager' | 'employee'): string { return (role === 'manager' ? this.currentMeeting()?.managerNotes : this.currentMeeting()?.employeeNotes) ?? ''; }
  participantUpdatedAt(role: 'manager' | 'employee'): string | null { return (role === 'manager' ? this.currentMeeting()?.managerNotesUpdatedAtUtc : this.currentMeeting()?.employeeNotesUpdatedAtUtc) ?? null; }
  agendaLabel = '';
  createActionItem(draft: ActionDraft): void {
    if (this.hasDevelopmentContext() && !this.completed()) void this.workspace.addActionItem({...draft,employeeId:this.currentMeeting()!.employeeId});
  }
  async addAgenda(): Promise<void> {
    if (this.agendaLabel.trim() && !this.completed() && await this.workspace.addAgenda(this.agendaLabel.trim())) this.agendaLabel = '';
  }
  async setCompleted(completed: boolean): Promise<void> {
    const meeting = this.currentMeeting();
    if (!meeting || !this.canManage()) return;
    await this.workspace.setMeetingCompletion(meeting.id,completed,completed ? this.notesEditor()?.draft() : undefined);
  }
}
