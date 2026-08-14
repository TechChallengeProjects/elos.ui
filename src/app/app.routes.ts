import { Routes } from '@angular/router';
import { DashboardPageComponent } from './features/dashboard/pages/dashboard-page.component';
import { FeedbackPageComponent } from './features/feedback/pages/feedback-page.component';
import { MeetingLivePageComponent } from './features/meetings/pages/meeting-live-page.component';
import { PdiGoalsPageComponent } from './features/pdi-goals/pages/pdi-goals-page.component';
import { TeamPageComponent } from './features/team/pages/team-page.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },
  {
    path: 'dashboard',
    component: DashboardPageComponent,
    data: {
      pageKey: 'dashboard',
      title: 'Visao Geral',
      subtitle: 'Panorama de desenvolvimento pessoal'
    }
  },
  {
    path: 'meetings/live',
    component: MeetingLivePageComponent,
    data: {
      pageKey: 'meetings',
      title: 'Sala de 1:1 ao Vivo',
      subtitle: 'Conversa orientada por desenvolvimento'
    }
  },
  {
    path: 'pdi-goals',
    component: PdiGoalsPageComponent,
    data: {
      pageKey: 'goals',
      title: 'Metas & PDI',
      subtitle: 'Dupla percepcao entre colaborador e gestor'
    }
  },
  {
    path: 'team',
    component: TeamPageComponent,
    data: {
      pageKey: 'team',
      title: 'Meu Time',
      subtitle: 'Painel gerencial de acompanhamento'
    }
  },
  {
    path: 'feedback',
    component: FeedbackPageComponent,
    data: {
      pageKey: 'feedback',
      title: 'Feedbacks',
      subtitle: 'Leitura continua de desenvolvimento'
    }
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
