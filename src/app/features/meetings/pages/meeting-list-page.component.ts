import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { WorkspaceService } from '../../../core/services/workspace.service';

@Component({
  selector: 'app-meeting-list-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './meeting-list-page.component.html',
  styleUrl: './meeting-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MeetingListPageComponent {
  readonly workspace = inject(WorkspaceService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.queryParamMap, {initialValue: this.route.snapshot.queryParamMap});
  readonly activeTab = computed(() => this.params().get('tab') === 'completed' ? 'completed' : 'pending');
  readonly scheduling = computed(() => !!this.params().get('mode'));
  readonly schedulableMembers = computed(() => this.workspace.people().filter(p => p.isActive && p.role === 'employee' && p.managerId === this.workspace.activeUser().id));
  readonly canSchedule = computed(() => this.workspace.role() === 'manager' ? this.schedulableMembers().length > 0 : this.workspace.people().some(p => p.id === this.workspace.activeUser().managerId && p.isActive));
  readonly scopedMeetings = computed(() => this.workspace.meetingRows().filter(m => !this.workspace.memberId() || m.employeeId === this.workspace.memberId()));
  readonly pendingMeetings = computed(() => this.scopedMeetings().filter(m => !m.completedAtUtc).sort((a,b) => a.startsAtUtc.localeCompare(b.startsAtUtc)));
  readonly completedMeetings = computed(() => this.scopedMeetings().filter(m => !!m.completedAtUtc).sort((a,b) => b.completedAtUtc!.localeCompare(a.completedAtUtc!)));
  readonly visibleMeetings = computed(() => this.activeTab() === 'pending' ? this.pendingMeetings() : this.completedMeetings());
  draftEmployeeId = '';
  startsAt = '';
  durationMinutes = 30;

  changeTab(tab: 'pending' | 'completed'): void {
    void this.router.navigate([], {relativeTo: this.route, queryParams: {tab: tab === 'completed' ? 'completed' : null}, queryParamsHandling: 'merge'});
  }
  beginScheduling(): void {
    void this.router.navigate([], {relativeTo: this.route, queryParams: {mode: 'agendar'}, queryParamsHandling: 'merge'});
  }
  cancelScheduling(): void {
    void this.router.navigate([], {relativeTo: this.route, queryParams: {mode: null}, queryParamsHandling: 'merge'});
  }
  onTabKeydown(event: KeyboardEvent): void {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const tab = event.key === 'Home' ? 'pending' : event.key === 'End' ? 'completed' : this.activeTab() === 'pending' ? 'completed' : 'pending';
    this.changeTab(tab);
    (event.currentTarget as HTMLElement).parentElement?.querySelector<HTMLButtonElement>('#meeting-tab-'+tab)?.focus();
  }
  isOverdue(startsAt: string): boolean { return new Date(startsAt).getTime() < Date.now(); }
  completionLabel(value: string): string { return new Intl.DateTimeFormat('pt-BR', {dateStyle:'short',timeStyle:'short'}).format(new Date(value)); }
  async schedule(): Promise<void> {
    if (!this.startsAt || !this.canSchedule() || this.workspace.busy()) return;
    const employeeId = this.workspace.role() === 'employee' ? this.workspace.activeUser().id : this.draftEmployeeId || this.workspace.selectedEmployeeId();
    const managerId = this.workspace.people().find(p => p.id === employeeId)?.managerId;
    if (!managerId) { this.workspace.writeError.set('Selecione um liderado com gerente ativo.'); return; }
    const id = await this.workspace.scheduleMeeting({employeeId,managerId,startsAt:new Date(this.startsAt).toISOString(),durationMinutes:Number(this.durationMinutes)});
    if (id) void this.router.navigate(['/meetings/live',id]);
  }
}

