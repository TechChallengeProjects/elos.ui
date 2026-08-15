import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { AvatarComponent } from '../../ui/avatar/avatar.component';
import { RoleSwitcherComponent } from '../role-switcher/role-switcher.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, AvatarComponent, RoleSwitcherComponent],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppShellComponent {
  readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);

  private readonly currentNavigation = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.routerState.snapshot.root),
      startWith(this.router.routerState.snapshot.root)
    ),
    { initialValue: this.router.routerState.snapshot.root }
  );

  readonly currentRouteData = computed(() => {
    let snapshot = this.currentNavigation();

    while (snapshot.firstChild) {
      snapshot = snapshot.firstChild;
    }

    return snapshot.data as { title?: string; subtitle?: string };
  });

  readonly displayRouteData = computed(() => {
    const routeData = this.currentRouteData() as { title?: string; subtitle?: string; pageKey?: string };

    if (routeData.pageKey === 'feedback') {
      return this.workspace.role() === 'employee'
        ? {
            title: 'Central de Feedbacks',
            subtitle: 'Acompanhamento continuo de reconhecimento e evolucao'
          }
        : {
            title: 'Feedbacks do Time',
            subtitle: 'Visao gerencial sobre reconhecimento, melhorias e notas 1:1'
          };
    }

    return {
      title: routeData.title ?? '',
      subtitle: routeData.subtitle ?? ''
    };
  });

  readonly topbarActionLabel = computed(() => {
    const routeData = this.currentRouteData() as { pageKey?: string };

    if (routeData.pageKey === 'feedback') {
      return this.workspace.role() === 'employee' ? '+ Registrar feedback' : '+ Registrar feedback do time';
    }

    if (routeData.pageKey === 'team') {
      return '+ Agendar 1:1';
    }

    return '+ Nova 1:1';
  });

  handleTopbarAction(): void {
    const routeData = this.currentRouteData() as { pageKey?: string };

    if (routeData.pageKey === 'feedback') {
      void this.router.navigate(['/feedback'], { queryParams: { compose: '1' } });
      return;
    }

    if (routeData.pageKey === 'team') {
      void this.router.navigate(['/meetings/live'], { queryParams: { mode: 'agendar' } });
      return;
    }

    void this.router.navigate(['/meetings/live'], { queryParams: { mode: 'novo' } });
  }
}
