import { createAction, props } from '@ngrx/store';
import { Customer } from '../../models/customer.model';
import { Page } from '../../models/raw-material';

// List Actions
export const setListSearchParams = createAction(
  '[Customer List] Set Search Params',
  props<{ page?: number; size?: number; sort?: string; search?: string }>()
);

export const resetListFilters = createAction('[Customer List] Reset Filters');

export const loadCustomers = createAction('[Customer List] Load Customers');

export const loadCustomersSuccess = createAction(
  '[Customer API] Load Customers Success',
  props<{ response: Page<Customer> }>()
);

export const loadCustomersFailure = createAction(
  '[Customer API] Load Customers Failure',
  props<{ error: any }>()
);

// Detail Actions
export const loadCustomerById = createAction(
  '[Customer Detail] Load Customer By Id',
  props<{ id: number }>()
);

export const loadCustomerByIdSuccess = createAction(
  '[Customer API] Load Customer By Id Success',
  props<{ customer: Customer }>()
);

export const loadCustomerByIdFailure = createAction(
  '[Customer API] Load Customer By Id Failure',
  props<{ error: any }>()
);

export const selectCustomer = createAction(
  '[Customer Detail] Select Customer',
  props<{ customer: Customer | null }>()
);

export const clearSelectedCustomer = createAction('[Customer Detail] Clear Selected Customer');

// Create Actions
export const createCustomer = createAction(
  '[Customer Create] Create Customer',
  props<{ customer: Customer }>()
);

export const createCustomerSuccess = createAction(
  '[Customer API] Create Customer Success',
  props<{ customer: Customer }>()
);

export const createCustomerFailure = createAction(
  '[Customer API] Create Customer Failure',
  props<{ error: any }>()
);

// Update Actions
export const updateCustomer = createAction(
  '[Customer Update] Update Customer',
  props<{ id: number; customer: Customer }>()
);

export const updateCustomerSuccess = createAction(
  '[Customer API] Update Customer Success',
  props<{ customer: Customer }>()
);

export const updateCustomerFailure = createAction(
  '[Customer API] Update Customer Failure',
  props<{ error: any }>()
);

// Delete Actions
export const deleteCustomer = createAction(
  '[Customer Delete] Delete Customer',
  props<{ id: number }>()
);

export const deleteCustomerSuccess = createAction(
  '[Customer API] Delete Customer Success',
  props<{ id: number }>()
);

export const deleteCustomerFailure = createAction(
  '[Customer API] Delete Customer Failure',
  props<{ error: any }>()
);

// Utils
export const resetLastOperation = createAction('[Customer Utils] Reset Last Operation');
export const clearError = createAction('[Customer Utils] Clear Error');
