import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ActionItem } from '../../../core/models/action-item.model';

@Component({
  selector: 'app-quick-action-form',
  standalone: true,
  template: `
    <section class="surface-panel side-panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Acoes durante a 1:1</p>
          <h3 class="panel-title">Criacao rapida</h3>
        </div>
      </div>

      <div class="form-stack">
        <label class="field">
          <span>Tarefa</span>
          <input type="text" value="Documentar evidencias da meta de comunicacao executiva" readonly />
        </label>
        <label class="field">
          <span>Responsavel</span>
          <input type="text" value="Jordan Avery" readonly />
        </label>
        <label class="field">
          <span>Prazo</span>
          <input type="text" value="25 Ago 2026" readonly />
        </label>
        <button type="button" class="pill" (click)="createAction.emit()">Criar action item</button>
      </div>

      <div class="captured-list">
        <p class="eyebrow">Ultimos registros</p>
        @for (item of items(); track item.id) {
          <article class="surface-card captured-card">
            <strong>{{ item.title }}</strong>
            <p class="muted mono">{{ item.ownerLabel }} - {{ item.dueDate }}</p>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .side-panel {
        padding: 22px;
        min-height: 100%;
      }

      .form-stack,
      .captured-list {
        display: grid;
        gap: 14px;
        margin-top: 18px;
      }

      .field {
        display: grid;
        gap: 8px;
        color: var(--text-secondary);
        font-size: 13px;
      }

      .field input {
        min-height: 46px;
        padding: 0 14px;
        border-radius: 12px;
        border: 1px solid var(--border-default);
        background: #ffffff;
        color: var(--text-primary);
      }

      .captured-card {
        padding: 14px;
      }

      .captured-card strong,
      .captured-card p {
        display: block;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuickActionFormComponent {
  readonly items = input.required<ActionItem[]>();
  readonly createAction = output<void>();
}
