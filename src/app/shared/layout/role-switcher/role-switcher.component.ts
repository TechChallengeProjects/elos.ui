import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UserRole } from '../../../core/models/role.model';
import { WorkspaceService } from '../../../core/services/workspace.service';

@Component({
  selector: 'app-role-switcher',
  standalone: true,
  template: `
    <div class="switcher surface-card">
      <span class="eyebrow">Modo de visualizacao</span>
      <div class="switcher-track">
        <button
          type="button"
          class="switcher-option"
          [class.active]="workspace.role() === 'employee'"
          (click)="selectRole('employee')"
        >
          Liderado
        </button>
        <button
          type="button"
          class="switcher-option"
          [class.active]="workspace.role() === 'manager'"
          (click)="selectRole('manager')"
        >
          Gestor
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .switcher {
        padding: 12px;
      }

      .switcher-track {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }

      .switcher-option {
        min-height: 40px;
        border-radius: 12px;
        background: #ffffff;
        border: 1px solid var(--border-default);
        color: var(--text-secondary);
        font-weight: 700;
        transition: all 160ms ease;
      }

      .switcher-option.active {
        background: linear-gradient(135deg, var(--accent-warm) 0%, var(--accent) 100%);
        color: #ffffff;
        border-color: transparent;
        box-shadow: 0 8px 18px rgba(79, 70, 229, 0.16);
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RoleSwitcherComponent {
  readonly workspace = inject(WorkspaceService);

  selectRole(role: UserRole): void {
    this.workspace.setRole(role);
  }
}
