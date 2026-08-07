import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth-guard';
import { TabsPage } from './pages/tabs/tabs.page';

const routes: Routes = [
  { path: '', redirectTo: 'app/tasks', pathMatch: 'full' },
  {
    path: 'auth/login',
    loadComponent: () => import('./pages/auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'auth/register',
    loadComponent: () => import('./pages/auth/register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'auth/register-child',
    loadComponent: () => import('./pages/auth/register-child/register-child.page').then((m) => m.RegisterChildPage),
  },
  {
    path: 'app',
    component: TabsPage,
    canActivate: [AuthGuard],
    children: [
      { path: 'tasks', loadComponent: () => import('./pages/tasks/tasks.page').then((m) => m.TasksPage) },
      { path: 'upcoming', loadComponent: () => import('./pages/upcoming/upcoming.page').then((m) => m.UpcomingPage) },
      { path: 'profile', loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage) },
      { path: '', redirectTo: 'tasks', pathMatch: 'full' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule],
})
export class AppRoutingModule { }