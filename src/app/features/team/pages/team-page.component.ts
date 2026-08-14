import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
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
  readonly lastUpdatedLabel = 'Atualizado em 14 Ago 2026';
}
