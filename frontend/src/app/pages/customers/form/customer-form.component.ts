import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subscription } from 'rxjs';
import * as CustomerActions from '../../../store/customer/customer.actions';
import * as CustomerSelectors from '../../../store/customer/customer.selectors';
import { Customer } from '../../../models/customer.model';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container fade-in">
      <div class="card">
        <header class="card-header">
          <h2>{{ isEditMode ? 'Modifier' : 'Nouveau' }} Client</h2>
        </header>
        
        <form [formGroup]="customerForm" (ngSubmit)="onSubmit()">
          
          <div class="form-group">
            <label for="name">Nom *</label>
            <input id="name" type="text" formControlName="name" [class.invalid]="isInvalid('name')" />
            <div class="error" *ngIf="isInvalid('name')">
              Le nom est obligatoire (3-100 caractères).
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email *</label>
            <input id="email" type="email" formControlName="email" [class.invalid]="isInvalid('email')" />
            <div class="error" *ngIf="isInvalid('email')">
              L'email est obligatoire et doit être valide.
            </div>
          </div>

          <div class="form-group">
            <label for="phone">Téléphone</label>
            <input id="phone" type="text" formControlName="phone" />
          </div>

          <div class="form-group">
            <label for="city">Ville *</label>
            <input id="city" type="text" formControlName="city" [class.invalid]="isInvalid('city')" />
            <div class="error" *ngIf="isInvalid('city')">
              La ville est obligatoire (2-50 caractères).
            </div>
          </div>

          <div class="form-group">
            <label for="postalCode">Code Postal</label>
            <input id="postalCode" type="text" formControlName="postalCode" />
          </div>

          <div class="form-group">
            <label for="address">Adresse *</label>
            <textarea id="address" formControlName="address" rows="3" [class.invalid]="isInvalid('address')"></textarea>
            <div class="error" *ngIf="isInvalid('address')">
              L'adresse est obligatoire (10-255 caractères).
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" (click)="onCancel()">Annuler</button>
            <button type="submit" class="btn btn-primary" [disabled]="customerForm.invalid || (loading$ | async)">
              <span *ngIf="loading$ | async" class="spinner-sm"></span>
              {{ isEditMode ? 'Mettre à jour' : 'Enregistrer' }}
            </button>
          </div>
          
          <div class="error-banner" *ngIf="error$ | async as error">
             {{ error.message }}
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 2rem; display: flex; justify-content: center; }
    .card { background: white; width: 100%; max-width: 600px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); overflow: hidden; }
    .card-header { padding: 1.5rem; border-bottom: 1px solid #eee; background: #f8f9fa; }
    h2 { margin: 0; font-size: 1.5rem; color: #333; }
    
    form { padding: 2rem; }
    .form-group { margin-bottom: 1.5rem; }
    label { display: block; margin-bottom: 0.5rem; font-weight: 500; color: #555; }
    input, textarea { width: 100%; padding: 0.8rem; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; transition: border 0.2s; }
    input:focus, textarea:focus { border-color: #007bff; outline: none; }
    
    .invalid { border-color: #dc3545; background: #fff8f8; }
    .error { color: #dc3545; font-size: 0.85rem; margin-top: 0.4rem; }
    
    .form-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
    .btn { padding: 0.8rem 1.5rem; border: none; border-radius: 8px; cursor: pointer; font-weight: 500; }
    .btn-secondary { background: #e9ecef; color: #333; }
    .btn-primary { background: #007bff; color: white; display: flex; align-items: center; gap: 0.5rem; }
    .btn:disabled { opacity: 0.7; cursor: not-allowed; }
    
    .spinner-sm { width: 12px; height: 12px; border: 2px solid rgba(255,255,255,0.5); border-top-color: white; border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    
    .error-banner { margin-top: 1rem; padding: 1rem; background: #fee; color: #c00; border-radius: 8px; }
    
    .fade-in { animation: fadeIn 0.3s ease-in; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class CustomerFormComponent implements OnInit {
  customerForm: FormGroup;
  isEditMode = false;
  customerId: number | null = null;
  loading$: Observable<boolean>;
  error$: Observable<any>;
  
  private sub = new Subscription();

  constructor(
    private fb: FormBuilder,
    private store: Store,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.loading$ = this.store.select(CustomerSelectors.selectIsLoadingCreate); 
    // We should select based on mode, but simplification:
    // Actually we need to select either Create or Update loading state.
    
    this.error$ = this.store.select(CustomerSelectors.selectCustomerError);

    this.customerForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      city: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      postalCode: [''],
      address: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(255)]]
    });
  }

  ngOnInit() {
    this.sub.add(this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.customerId = +params['id'];
        this.store.dispatch(CustomerActions.loadCustomerById({ id: this.customerId }));
        
        // Subscribe to selected customer to fill form
        this.sub.add(this.store.select(CustomerSelectors.selectSelectedCustomer).subscribe(customer => {
          if (customer && customer.id === this.customerId) {
            this.customerForm.patchValue(customer);
          }
        }));
        
        this.loading$ = this.store.select(CustomerSelectors.selectIsLoadingUpdate);
      } else {
        this.loading$ = this.store.select(CustomerSelectors.selectIsLoadingCreate);
      }
    }));
  }

  isInvalid(field: string): boolean {
    const control = this.customerForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onSubmit() {
    if (this.customerForm.invalid) return;

    const customerData: Customer = {
      ...this.customerForm.value,
      id: this.customerId || 0
    };

    if (this.isEditMode && this.customerId) {
      this.store.dispatch(CustomerActions.updateCustomer({ id: this.customerId, customer: customerData }));
    } else {
      this.store.dispatch(CustomerActions.createCustomer({ customer: customerData }));
    }
  }

  onCancel() {
    this.router.navigate(['/delivery/customers']);
  }
}
