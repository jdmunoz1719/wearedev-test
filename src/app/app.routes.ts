import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'tasks',
    loadComponent: () =>
      import('./features/tasks/pages/dashboard/dashboard-tasks.page').then(
        (m) => m.DashboardTasksPage,
      ),
  },

  {
    path: '',
    redirectTo: 'tasks',
    pathMatch: 'full',
  },
];
