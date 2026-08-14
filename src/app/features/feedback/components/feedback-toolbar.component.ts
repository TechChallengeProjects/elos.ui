import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FeedbackCategory } from '../../../core/models/feedback.model';

export type FeedbackFilter = 'todos' | FeedbackCategory;

@Component({
  selector: 'app-feedback-toolbar',
  standalone: true,
  template: `
    <section class="toolbar surface-panel">
      <div class="search-box surface-card">
        <span class="search-icon"></span>
        <span>Buscar feedback, pessoas ou palavras-chave</span>
      </div>

      <div class="filter-row">
        @for (filter of filters; track filter.id) {
          <button
            type="button"
            class="filter-pill"
            [class.active]="activeFilter() === filter.id"
            (click)="selectFilter.emit(filter.id)"
          >
            {{ filter.label }}
          </button>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .toolbar {
        padding: 18px;
        display: grid;
        gap: 16px;
      }

      .search-box {
        min-height: 50px;
        padding: 0 16px;
        display: flex;
        align-items: center;
        gap: 12px;
        color: var(--text-secondary);
      }

      .search-icon {
        width: 18px;
        height: 18px;
        border: 1.6px solid var(--accent);
        border-radius: 999px;
        position: relative;
        flex: 0 0 auto;
      }

      .search-icon::after {
        content: '';
        position: absolute;
        width: 7px;
        height: 1.6px;
        background: var(--accent);
        right: -5px;
        bottom: -1px;
        transform: rotate(45deg);
        border-radius: 999px;
      }

      .filter-row {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      .filter-pill {
        min-height: 38px;
        padding: 0 14px;
        border-radius: 999px;
        border: 1px solid var(--border-default);
        background: #ffffff;
        color: var(--text-secondary);
        font-weight: 700;
      }

      .filter-pill.active {
        background: linear-gradient(135deg, var(--accent-warm) 0%, var(--accent) 100%);
        color: #ffffff;
        border-color: transparent;
        box-shadow: 0 8px 16px rgba(79, 70, 229, 0.16);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedbackToolbarComponent {
  readonly activeFilter = input.required<FeedbackFilter>();
  readonly selectFilter = output<FeedbackFilter>();

  readonly filters: Array<{ id: FeedbackFilter; label: string }> = [
    { id: 'todos', label: 'Todos' },
    { id: 'elogio', label: 'Elogios' },
    { id: 'melhoria', label: 'Melhorias' },
    { id: 'registro-1-1', label: 'Notas 1:1' }
  ];
}
