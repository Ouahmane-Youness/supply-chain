import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Customer } from '../../../models/customer.model';
import * as CustomerActions from '../../../store/customer/customer.actions';
import * as CustomerSelectors from '../../../store/customer/customer.selectors';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="container fade-in">
      <header class="header">
        <h1>Clients ({{ (pagination$ | async)?.totalElements }})</h1>
        <button routerLink="new" class="btn btn-primary">+ Nouveau Client</button>
      </header>

      <div class="controls">
        <input 
          [formControl]="searchControl" 
          placeholder="Rechercher (nom, adresse, ville)..." 
          class="search-input"
        />
        
        <div class="loading-indicator" *ngIf="loading$ | async">
          <div class="spinner"></div> Chargement...
        </div>
      </div>

      <div class="error-message" *ngIf="error$ | async as error">
        {{ error.message }}
      </div>

      <div class="table-container" *ngIf="customers$ | async as customers">
        <table *ngIf="customers.length > 0; else noData">
          <thead>
            <tr>
              <th (click)="onSort('name')">Nom <span *ngIf="isSorted('name')">↕</span></th>
              <th (click)="onSort('city')">Ville <span *ngIf="isSorted('city')">↕</span></th>
              <th>Adresse</th>
              <th>Commandes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let customer of customers" (click)="viewCustomer(customer.id)" class="clickable-row">
              <td>{{ customer.name }}</td>
              <td>{{ customer.city }}</td>
              <td>{{ customer.address }}</td>
              <td>
                <span class="badge" [class.active-orders]="customer.hasActiveOrders">
                  {{ customer.ordersCount || 0 }}
                </span>
              </td>
              <td (click)="$event.stopPropagation()">
                <button class="btn-icon" [routerLink]="[customer.id, 'edit']">✏️</button>
                <button class="btn-icon delete" (click)="onDelete(customer)">🗑️</button>
              </td>
            </tr>
          </tbody>
        </table>
        
        <ng-template #noData>
          <div class="empty-state">
            Aucun client ne correspond à vos critères.
          </div>
        </ng-template>

        <div class="pagination" *ngIf="pagination$ | async as pg">
           <button [disabled]="pg.page === 0" (click)="onPageChange(pg.page - 1)">Précédent</button>
           <span>Page {{ pg.page + 1 }} / {{ pg.totalPages }}</span>
           <button [disabled]="pg.page >= pg.totalPages - 1" (click)="onPageChange(pg.page + 1)">Suivant</button>
           
           <select [value]="pg.size" (change)="onSizeChange($event)">
             <option value="10">10</option>
             <option value="20">20</option>
             <option value="50">50</option>
           </select>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 2rem; max-width: 1200px; margin: 0 auto; color: #333; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    h1 { font-size: 2rem; font-weight: 600; color: #1a1a1a; }
    
    .controls { display: flex; gap: 1rem; margin-bottom: 1.5rem; align-items: center; }
    .search-input { 
      padding: 0.8rem; border: 1px solid #ddd; border-radius: 8px; width: 300px; 
      font-size: 1rem; transition: border-color 0.2s;
    }
    .search-input:focus { border-color: #007bff; outline: none; }
    
    .btn { padding: 0.8rem 1.5rem; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; transition: transform 0.1s; }
    .btn-primary { background: #007bff; color: white; box-shadow: 0 4px 6px rgba(0,123,255,0.2); }
    .btn-primary:hover { background: #0056b3; }
    .btn:active { transform: scale(0.98); }
    
    .table-container { background: white; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 1rem; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f9fa; font-weight: 600; cursor: pointer; user-select: none; }
    th:hover { background: #e9ecef; }
    
    .clickable-row { cursor: pointer; transition: background 0.1s; }
    .clickable-row:hover { background: #f8f9fa; }
    
    .btn-icon { background: none; border: none; font-size: 1.2rem; cursor: pointer; margin-right: 0.5rem; }
    .btn-icon.delete { color: #dc3545; }
    
    .badge { padding: 4px 8px; background: #e9ecef; border-radius: 12px; font-size: 0.85rem; }
    .active-orders { background: #d4edda; color: #155724; font-weight: bold; }
    
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; padding: 1.5rem; background: #f8f9fa; }
    .pagination button { padding: 0.5rem 1rem; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
    .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
    
    .loading-indicator { display: flex; align-items: center; gap: 0.5rem; color: #666; }
    .spinner { width: 16px; height: 16px; border: 2px solid #ddd; border-top-color: #007bff; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    
    .error-message { padding: 1rem; background: #f8d7da; color: #721c24; border-radius: 8px; margin-bottom: 1rem; }
    .empty-state { padding: 3rem; text-align: center; color: #666; font-style: italic; }
    
    .fade-in { animation: fadeIn 0.3s ease-in; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class CustomerListComponent implements OnInit {
  customers$: Observable<Customer[]>;
  loading$: Observable<boolean>;
  error$: Observable<any>;
  pagination$: Observable<any>;
  
  searchControl = new FormControl('');

  constructor(private store: Store, private router: Router) {
    this.customers$ = this.store.select(CustomerSelectors.selectCustomers);
    this.loading$ = this.store.select(CustomerSelectors.selectIsLoadingList);
    this.error$ = this.store.select(CustomerSelectors.selectCustomerError);
    this.pagination$ = this.store.select(CustomerSelectors.selectPaginationInfo);
  }

  ngOnInit() {
    this.store.dispatch(CustomerActions.loadCustomers());

    this.searchControl.valueChanges.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(value => {
      this.store.dispatch(CustomerActions.setListSearchParams({ search: value || '', page: 0 }));
    });
  }

  onPageChange(page: number) {
    this.store.dispatch(CustomerActions.setListSearchParams({ page }));
  }

  onSizeChange(event: any) {
    const size = Number(event.target.value);
    this.store.dispatch(CustomerActions.setListSearchParams({ size, page: 0 }));
  }

  onSort(field: string) {
    // Basic toggle implementation logic
    // Implementation of sort toggle logic left simple for MVP
    this.store.dispatch(CustomerActions.setListSearchParams({ sort: field + ',asc' })); 
  }

  isSorted(field: string): boolean {
    return true; // Simplified for MVP
  }

  viewCustomer(id: number) {
    this.router.navigate(['/delivery/customers', id]);
  }

  onDelete(customer: Customer) {
    if (customer.hasActiveOrders) {
      alert(`Attention : ce client a ${customer.ordersCount} commande(s) active(s). La suppression est impossible.`);
      return;
    }
    
    if (confirm(`Voulez-vous vraiment supprimer le client ${customer.name} ?`)) {
      this.store.dispatch(CustomerActions.deleteCustomer({ id: customer.id }));
    }
  }
}

import { Router } from '@angular/router';
