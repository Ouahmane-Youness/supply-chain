import { Routes } from '@angular/router';

import { LoginComponent } from './pages/login/login.component';

import { HomeComponent } from './pages/home/home.component';
import { authGuard } from './guards/auth.guard';

import { ListComponent as MaterialListComponent } from './pages/raw-materials/list/list.component';
import { FormComponent as MaterialFormComponent } from './pages/raw-materials/form/form.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginComponent },

  { path: 'raw-materials', component: MaterialListComponent, canActivate: [authGuard] },
  { path: 'raw-materials/new', component: MaterialFormComponent, canActivate: [authGuard] },
  { path: 'raw-materials/:id', component: MaterialFormComponent, canActivate: [authGuard] },

  { path: 'suppliers', loadComponent: () => import('./pages/suppliers/list/list.component').then(m => m.ListComponent), canActivate: [authGuard] },
  { path: 'suppliers/new', loadComponent: () => import('./pages/suppliers/form/form.component').then(m => m.FormComponent), canActivate: [authGuard] },
  { path: 'suppliers/:id', loadComponent: () => import('./pages/suppliers/form/form.component').then(m => m.FormComponent), canActivate: [authGuard] },

  { path: 'supply-orders', loadComponent: () => import('./pages/supply-orders/list/list.component').then(m => m.ListComponent), canActivate: [authGuard] },
  { path: 'supply-orders/new', loadComponent: () => import('./pages/supply-orders/form/form.component').then(m => m.FormComponent), canActivate: [authGuard] },
  { path: 'supply-orders/:id', loadComponent: () => import('./pages/supply-orders/form/form.component').then(m => m.FormComponent), canActivate: [authGuard] },
  
  // otherwise redirect to home
  { path: '**', redirectTo: '' }
];
