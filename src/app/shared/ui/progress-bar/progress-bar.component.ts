import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  template: `
    <div class="progress-shell">
      <div class="progress-track">
        <div class="progress-fill" [style.width.%]="value()"></div>
      </div>
      <span class="progress-value mono">{{ value() }}%</span>
    </div>
  `,
  styles: [
    `
      .progress-shell {
        display: grid;
        gap: 8px;
      }

      .progress-value {
        color: var(--text-secondary);
        font-size: 12px;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
}
