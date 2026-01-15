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
  
  // otherwise redirect to home
  { path: '**', redirectTo: '' }
];
