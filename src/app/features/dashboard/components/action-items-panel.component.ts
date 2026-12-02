import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ActionItem } from '../../../core/models/action-item.model';

@Component({
  selector: 'app-action-items-panel',
  standalone: true,
  template: `
    <section class="surface-panel panel">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Execucao</p>
          <h3 class="panel-title">Itens de Acao</h3>
        </div>
        <span class="status-badge status-neutral">{{ completedLabel() }}</span>
      </div>

      <div class="stack-list items">
        @for (item of items(); track item.id) {
          <button type="button" class="surface-card item-row" [class.done]="item.done" [disabled]="busy()" [attr.aria-pressed]="item.done" (click)="toggle.emit(item.id)">
            <span class="checkbox" [class.done]="item.done"></span>
            <div>
              <strong class="item-title">{{ item.title }}</strong>
              <p class="muted mono" [class.done-meta]="item.done">{{ item.ownerLabel }} - Prazo {{ item.dueDate }}</p>
            </div>
          </button>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .panel {
        padding: 22px;
      }

      .items {
        margin-top: 18px;
      }

      .item-row {
        width: 100%;
        padding: 16px;
        display: flex;
        align-items: flex-start;
        gap: 14px;
        text-align: left;
        cursor: pointer;
      }

      .item-row.done {
        background: rgba(240, 253, 244, 0.95);
        border-color: rgba(34, 197, 94, 0.25);
      }

      .checkbox {
        width: 18px;
        height: 18px;
        border-radius: 6px;
        border: 1px solid var(--border-soft);
        background: #ffffff;
        position: relative;
        flex: 0 0 auto;
        margin-top: 2px;
      }

      .checkbox.done::after {
        content: '';
        position: absolute;
        inset: 3px;
        border-radius: 4px;
        background: linear-gradient(135deg, #22c55e, #15803d);
      }

      .item-title {
        font-weight: 600;
      }

      .done-meta {
        color: #15803d;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ActionItemsPanelComponent {
  readonly items = input.required<ActionItem[]>();
  readonly completedLabel = input.required<string>();
  readonly toggle = output<string>();
  readonly busy = input(false);
}
