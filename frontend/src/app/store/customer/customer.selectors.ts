import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomerState } from '../../models/customer.model';

export const selectCustomerState = createFeatureSelector<CustomerState>('customers');

export const selectCustomers = createSelector(
  selectCustomerState,
  (state) => state.customers
);

export const selectCustomerSearchParams = createSelector(
  selectCustomerState,
  (state) => state.query
);

export const selectSelectedCustomer = createSelector(
  selectCustomerState,
  (state) => state.selectedCustomer
);

export const selectIsLoadingList = createSelector(
  selectCustomerState,
  (state) => state.loadingList
);

export const selectIsLoadingDetail = createSelector(
  selectCustomerState,
  (state) => state.loadingDetail
);

export const selectIsLoadingCreate = createSelector(
  selectCustomerState,
  (state) => state.loadingCreate
);

export const selectIsLoadingUpdate = createSelector(
  selectCustomerState,
  (state) => state.loadingUpdate
);

export const selectIsLoadingDelete = createSelector(
  selectCustomerState,
  (state) => state.loadingDelete
);

export const selectCustomerError = createSelector(
  selectCustomerState,
  (state) => state.error
);

export const selectLastOperation = createSelector(
  selectCustomerState,
  (state) => state.lastOperation
);

export const selectPaginationInfo = createSelector(
  selectCustomerState,
  (state) => ({
    page: state.query.page,
    size: state.query.size,
    totalElements: state.totalElements,
    totalPages: state.totalPages,
  })
);
