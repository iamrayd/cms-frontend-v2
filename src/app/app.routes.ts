import { Routes } from '@angular/router';
import { AuthGuard, AdminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // ============= AUTH LAYOUT =============
  {
    path: 'auth',
    loadComponent: () =>
      import('./components/auth-layout/auth-layout').then(
        m => m.AuthLayoutComponent
      ),
    children: [
      {
        path: '',
        redirectTo: 'signin',
        pathMatch: 'full',
      },
      {
        path: 'signin',
        loadComponent: () =>
          import('./features/auth/signin/signin').then(m => m.SigninComponent),
      },
      {
        path: 'signup',
        loadComponent: () =>
          import('./features/auth/signup/signup').then(m => m.SignupComponent),
      },
    ],
  },

  // ============= MAIN LAYOUT (PROTECTED) =============
  {
    path: '',
    loadComponent: () =>
      import('./components/main-layout/main-layout').then(
        m => m.MainLayoutComponent
      ),
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },

      // ---- HOME (dashboard) - All logged-in users ----
      {
        path: 'home',
        loadComponent: () => import('./home/home').then(m => m.Home),
      },

      // ---- CONTENT (pages / posts / banners) - All logged-in users ----
      {
        path: 'content',
        loadComponent: () =>
          import('./content/content').then(m => m.Content),
        children: [
          {
            path: '',
            redirectTo: 'pages',
            pathMatch: 'full',
          },
          {
            path: 'pages',
            loadComponent: () =>
              import('./content/pages/pages').then(m => m.PagesComponent),
          },
          {
            path: 'posts',
            loadComponent: () =>
              import('./content/posts/post').then(m => m.PostsComponent),
          },
          {
            path: 'banners',
            loadComponent: () =>
              import('./content/banners/banner').then(m => m.BannersComponent),
          },
        ],
      },

      // ---- ACTIVITY LOG - All logged-in users ----
      {
        path: 'activity-log',
        loadComponent: () =>
          import('./activity-log/activity-log').then(
            m => m.ActivityLogComponent   
          ),
      },

      {
        path: 'user-management',
        loadComponent: () =>
          import('./user-management/user-management').then(
            m => m.UserManagementComponent  
          ),
        canActivate: [AdminGuard] 
      },

      // ---- UNAUTHORIZED PAGE ----
      {
        path: 'unauthorized',
        loadComponent: () =>
          import('./features/unauthorized/unauthorized.component').then(
            m => m.UnauthorizedComponent
          ),
      },
    ],
  },

  // ============= FALLBACK =============
  {
    path: '**',
    redirectTo: 'auth/signin',
  },
];