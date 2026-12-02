import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Meeting } from '../../../core/models/meeting.model';
import { AvatarComponent } from '../../../shared/ui/avatar/avatar.component';

@Component({
  selector: 'app-dashboard-meeting-card',
  standalone: true,
  imports: [AvatarComponent, RouterLink, FormsModule],
  template: `
    <section class="surface-panel hero-card">
      <div class="panel-header">
        <div class="hero-head">
          <app-avatar initials="SR" />
          <div>
            <p class="eyebrow">Proxima 1:1</p>
            <h3 class="hero-title">{{ meeting().title }}</h3>
            <p class="muted">{{ meeting().counterpart }} - {{ meeting().counterpartRole }}</p>
          </div>
        </div>

        <div class="hero-meta">
          <span class="meeting-date-pill mono">{{ meeting().dateLabel }}</span>
          <span class="ghost-pill mono">{{ meeting().timeLabel }}</span>
          <a class="pill" [routerLink]="meeting().id ? ['/meetings/live',meeting().id] : ['/meetings/live']" [queryParams]="meeting().id ? {} : {mode:'agendar'}">{{ meeting().id ? 'Abrir 1:1' : 'Agendar 1:1' }}</a>
        </div>
      </div>

      <div class="agenda-block">
        <div class="agenda-head">
          <p class="eyebrow">Checklist da Agenda</p>
          <span class="muted mono">{{ coveredCount() }}/{{ meeting().agenda.length }} prontos</span>
        </div>

        <div class="agenda-list">
          @for (item of meeting().agenda; track item.id) {
            <label class="agenda-item" [class.done]="item.checked">
              <input type="checkbox" [checked]="item.checked" [disabled]="busy()" (change)="toggleAgenda.emit({id:item.id,checked:!item.checked})" />
              <span class="agenda-label">{{ item.label }}</span>
            </label>
          }
        </div>

        @if (meeting().id) {
          <form class="agenda-form" (ngSubmit)="submitAgenda()"><input name="agenda" [(ngModel)]="agendaLabel" required maxlength="200" aria-label="Nova pauta" placeholder="Adicionar um assunto à conversa" /><button type="submit" class="outline-pill" [disabled]="busy() || !agendaLabel.trim()">Adicionar pauta</button></form>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .hero-card {
        padding: 28px;
        display: grid;
        gap: 22px;
      }

      .hero-head,
      .hero-meta,
      .agenda-head {
        display: flex;
        gap: 14px;
        align-items: center;
        flex-wrap: wrap;
      }

      .hero-meta,
      .agenda-head {
        justify-content: space-between;
      }

      .meeting-date-pill {
        min-height: 34px;
        padding: 0 14px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        border: 1px solid #fcd34d;
        background: #fef3c7;
        color: #d97706;
        font-weight: 700;
      }

      .agenda-block {
        padding-top: 8px;
        border-top: 1px solid var(--border-default);
      }

      .agenda-list {
        display: grid;
        gap: 10px;
        margin-top: 14px;
      }

      .agenda-item {
        min-height: 48px;
        padding: 0 14px;
        border-radius: 14px;
        border: 1px solid var(--border-default);
        background: #ffffff;
        display: flex;
        align-items: center;
        gap: 12px;
        color: var(--text-primary);
      }

      .agenda-item.done {
        color: #166534;
        background: rgba(240, 253, 244, 0.9);
      }

      .agenda-check {
        width: 18px;
        height: 18px;
        border-radius: 6px;
        border: 1px solid var(--border-soft);
        background: #ffffff;
        flex: 0 0 auto;
      }

      .agenda-check.done {
        background: linear-gradient(135deg, #22c55e, #15803d);
        border-color: #16a34a;
      }

      .agenda-label {
        font-weight: 500;
      }

      .add-agenda {
        margin-top: 14px;
      }
      .agenda-form { display:flex; gap:10px; margin-top:16px; flex-wrap:wrap; }
      .agenda-form input { flex:1; min-width:150px; padding:10px; border:1px solid var(--border-soft); border-radius:7px; }

      @media (max-width: 900px) {
        .panel-header {
          flex-direction: column;
          align-items: flex-start;
        }
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardMeetingCardComponent {
  readonly meeting = input.required<Meeting>();
  readonly busy = input(false);
  readonly addAgenda = output<string>();
  readonly toggleAgenda = output<{id:string;checked:boolean}>();
  agendaLabel = '';
  submitAgenda(): void {
    if (this.agendaLabel.trim() && !this.busy()) this.addAgenda.emit(this.agendaLabel.trim());
  }

  coveredCount(): number {
    return this.meeting().agenda.filter((item) => item.checked).length;
  }
}
