import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { TeamMemberCardComponent } from '../components/team-member-card.component';

@Component({
  selector: 'app-team-page',
  standalone: true,
  imports: [TeamMemberCardComponent],
  templateUrl: './team-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TeamPageComponent {
  readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  readonly lastUpdatedLabel = 'Atualizado em 14 Ago 2026';

  scheduleOneOnOne(memberId: string): void {
    const member = this.workspace.teamMembers().find((item) => item.id === memberId);
    void this.router.navigate(['/meetings/live'], {
      queryParams: { mode: 'agendar', member: member?.name ?? memberId }
    });
  }

  registerFeedback(memberId: string): void {
    const member = this.workspace.teamMembers().find((item) => item.id === memberId);
    void this.router.navigate(['/feedback'], {
      queryParams: { compose: '1', member: member?.name ?? memberId }
    });
  }

  viewHistory(memberId: string): void {
    const member = this.workspace.teamMembers().find((item) => item.id === memberId);
    void this.router.navigate(['/pdi-goals'], {
      queryParams: { member: member?.name ?? memberId },
      fragment: 'historico'
    });
  }
}
