import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  template: `
    <div class="progress-shell">
      <div class="progress-track">
        <div
          class="progress-fill"
          [style.width.%]="safeValue()"
          [class.danger]="tone() === 'danger'"
          [class.warning]="tone() === 'warning'"
          [class.teal]="tone() === 'teal'"
          [class.indigo]="tone() === 'indigo'"
          [class.violet]="tone() === 'violet'"
        ></div>
      </div>
      <span
        class="progress-value mono"
        [class.danger-text]="tone() === 'danger'"
        [class.warning-text]="tone() === 'warning'"
        [class.teal-text]="tone() === 'teal'"
        [class.indigo-text]="tone() === 'indigo'"
        [class.violet-text]="tone() === 'violet'"
      >
        {{ safeValue() }}%
      </span>
    </div>
  `,
  styles: [
    `
      .progress-shell {
        display: grid;
        gap: 8px;
      }

      .progress-fill.danger {
        background: linear-gradient(90deg, #fb7185 0%, #e11d48 100%);
      }

      .progress-fill.warning {
        background: linear-gradient(90deg, #fcd34d 0%, #f59e0b 100%);
      }

      .progress-fill.teal {
        background: linear-gradient(90deg, #2dd4bf 0%, #0f766e 100%);
      }

      .progress-fill.indigo {
        background: linear-gradient(90deg, #818cf8 0%, #4f46e5 100%);
      }

      .progress-fill.violet {
        background: linear-gradient(90deg, #a78bfa 0%, #7c3aed 100%);
      }

      .progress-value {
        color: var(--text-secondary);
        font-size: 12px;
      }

      .progress-value.danger-text {
        color: #be123c;
      }

      .progress-value.warning-text {
        color: #b45309;
      }

      .progress-value.teal-text {
        color: #0f766e;
      }

      .progress-value.indigo-text {
        color: #4338ca;
      }

      .progress-value.violet-text {
        color: #6d28d9;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
  readonly safeValue = computed(() => Math.max(0, Math.min(100, this.value())));
  readonly tone = computed(() => {
    const value = this.safeValue();

    if (value === 100) {
      return 'violet';
    }

    if (value < 25) {
      return 'danger';
    }

    if (value < 50) {
      return 'warning';
    }

    if (value < 75) {
      return 'teal';
    }

    return 'indigo';
  });
}
