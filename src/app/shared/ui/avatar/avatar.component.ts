import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `<span class="avatar">{{ initials() }}</span>`,
  styles: [
    `
      .avatar {
        width: 44px;
        height: 44px;
        border-radius: 16px;
        display: grid;
        place-items: center;
        border: 1px solid var(--border-soft);
        background: linear-gradient(135deg, rgba(79, 70, 229, 0.12), rgba(20, 184, 166, 0.1));
        color: var(--accent);
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.08em;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AvatarComponent {
  readonly initials = input.required<string>();
}
