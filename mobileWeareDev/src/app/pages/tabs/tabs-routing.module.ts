import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      { path: 'tasks', loadComponent: () => import('../tasks/tasks.page').then((m) => m.TasksPage) },
      { path: 'upcoming', loadComponent: () => import('../upcoming/upcoming.page').then((m) => m.UpcomingPage) },
      { path: 'profile', loadComponent: () => import('../profile/profile.page').then((m) => m.ProfilePage) },
      { path: '', redirectTo: '/app/tasks', pathMatch: 'full' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule { }