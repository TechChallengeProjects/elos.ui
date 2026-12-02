import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { WorkspaceService } from '../../../core/services/workspace.service';
import { AvatarComponent } from '../../ui/avatar/avatar.component';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, AvatarComponent],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppShellComponent {
  readonly workspace = inject(WorkspaceService);
  readonly auth = inject(AuthService);
  readonly menuOpen = signal(false);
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

    return snapshot.data as { title?: string; subtitle?: string; pageKey?: string };
  });

  readonly displayRouteData = computed(() => {
    const routeData = this.currentRouteData() as { title?: string; subtitle?: string; pageKey?: string };

    if (routeData.pageKey === 'feedback') {
      return this.workspace.role() === 'employee'
        ? {
            title: 'Central de Feedbacks',
            subtitle: 'Acompanhamento contínuo de reconhecimento e evolucao'
          }
        : {
            title: 'Feedbacks do Time',
            subtitle: 'Visão gerencial sobre reconhecimento, melhorias e notas 1:1'
          };
    }

    return {
      title: routeData.title ?? '',
      subtitle: routeData.subtitle ?? ''
    };
  });

  constructor() {
    effect(() => {
      let route = this.currentNavigation();
      while (route.firstChild) route = route.firstChild;
      this.workspace.selectMember(route.queryParamMap.get('memberId'));
      this.workspace.selectMeeting(route.paramMap.get('meetingId'));
    });
  }
}
