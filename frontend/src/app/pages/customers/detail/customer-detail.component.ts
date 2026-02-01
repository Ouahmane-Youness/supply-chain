import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as CustomerActions from '../../../store/customer/customer.actions';
import * as CustomerSelectors from '../../../store/customer/customer.selectors';
import { Customer } from '../../../models/customer.model';

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container fade-in" *ngIf="customer$ | async as customer; else loading">
      <div class="header">
        <button [routerLink]="['/delivery/customers']" class="btn-back">← Retour</button>
        <div class="actions">
            <button [routerLink]="['edit']" class="btn-primary">Modifier</button>
        </div>
      </div>

      <div class="profile-card">
        <div class="avatar-placeholder">{{ customer.name.charAt(0) }}</div>
        <div class="info">
          <h1>{{ customer.name }}</h1>
          <p class="location">📍 {{ customer.city }}</p>
        </div>
        <div class="stats">
            <div class="stat-item">
                <span class="value">{{ customer.ordersCount || 0 }}</span>
                <span class="label">Commandes</span>
            </div>
            <div class="stat-item">
                <span class="value">{{ customer.hasActiveOrders ? 'Oui' : 'Non' }}</span>
                <span class="label">Actives</span>
            </div>
        </div>
      </div>

      <div class="details-section">
        <h3>Coordonnées</h3>
        <p><strong>Adresse :</strong> {{ customer.address }}</p>
      </div>
    </div>

    <ng-template #loading>
      <div class="loading-center">
        <div class="spinner"></div>
      </div>
    </ng-template>
  `,
  styles: [`
    .container { padding: 2rem; max-width: 800px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; margin-bottom: 2rem; }
    .btn-back { background: none; border: none; font-size: 1rem; cursor: pointer; color: #666; }
    .btn-primary { padding: 0.5rem 1rem; background: #007bff; color: white; border: none; border-radius: 6px; cursor: pointer; text-decoration: none; }
    
    .profile-card { background: white; border-radius: 12px; padding: 2rem; display: flex; align-items: center; gap: 2rem; box-shadow: 0 4px 12px rgba(0,0,0,0.05); margin-bottom: 2rem; }
    .avatar-placeholder { width: 80px; height: 80px; background: #e9ecef; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: bold; color: #007bff; }
    .info h1 { margin: 0 0 0.5rem 0; font-size: 1.8rem; }
    .location { color: #666; margin: 0; }
    
    .stats { margin-left: auto; display: flex; gap: 2rem; text-align: center; }
    .stat-item { display: flex; flex-direction: column; }
    .value { font-size: 1.5rem; font-weight: bold; color: #333; }
    .label { font-size: 0.8rem; color: #777; text-transform: uppercase; }

    .details-section { background: white; border-radius: 12px; padding: 2rem; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    h3 { margin-top: 0; border-bottom: 1px solid #eee; padding-bottom: 1rem; margin-bottom: 1rem; }
    
    .loading-center { display: flex; justify-content: center; padding: 4rem; }
    .spinner { width: 30px; height: 30px; border: 3px solid #ddd; border-top-color: #007bff; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    
    .fade-in { animation: fadeIn 0.3s ease-in; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class CustomerDetailComponent implements OnInit {
  customer$: Observable<Customer | null>;

  constructor(
    private route: ActivatedRoute,
    private store: Store
  ) {
    this.customer$ = this.store.select(CustomerSelectors.selectSelectedCustomer);
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = +params['id'];
      if (id) {
        this.store.dispatch(CustomerActions.loadCustomerById({ id }));
      }
    });
  }
}
