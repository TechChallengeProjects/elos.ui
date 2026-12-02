import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';
import { AuthPageComponent } from './features/auth/auth-page.component';
import { PasswordPageComponent } from './features/auth/password-page.component';
import { DashboardPageComponent } from './features/dashboard/pages/dashboard-page.component';
import { FeedbackPageComponent } from './features/feedback/pages/feedback-page.component';
import { MeetingLivePageComponent } from './features/meetings/pages/meeting-live-page.component';
import { MeetingListPageComponent } from './features/meetings/pages/meeting-list-page.component';
import { PdiGoalsPageComponent } from './features/pdi-goals/pages/pdi-goals-page.component';
import { TeamPageComponent } from './features/team/pages/team-page.component';
import { PeoplePageComponent } from './features/people/pages/people-page.component';

const protectedRoutes: Routes = [
  {path:'people', component:PeoplePageComponent, data:{roles:['admin','manager'],pageKey:'people',title:'Cadastro de pessoas',subtitle:'Colaboradores, gestores e vínculos do time'}},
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
      title: 'Visão Geral',
      subtitle: 'Panorama de desenvolvimento pessoal'
    }
  },
  {
    path: 'meetings/live',
    component: MeetingListPageComponent,
    data: {
      pageKey: 'meetings',
      title: 'Reuniões 1:1',
      subtitle: 'Conversas a fazer e histórico de reuniões concluídas'
    }
  },
  {path:'meetings/live/:meetingId',component:MeetingLivePageComponent,data:{pageKey:'meeting-detail',title:'Sala de 1:1',subtitle:'Pauta, notas e próximos passos da conversa'}},
  {
    path: 'pdi-goals',
    component: PdiGoalsPageComponent,
    data: {
      pageKey: 'goals',
      title: 'Metas & PDI',
      subtitle: 'Dupla percepção entre colaborador e gestor'
    }
  },
  {
    path: 'team',
    component: TeamPageComponent,
    data: {
      pageKey: 'team', roles:['manager'],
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
      subtitle: 'Leitura contínua de desenvolvimento'
    }
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];

export const routes: Routes = [
  {path:'login',component:AuthPageComponent,canActivate:[guestGuard]},
  {path:'change-password',component:PasswordPageComponent,canActivate:[authGuard],data:{title:'Alterar senha'}},
  ...protectedRoutes.map(route => route.redirectTo ? route : ({...route,canActivate:[authGuard],data:{roles:['employee','manager'],...route.data}}))
];
