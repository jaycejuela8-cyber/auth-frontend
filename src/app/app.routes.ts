import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';


export const routes: Routes = [
   {
       path: 'auth',
       canActivate: [guestGuard],
       children: [
           {
               path: 'login',
               loadComponent: () =>
                   import('./features/auth/login/login.component')
                   .then(m => m.LoginComponent)
           },
           {
               path: 'register',
               loadComponent: () =>
                   import('./features/auth/register/register.component')
                   .then(m => m.RegisterComponent)
           },
           {
               path: 'forgot-password',
               loadComponent: () =>
                   import('./features/auth/forgot-password/forgot-password.component')
                   .then(m => m.ForgotPasswordComponent)
           },
           {
               path: 'reset-password',
               loadComponent: () =>
                   import('./features/auth/reset-password/reset-password.component')
                   .then(m => m.ResetPasswordComponent)
           },
       ]
   },
   {
       path: 'verify-email',
       loadComponent: () =>
           import('./features/auth/verify-email/verify-email.component')
           .then(m => m.VerifyEmailComponent)
   },
   {
       // Logged-in area: navbar + Overview / Tasks / User Management
       path: '',
       canActivate: [authGuard],
       loadComponent: () =>
           import('./features/shell/shell.component')
           .then(m => m.ShellComponent),
       children: [
           {
               path: 'dashboard',
               loadComponent: () =>
                   import('./features/overview/overview.component')
                   .then(m => m.OverviewComponent)
           },
           {
               path: 'tasks',
               loadComponent: () =>
                   import('./features/tasks/tasks.component')
                   .then(m => m.TasksComponent)
           },
           {
               path: 'users',
               canActivate: [roleGuard('admin')],
               loadComponent: () =>
                   import('./features/users/user-management.component')
                   .then(m => m.UserManagementComponent)
           },
           {
               path: '',
               redirectTo: 'dashboard',
               pathMatch: 'full'
           },
       ]
   },
   {
    path: 'reset-password',
    redirectTo: 'auth/reset-password'
},
   {
       path: '**',
       redirectTo: '/dashboard'
   }
];