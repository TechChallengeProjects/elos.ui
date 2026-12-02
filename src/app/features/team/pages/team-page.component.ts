import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';
import { ProgressBarComponent } from '../../../shared/ui/progress-bar/progress-bar.component';

@Component({
  selector: 'app-team-page',
  standalone: true,
  imports: [AvatarComponent, ProgressBarComponent],
  templateUrl: './team-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TeamPageComponent {
  readonly workspace = inject(WorkspaceService);
  readonly search = signal('');
  readonly status = signal('todos');
  readonly visibleMembers = computed(() => {
    const term = this.search().trim().toLocaleLowerCase('pt-BR');
    return this.workspace.teamMembers().filter((member) =>
      `${member.name} ${member.title} ${member.area}`.toLocaleLowerCase('pt-BR').includes(term) &&
      (this.status() === 'todos' || member.oneOnOneStatus === this.status())
    );
  });
  private readonly router = inject(Router);

  scheduleOneOnOne(memberId: string): void {
    const member = this.workspace.teamMembers().find((item) => item.id === memberId);
    void this.router.navigate(['/meetings/live'], {
      queryParams: { mode: 'agendar', memberId: member?.id ?? memberId }
    });
  }

  registerFeedback(memberId: string): void {
    const member = this.workspace.teamMembers().find((item) => item.id === memberId);
    void this.router.navigate(['/feedback'], {
      queryParams: { compose: '1', memberId: member?.id ?? memberId }
    });
  }

  viewHistory(memberId: string): void {
    const member = this.workspace.teamMembers().find((item) => item.id === memberId);
    void this.router.navigate(['/pdi-goals'], {
      queryParams: { memberId: member?.id ?? memberId },
      fragment: 'historico'
    });
  }
}
