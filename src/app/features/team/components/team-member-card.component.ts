import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TeamMember } from '../../../core/models/team-member.model';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';
import { ProgressBarComponent } from '../../../shared/ui/progress-bar/progress-bar.component';

@Component({
  selector: 'app-team-member-card',
  standalone: true,
  imports: [AvatarComponent, ProgressBarComponent],
  template: `
    <article class="surface-panel member-card">
      <div class="panel-header">
        <div class="member-head">
          <app-avatar [initials]="member().avatarInitials" />
          <div>
            <h3 class="panel-title">{{ member().name }}</h3>
            <p class="panel-subtitle">{{ member().title }} - {{ member().area }}</p>
          </div>
        </div>

        <span class="status-badge" [class.status-success]="member().oneOnOneStatus === 'verde'" [class.status-warning]="member().oneOnOneStatus === 'amarelo'">
          {{ member().oneOnOneStatus === 'verde' ? '1:1 em dia' : 'Atencao' }}
        </span>
      </div>

      <div class="member-meta surface-card">
        <span>Ultima 1:1</span>
        <strong>{{ member().lastOneOnOneLabel }}</strong>
      </div>

      <div class="progress-wrap">
        <div class="panel-header mini">
          <span class="eyebrow">Progresso do PDI</span>
          <strong>{{ member().pdiProgress }}%</strong>
        </div>
        <app-progress-bar [value]="member().pdiProgress" />
      </div>

      <div class="member-actions">
        <button type="button" class="pill" (click)="scheduleOneOnOne.emit(member().id)">Agendar 1:1</button>
        <button type="button" class="ghost-pill" (click)="registerFeedback.emit(member().id)">Registrar feedback</button>
        <button type="button" class="outline-pill" (click)="viewHistory.emit(member().id)">Ver historico</button>
      </div>
    </article>
  `,
  styles: [
    `
      .member-card {
        padding: 22px;
        display: grid;
        gap: 18px;
      }

      .member-head {
        display: flex;
        gap: 14px;
        align-items: center;
      }

      .member-meta {
        padding: 14px 16px;
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: center;
      }

      .member-meta span {
        color: var(--text-secondary);
      }

      .mini {
        align-items: center;
      }

      .member-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TeamMemberCardComponent {
  readonly member = input.required<TeamMember>();
  readonly scheduleOneOnOne = output<string>();
  readonly registerFeedback = output<string>();
  readonly viewHistory = output<string>();
}
